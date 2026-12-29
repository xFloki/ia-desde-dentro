"""Deja en docs/datos/ los modelos del curso, listos para el navegador.

Las redes se guardan en enteros de 8 bits: cada fila de cada matriz lleva su propia escala. Ocupan la
cuarta parte que en 32 bits y casi no pierden calidad (el programa lo mide). Es la cuantización del módulo 21.

    python herramientas/exportar_modelos.py          # todos
    python herramientas/exportar_modelos.py raya     # solo uno
"""

import json
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
for modulo in ("07-transformer", "04-tokenizacion"):
    sys.path.insert(0, str(RAIZ / "modulos" / modulo))
for proyecto in ("lee-tu-letra", "cuatro-en-raya"):
    sys.path.insert(0, str(RAIZ / "proyectos" / proyecto))

from bpe import BPE  # noqa: E402
from transformer import GPT, perdida_media  # noqa: E402

DESTINO = RAIZ / "docs" / "datos"
texto = (RAIZ / "datos" / "quijote.txt").read_text(encoding="utf-8")


def empaquetar(parametros) -> tuple[bytes, list]:
    """Una escala por fila y el resto en 8 bits. Deja en `parametros` los valores redondeados, para medirlos."""
    escalas, enteros, formas = [], [], []
    for p in parametros:
        W = np.atleast_2d(p.datos)
        escala = np.maximum(np.abs(W).max(1, keepdims=True), 1e-9) / 127
        Q = np.round(W / escala).astype(np.int8)
        p.datos = (Q * escala).reshape(p.datos.shape).astype(np.float32)
        formas.append(list(W.shape))
        escalas.append(escala.ravel().astype("<f4").tobytes())
        enteros.append(Q.tobytes())
    return b"".join(escalas) + b"".join(enteros), formas


def exportar_cifras():
    from cifras import Red, cargar, predecir
    red, (x, y) = Red.cargar(), cargar("t10k")
    antes = (predecir(red, x).argmax(1) == y).mean()
    datos, formas = empaquetar(red.parametros())
    p = predecir(red, x)
    # Diez ejemplos claros y cuatro en los que se equivoca muy convencida.
    fallos = np.flatnonzero(p.argmax(1) != y)
    ejemplos = [int(np.flatnonzero(y == c)[0]) for c in range(10)]
    ejemplos += [int(i) for i in fallos[np.argsort(-p[fallos].max(1))][:4]]
    datos += (x[ejemplos] * 255).astype(np.uint8).tobytes()
    (DESTINO / "cifras.bin").write_bytes(datos)
    (DESTINO / "cifras.json").write_text(json.dumps(dict(formas=formas, ejemplos=[int(y[i]) for i in ejemplos])))
    print(f"Cifras: {len(datos) / 1024:.0f} KB, acierto {antes:.2%} en 32 bits y {(p.argmax(1) == y).mean():.2%} en 8 bits")


def exportar_raya():
    from cerebro import Red
    from jugar import torneo
    red = Red.cargar()
    antes = torneo(red, 0, 4)
    datos, formas = empaquetar(red.parametros())
    (DESTINO / "raya.bin").write_bytes(datos)
    (DESTINO / "raya.json").write_text(json.dumps(dict(formas=formas)))
    print(f"Cuatro en raya: {len(datos) / 1024:.0f} KB, contra el que mira 4 jugadas {antes} en 16 bits y {torneo(red, 0, 4)} en 8")


def exportar_gpt():
    modelo, vocab = GPT.cargar(RAIZ / "datos" / "gpt-quijote.npz")
    prueba = vocab.codificar(texto)[-20_000:]
    antes = perdida_media(modelo, prueba, np.random.default_rng(0), 4)
    datos, formas = empaquetar(modelo.parametros())
    despues = perdida_media(modelo, prueba, np.random.default_rng(0), 4)
    (DESTINO / "gpt.bin").write_bytes(datos)
    ficha = dict(letras=vocab.letras, formas=formas, **modelo.config)
    (DESTINO / "gpt.json").write_text(json.dumps(ficha, ensure_ascii=False), encoding="utf-8")
    print(f"GPT: {len(datos) / 1024:.0f} KB, pérdida {antes:.3f} en 32 bits y {despues:.3f} en 8 bits")


def exportar_tokenizador():
    bpe = BPE().entrenar(texto[:200_000], 800)
    (DESTINO / "bpe.json").write_text(json.dumps([list(par) for par in bpe.fusiones]), encoding="utf-8")
    print(f"Tokenizador: {len(bpe.fusiones)} fusiones")


if __name__ == "__main__":
    todos = dict(gpt=exportar_gpt, tokenizador=exportar_tokenizador, cifras=exportar_cifras, raya=exportar_raya)
    for nombre in sys.argv[1:] or todos:
        todos[nombre]()
