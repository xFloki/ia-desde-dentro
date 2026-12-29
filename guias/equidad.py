"""Tres ideas de justicia que no se pueden cumplir a la vez."""

import sys

import numpy as np


def grupo(a, b, rng, umbral=0.5, n=200_000):
    """Personas con un riesgo real s y una puntuación perfectamente calibrada."""
    s = rng.beta(a, b, n)
    ocurre = rng.random(n) < s
    marcado = s >= umbral
    return {"tasa real": ocurre.mean(), "marcados": marcado.mean(),
            "falsos positivos": marcado[~ocurre].mean(),
            "falsos negativos": (~marcado)[ocurre].mean(),
            "aciertos entre marcados": ocurre[marcado].mean()}


def main():
    rng = np.random.default_rng(0)
    A, B = grupo(2, 3, rng), grupo(3, 2, rng)
    print(f"{'':<26}{'grupo A':>9}{'grupo B':>9}")
    for k in A:
        print(f"{k:<26}{A[k]:>9.0%}{B[k]:>9.0%}")
    print("\nLa misma puntuación y el mismo umbral para todos. Como la tasa real difiere, "
          "igualar\nlos errores obligaría a tratar distinto a personas con el mismo riesgo.")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
