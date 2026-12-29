"""Superposición: por qué una neurona significa varias cosas a la vez.

Modelo de juguete de Elhage y otros (2022): guardar 20 rasgos en 5 números y recuperarlos.
"""

import sys

import numpy as np

from minia import Adam, Tensor

RASGOS, DIMENSIONES = 20, 5


def entrenar(ausente: float, rng, pasos=2500):
    """`ausente`: probabilidad de que un rasgo no esté presente en un ejemplo."""
    W = Tensor(rng.normal(0, 0.1, (RASGOS, DIMENSIONES)), entrenable=True)
    b = Tensor(np.zeros(RASGOS), entrenable=True)
    importancia = 0.9 ** np.arange(RASGOS)
    opt = Adam([W, b], lr=5e-3)
    for paso in range(pasos):
        opt.lr = 5e-3 * (1 - 0.9 * paso / pasos)
        x = rng.random((512, RASGOS)) * (rng.random((512, RASGOS)) > ausente)
        y = (Tensor(x) @ W @ W.transponer(1, 0) + b).relu()
        ((y - x) ** 2 * importancia).sum(1).mean().backward()
        opt.paso()
    return W.datos


def main():
    print(f"{RASGOS} rasgos en {DIMENSIONES} dimensiones\n")
    print("un rasgo falta el…   rasgos representados   interferencia entre ellos")
    for ausente in (0.0, 0.7, 0.9, 0.97, 0.99):
        W = entrenar(ausente, np.random.default_rng(0))
        G = W @ W.T
        np.fill_diagonal(G, 0)
        print(f"{ausente:>12.0%} de las veces{(np.linalg.norm(W, axis=1) > 0.5).sum():>11}"
              f"{np.abs(G).mean():>27.2f}")
    print("\nCuando los rasgos rara vez coinciden, compensa apretarlos: caben muchos más que "
          "dimensiones\ny el precio es que cada neurona mezcla varios.")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
