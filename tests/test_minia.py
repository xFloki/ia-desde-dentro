"""El motor: los gradientes tienen que coincidir con los calculados a fuerza de probar."""

import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import numpy as np
import pytest

from minia import MLP, Adam, Tensor, entropia_cruzada

OPERACIONES = {
    "suma con difusión": lambda a: (a + np.ones((1, 4))).sum(),
    "producto y división": lambda a: (a * a / (a * a + 2)).sum(),
    "matriz": lambda a: (a @ np.arange(8.0).reshape(4, 2) / 10).tanh().sum(),
    "relu y potencia": lambda a: ((a.relu() + 1) ** 3).mean(),
    "exp y log": lambda a: ((a.exp() + 1).log()).sum(),
    "sigmoide": lambda a: a.sigmoide().sum(),
    "softmax": lambda a: (a.softmax() * np.arange(4)).sum(),
    "cambio de forma": lambda a: (a.reshape(2, 6).transponer(1, 0) @ np.ones((2, 1))).tanh().sum(),
    "índices repetidos": lambda a: (a[np.array([0, 0, 2])] ** 2).sum(),
    "entropía cruzada": lambda a: entropia_cruzada(a, np.array([0, 3, 1])),
}


@pytest.mark.parametrize("nombre", OPERACIONES)
def test_gradiente(nombre):
    f = OPERACIONES[nombre]
    x = np.random.default_rng(0).normal(size=(3, 4)).astype(np.float32)
    a = Tensor(x.copy(), entrenable=True)
    f(a).backward()
    numerico = np.zeros_like(x)
    for i in np.ndindex(x.shape):
        paso = np.zeros_like(x)
        paso[i] = 1e-2
        numerico[i] = (float(f(Tensor(x + paso)).datos) - float(f(Tensor(x - paso)).datos)) / 2e-2
    np.testing.assert_allclose(a.grad, numerico, atol=5e-3, rtol=2e-2)


def test_una_red_aprende_xor():
    rng = np.random.default_rng(0)
    x = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=np.float32)
    y = np.array([[0], [1], [1], [0]], dtype=np.float32)
    red = MLP([2, 8, 1], rng)
    opt = Adam(red.parametros(), lr=0.05)
    for _ in range(300):
        ((red(Tensor(x)) - y) ** 2).mean().backward()
        opt.paso()
    assert np.array_equal(red(Tensor(x)).datos > 0.5, y > 0.5)


def test_peticion_a_la_api(monkeypatch):
    """Un servidor falso recibe la petición: así se prueba el cliente sin red ni clave."""
    pytest.importorskip("anthropic")
    recibido = []

    class Falso(BaseHTTPRequestHandler):
        def do_POST(self):
            cuerpo = json.loads(self.rfile.read(int(self.headers["content-length"])))
            recibido.append((self.path, dict(self.headers), cuerpo))
            respuesta = json.dumps({
                "id": "msg_1", "type": "message", "role": "assistant", "model": cuerpo["model"],
                "content": [{"type": "tool_use", "id": "t1", "name": "calcular", "input": {"expresion": "1+1"}}],
                "stop_reason": "tool_use", "stop_sequence": None,
                "usage": {"input_tokens": 1, "output_tokens": 1}}).encode()
            self.send_response(200)
            self.send_header("content-type", "application/json")
            self.send_header("content-length", str(len(respuesta)))
            self.end_headers()
            self.wfile.write(respuesta)

        def log_message(self, *_):
            pass

    servidor = HTTPServer(("127.0.0.1", 0), Falso)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    monkeypatch.setenv("NO_PROXY", "127.0.0.1")
    monkeypatch.setenv("ANTHROPIC_API_KEY", "clave-de-mentira")
    monkeypatch.setenv("ANTHROPIC_BASE_URL", f"http://127.0.0.1:{servidor.server_port}")
    from minia.llm import Claude

    claude = Claude("modelo-de-prueba")
    mensajes = [{"role": "user", "content": "hola"}]
    try:
        for compatible in (True, False):
            claude.compatible = compatible
            r = claude.responder(mensajes, "sistema", [{"name": "calcular", "input_schema": {"type": "object"}}])
            assert r.llamadas[0]["input"] == {"expresion": "1+1"}
    finally:
        servidor.shutdown()
    local, real = recibido
    assert "fallbacks" not in local[2]
    assert real[2]["fallbacks"] == "default"
    assert real[2]["system"] == "sistema"
