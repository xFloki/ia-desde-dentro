"""Leyes de escala: con un presupuesto fijo, ¿modelo más grande o más datos?"""

import json
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
COLUMNAS = 1500
PESOS = np.arange(1, COLUMNAS + 1) ** -0.75  # muchas causas, cada vez menos importantes


def error(parametros: int, datos: int, rng, ruido=0.5) -> float:
    """Regresión que solo ve `parametros` columnas, entrenada con `datos` ejemplos.

    Las columnas que no ve se comportan como ruido adicional. Falla por dos motivos:
    ser demasiado pequeña (lo que no ve) o tener pocos datos (lo que estima mal).
    """
    no_visto = float((PESOS[parametros:] ** 2).sum())
    X = rng.normal(size=(datos, parametros))
    y = X @ PESOS[:parametros] + rng.normal(0, np.sqrt(ruido**2 + no_visto), datos)
    w = np.linalg.lstsq(X, y, rcond=None)[0]
    return float(((w - PESOS[:parametros]) ** 2).sum()) + no_visto


def mejor_reparto(presupuesto: float, rng, repeticiones=6):
    """Prueba tamaños distintos gastando siempre parámetros x datos = presupuesto."""
    filas = []
    for n in np.unique(np.geomspace(4, presupuesto**0.5 * 0.8, 14).astype(int)):
        d = int(presupuesto / n)
        filas.append((float(np.mean([error(n, d, rng) for _ in range(repeticiones)])), int(n), d))
    return min(filas), filas


def ajustar_potencia(x, y):
    """y = a·x^b es una recta en escala logarítmica."""
    b, a = np.polyfit(np.log(x), np.log(y), 1)
    return float(np.exp(a)), float(b)


def main():
    rng = np.random.default_rng(0)
    print("1) Repartir un presupuesto (regresión lineal)")
    print(f"   {'presupuesto':>11}{'parámetros':>12}{'datos':>9}{'error':>8}{'el modelo más grande':>23}")
    optimos = []
    for C in (1e4, 3e4, 1e5, 3e5):
        (e, n, d), filas = mejor_reparto(C, rng)
        optimos.append((C, e, n))
        print(f"   {C:>11,.0f}{n:>12}{d:>9,}{e:>8.3f}{filas[-1][0]:>23.3f}")
    C, e, n = np.array(optimos).T
    print(f"   error ~ presupuesto^{ajustar_potencia(C, e)[1]:.2f}   "
          f"tamaño ideal ~ presupuesto^{ajustar_potencia(C, n)[1]:.2f}")

    ruta = RAIZ / "datos" / "escala-gpt.json"
    if ruta.exists():
        curvas = json.loads(ruta.read_text(encoding="utf-8"))
        print("\n2) El GPT del Quijote en varios tamaños (curvas guardadas, ver entrenar_escala.py)")
        print(f"   {'parámetros':>11}{'pérdida en prueba':>20}")
        for c in curvas:
            print(f"   {c['parametros']:>11,}{c['prueba']:>20.3f}")
        a, b = ajustar_potencia([c["parametros"] for c in curvas], [c["prueba"] for c in curvas])
        print(f"   ajuste: pérdida = {a:.2f}·N^{b:.3f}. Son pocos puntos y muy pequeños: ilustra, no demuestra.")

    print("\n3) Cuentas de servilleta con la regla de Chinchilla (unos 20 tokens por parámetro)")
    for miles_de_millones in (1, 8, 70):
        N = miles_de_millones * 1e9
        tokens, operaciones = 20 * N, 6 * N * 20 * N
        horas = operaciones / (1000 * 4e14) / 3600
        plazo = f"{horas:,.1f} horas" if horas < 48 else f"{horas / 24:,.0f} días"
        print(f"   {miles_de_millones:>3}B parámetros: {tokens / 1e12:.2f} billones de tokens, "
              f"{operaciones:.0e} operaciones, {plazo} con 1.000 GPU a 4e14 op/s")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
