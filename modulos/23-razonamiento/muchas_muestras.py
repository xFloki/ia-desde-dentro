"""Pensar más al responder: generar varias soluciones y elegir una, votando o verificando."""

import sys

import numpy as np


def simular(n: int, rng, problemas=20_000, ruidos=(0.0, 1.0, 3.0)):
    """Cada problema tiene su dificultad; se generan n intentos y se elige uno.

    Devuelve el acierto con un verificador de cada nivel de ruido, y el acierto votando
    cuando los errores se reparten entre 20 respuestas o cuando son siempre el mismo.
    """
    facilidad = rng.beta(1.2, 2, problemas)
    correcto = rng.random((problemas, n)) < facilidad[:, None]
    filas = np.arange(problemas)

    verificador = []
    for ruido in ruidos:
        nota = correcto + rng.normal(0, ruido, correcto.shape)
        verificador.append(correcto[filas, nota.argmax(1)].mean())

    votos = correcto.sum(1)
    error = np.where(correcto, -1, rng.integers(0, 20, correcto.shape))
    rival_disperso = np.max([(error == k).sum(1) for k in range(20)], axis=0)
    rival_unico = n - votos
    voto = [((votos > r) + 0.5 * (votos == r)).mean() for r in (rival_disperso, rival_unico)]
    return [float(v) for v in verificador + voto]


def main():
    rng = np.random.default_rng(0)
    columnas = ["perfecto", "ruido 1", "ruido 3", "dispersos", "repetidos"]
    print(f"{'':>9}|{'elige un verificador':^30}|{'votan, con errores':^20}")
    print(f"{'muestras':>9}|" + "".join(f"{c:>10}" for c in columnas[:3]) + "|"
          + "".join(f"{c:>10}" for c in columnas[3:]))
    for n in (1, 4, 16, 64):
        r = simular(n, rng)
        print(f"{n:>9}|" + "".join(f"{v:>10.0%}" for v in r[:3]) + "|"
              + "".join(f"{v:>10.0%}" for v in r[3:]))
    print("\nEl verificador importa más que el número de muestras. Y votar empeora "
          "las cosas\nsi el modelo se equivoca siempre de la misma manera.")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
