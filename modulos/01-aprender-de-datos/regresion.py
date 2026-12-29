"""Aprender = medir el error y moverse cuesta abajo. Regresión lineal desde cero."""

import sys

import numpy as np


def datos_pisos(n=80, semilla=0):
    """Metros cuadrados y precio (miles de euros) inventados: 40 + 3·m² + ruido."""
    rng = np.random.default_rng(semilla)
    metros = rng.uniform(30, 150, n)
    precio = 40 + 3.0 * metros + rng.normal(0, 25, n)
    return metros, precio


def error_cuadratico(w, b, x, y):
    return float(np.mean((w * x + b - y) ** 2))


def gradiente(w, b, x, y):
    """Derivadas del error respecto a w y b, calculadas a mano."""
    residuo = w * x + b - y
    return 2 * np.mean(residuo * x), 2 * np.mean(residuo)


def entrenar(x, y, lr=0.1, pasos=200):
    w, b, historia = 0.0, 0.0, []
    for _ in range(pasos):
        historia.append(error_cuadratico(w, b, x, y))
        dw, db = gradiente(w, b, x, y)
        w, b = w - lr * dw, b - lr * db
    return w, b, historia


def ajustar_polinomio(x, y, grado):
    return np.polynomial.Polynomial.fit(x, y, grado)


def main():
    metros, precio = datos_pisos()
    # Normalizar es imprescindible: sin ello, el valle es tan estrecho que el paso rebota.
    media, desv = metros.mean(), metros.std()
    x = (metros - media) / desv

    print("1) Descenso de gradiente con distintas tasas de aprendizaje")
    for lr in (0.001, 0.1, 1.05):
        w, b, h = entrenar(x, precio, lr)
        print(f"   lr={lr:<6} error inicial {h[0]:9.0f}  final {h[-1]:12.4g}")

    w, b, _ = entrenar(x, precio)
    print(f"\n2) Lo aprendido: precio = {b - w * media / desv:.1f} + {w / desv:.2f}·m²"
          "   (los datos se generaron con 40 + 3·m²)")

    print("\n3) Sobreajuste: el error de entrenamiento engaña")
    rng = np.random.default_rng(3)
    x_e, x_p = rng.uniform(-1, 1, 15), rng.uniform(-1, 1, 200)
    y_e = np.sin(3 * x_e) + rng.normal(0, 0.2, 15)
    y_p = np.sin(3 * x_p) + rng.normal(0, 0.2, 200)
    print("   grado   entrenamiento   prueba")
    for grado in (1, 3, 5, 12):
        pol = ajustar_polinomio(x_e, y_e, grado)
        print(f"   {grado:>5}   {np.mean((pol(x_e) - y_e) ** 2):13.4f}   "
              f"{np.mean((pol(x_p) - y_p) ** 2):.4g}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
