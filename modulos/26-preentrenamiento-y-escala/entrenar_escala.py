"""Entrena el GPT del Quijote en varios tamaños y guarda las curvas. Tarda unos minutos."""

import json
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "modulos" / "07-transformer"))
from transformer import GPT, Vocabulario, entrenar, perdida_media  # noqa: E402


def main():
    texto = (RAIZ / "datos" / "quijote.txt").read_text(encoding="utf-8")
    vocab = Vocabulario(texto)
    ids = vocab.codificar(texto)
    corte = int(len(ids) * 0.95)
    curvas = []
    for d, cabezas, capas in ((16, 2, 1), (32, 4, 1), (32, 4, 2), (64, 4, 2), (96, 4, 3)):
        m = GPT(len(vocab.letras), contexto=64, d=d, cabezas=cabezas, capas=capas)
        entrenar(m, ids[:corte], ids[corte:], 1500, cada=750)
        prueba = perdida_media(m, ids[corte:], np.random.default_rng(3), 20)
        curvas.append(dict(d=d, capas=capas, parametros=m.n_parametros(), prueba=round(prueba, 4)))
        print(curvas[-1], flush=True)
    (RAIZ / "datos" / "escala-gpt.json").write_text(json.dumps(curvas, indent=1), "utf-8")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
