"""Deja en docs/datos/ el GPT del Quijote y el tokenizador, listos para el navegador.

El GPT se guarda en enteros de 8 bits: cada fila de cada matriz lleva su propia escala. Ocupa la
cuarta parte que en 32 bits y casi no pierde calidad (el programa lo mide). Es la cuantización del módulo 21.

    python herramientas/exportar_modelos.py
"""

import json
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
for modulo in ("07-transformer", "04-tokenizacion"):
    sys.path.insert(0, str(RAIZ / "modulos" / modulo))

from bpe import BPE  # noqa: E402
from transformer import GPT, perdida_media  # noqa: E402

DESTINO = RAIZ / "docs" / "datos"
texto = (RAIZ / "datos" / "quijote.txt").read_text(encoding="utf-8")


def exportar_gpt():
    modelo, vocab = GPT.cargar(RAIZ / "datos" / "gpt-quijote.npz")
    prueba = vocab.codificar(texto)[-20_000:]
    antes = perdida_media(modelo, prueba, np.random.default_rng(0), 4)
    escalas, enteros, formas = [], [], []
    for p in modelo.parametros():
        W = np.atleast_2d(p.datos)
        escala = np.abs(W).max(1, keepdims=True) / 127
        Q = np.round(W / escala).astype(np.int8)
        p.datos = (Q * escala).reshape(p.datos.shape).astype(np.float32)
        formas.append(list(W.shape))
        escalas.append(escala.ravel().astype("<f4").tobytes())
        enteros.append(Q.tobytes())
    despues = perdida_media(modelo, prueba, np.random.default_rng(0), 4)
    datos = b"".join(escalas) + b"".join(enteros)
    (DESTINO / "gpt.bin").write_bytes(datos)
    ficha = dict(letras=vocab.letras, formas=formas, **modelo.config)
    (DESTINO / "gpt.json").write_text(json.dumps(ficha, ensure_ascii=False), encoding="utf-8")
    print(f"GPT: {len(datos) / 1024:.0f} KB, pérdida {antes:.3f} en 32 bits y {despues:.3f} en 8 bits")


def exportar_tokenizador():
    bpe = BPE().entrenar(texto[:200_000], 800)
    (DESTINO / "bpe.json").write_text(json.dumps([list(par) for par in bpe.fusiones]), encoding="utf-8")
    print(f"Tokenizador: {len(bpe.fusiones)} fusiones")


if __name__ == "__main__":
    exportar_gpt()
    exportar_tokenizador()
