"""¿Por qué ayuda escribir los pasos? Sumar una lista de cifras, de golpe o paso a paso.

Dos redes del mismo tamaño aprenden a sumar cifras módulo 10. Una contesta directamente.
La otra escribe el resultado parcial tras cada cifra y lo vuelve a leer, como una cadena
de pensamiento.
"""

import sys

import numpy as np

from minia import MLP, Adam, Tensor, entropia_cruzada

CIFRAS = 6


def uno_de(x, n=10):
    return np.eye(n, dtype=np.float32)[x]


def de_golpe(rng, ejemplos, pasos=1500):
    """Entrada: todas las cifras a la vez. Salida: el resultado final."""
    x = rng.integers(0, 10, (ejemplos, CIFRAS))
    red = MLP([10 * CIFRAS, 64, 10], rng, "relu")
    opt = Adam(red.parametros(), lr=3e-3)
    for _ in range(pasos):
        i = rng.integers(0, ejemplos, 128)
        entropia_cruzada(red(Tensor(uno_de(x[i]).reshape(128, -1))), x[i].sum(1) % 10).backward()
        opt.paso()
    return lambda x: red(Tensor(uno_de(x).reshape(len(x), -1))).datos.argmax(1)


def con_pasos(rng, ejemplos, pasos=1500):
    """Entrada: resultado parcial + una cifra. Salida: el siguiente resultado parcial."""
    x = rng.integers(0, 10, (ejemplos, CIFRAS))
    parcial = np.concatenate([np.zeros((ejemplos, 1), int), x.cumsum(1) % 10], 1)
    red = MLP([20, 64, 10], rng, "relu")
    opt = Adam(red.parametros(), lr=3e-3)
    for _ in range(pasos):
        i, t = rng.integers(0, ejemplos, 128), rng.integers(0, CIFRAS, 128)
        entrada = np.concatenate([uno_de(parcial[i, t]), uno_de(x[i, t])], 1)
        entropia_cruzada(red(Tensor(entrada)), parcial[i, t + 1]).backward()
        opt.paso()

    def resolver(x, traza=None):
        p = np.zeros(len(x), int)
        for t in range(x.shape[1]):  # funciona con listas de cualquier longitud
            p = red(Tensor(np.concatenate([uno_de(p), uno_de(x[:, t])], 1))).datos.argmax(1)
            if traza is not None:
                traza.append(int(p[0]))
        return p

    return resolver


def main():
    rng = np.random.default_rng(0)
    prueba = rng.integers(0, 10, (2000, CIFRAS))
    verdad = prueba.sum(1) % 10
    print(f"Sumar {CIFRAS} cifras módulo 10 (al azar: 10 %)")
    print(f"{'ejemplos vistos':>17}{'de golpe':>11}{'paso a paso':>13}")
    for n in (300, 3000, 30_000):
        directa, pasos = de_golpe(rng, n), con_pasos(rng, n)
        print(f"{n:>17,}{(directa(prueba) == verdad).mean():>11.0%}"
              f"{(pasos(prueba) == verdad).mean():>13.0%}")
    traza = []
    pasos(prueba[:1], traza)
    print(f"\nEjemplo: {prueba[0].tolist()} -> pasos {traza} (correcto: {verdad[0]})")
    larga = rng.integers(0, 10, (2000, 30))
    print(f"Con 30 cifras, cinco veces más que en el entrenamiento: "
          f"{(pasos(larga) == larga.sum(1) % 10).mean():.0%}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
