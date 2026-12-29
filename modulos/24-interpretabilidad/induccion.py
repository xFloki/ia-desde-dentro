"""Cabezas de inducción: el mecanismo mínimo para aprender del propio contexto.

Se entrena un transformer de dos capas, solo con atención, sobre secuencias al azar que
se repiten: «k3xa… k3xa…». La primera copia es imposible de adivinar; la segunda, no.
"""

import sys
from pathlib import Path

import numpy as np

from minia import Adam, Lineal, Modulo, Tensor, entropia_cruzada

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "modulos" / "07-transformer"))
from transformer import AutoAtencion, NormaRMS  # noqa: E402

VOCAB = 24


class SoloAtencion(Modulo):
    def __init__(self, capas, largo, rng, d=64, cabezas=2):
        self.tokens = Tensor(rng.normal(0, 0.1, (VOCAB, d)), entrenable=True)
        self.pos = Tensor(rng.normal(0, 0.1, (largo, d)), entrenable=True)
        self.normas = [NormaRMS(d) for _ in range(capas)]
        self.capas = [AutoAtencion(d, cabezas, rng) for _ in range(capas)]
        self.salida = Lineal(d, VOCAB, rng, sesgo=False)

    def __call__(self, ids):
        x = self.tokens[ids] + self.pos[np.arange(ids.shape[1])]
        for norma, capa in zip(self.normas, self.capas):
            x = x + capa(norma(x))
        return self.salida(x)


def repetidas(n, rng, tope=30):
    """Una secuencia de longitud variable, repetida hasta llenar la ventana.

    La longitud cambia en cada lote para que no baste con mirar siempre a la misma distancia.
    """
    k = int(rng.integers(5, 13))
    trozo = np.argsort(rng.random((n, VOCAB)), axis=1)[:, :k]
    return np.tile(trozo, (1, tope // k + 1))[:, :tope], k


def acierto_segunda(modelo, rng, tandas=30):
    r = []
    for _ in range(tandas):
        ids, k = repetidas(32, rng)
        p = modelo(ids[:, :-1]).datos.argmax(-1)
        r.append((p[:, k:] == ids[:, k + 1:]).mean())
    return float(np.mean(r))


def entrenar(capas, rng, pasos=1500):
    modelo = SoloAtencion(capas, 30, rng)
    opt = Adam(modelo.parametros(), lr=3e-3)
    historia = []
    for paso in range(pasos + 1):
        if paso % (pasos // 5) == 0:
            historia.append(acierto_segunda(modelo, np.random.default_rng(9), 8))
        ids, _ = repetidas(48, rng)
        entropia_cruzada(modelo(ids[:, :-1]), ids[:, 1:]).backward()
        opt.paso()
    return modelo, historia


def main():
    print("Acierto en la parte repetida, durante el entrenamiento (al azar: 4 %)")
    for capas in (1, 2):
        _, historia = entrenar(capas, np.random.default_rng(0))
        print(f"   {capas} capa{'s' if capas > 1 else ' '}  " + "  ".join(f"{h:4.0%}" for h in historia))
    print("\nHacen falta dos capas: la primera anota en cada letra cuál la precedía; la segunda\n"
          "busca dónde apareció antes la letra actual y copia la que vino después.")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
