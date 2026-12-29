"""Cliente MCP que arranca el servidor, descubre sus herramientas y las usa."""

import json
import subprocess
import sys
from pathlib import Path

SERVIDOR = Path(__file__).with_name("servidor_mcp.py")


class ClienteMCP:
    def __init__(self, orden: list[str], traza=lambda *_: None, version="2026-07-28"):
        self.proceso = subprocess.Popen(orden, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                        text=True, encoding="utf-8")
        self.n, self.traza, self.version = 0, traza, version

    def pedir(self, metodo: str, **params) -> dict:
        self.n += 1
        params["_meta"] = {
            "io.modelcontextprotocol/protocolVersion": self.version,
            "io.modelcontextprotocol/clientCapabilities": {},
            "io.modelcontextprotocol/clientInfo": {"name": "ia-desde-dentro", "version": "0.1.0"},
        }
        peticion = {"jsonrpc": "2.0", "id": self.n, "method": metodo, "params": params}
        self.traza("→", peticion)
        self.proceso.stdin.write(json.dumps(peticion, ensure_ascii=False) + "\n")
        self.proceso.stdin.flush()
        respuesta = json.loads(self.proceso.stdout.readline())
        self.traza("←", respuesta)
        if "error" in respuesta:
            raise RuntimeError(respuesta["error"]["message"])
        return respuesta["result"]

    def __enter__(self):
        return self

    def __exit__(self, *_):
        self.proceso.stdin.close()
        self.proceso.wait(timeout=5)
        self.proceso.stdout.close()


def para_el_modelo(herramienta_mcp: dict) -> dict:
    """MCP y la API de Claude describen las herramientas casi igual."""
    return {"name": herramienta_mcp["name"], "description": herramienta_mcp["description"],
            "input_schema": herramienta_mcp["inputSchema"]}


def main():
    def traza(flecha, m):
        m = {k: v for k, v in m.items() if k != "jsonrpc"}
        if "params" in m:
            m["params"] = {k: v for k, v in m["params"].items() if k != "_meta"}
        print(f"{flecha} {json.dumps(m, ensure_ascii=False)}")

    with ClienteMCP([sys.executable, str(SERVIDOR)], traza) as c:
        c.pedir("server/discover")
        herramientas = c.pedir("tools/list")["tools"]
        c.pedir("tools/call", name="responsable_de", arguments={"equipo": "Rocinante"})
        c.pedir("tools/call", name="responsable_de", arguments={"equipo": "Babieca"})
    print("\nTraducida para la API del modelo:", para_el_modelo(herramientas[0]))


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
