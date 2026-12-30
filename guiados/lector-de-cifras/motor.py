"""Una red que lee tu letra. Los datos y el entrenamiento: las funciones que faltan las escribes tú.

Las 1.797 cifras son de E. Alpaydin y C. Kaynak, «Optical Recognition of Handwritten Digits», UCI Machine Learning
Repository (CC BY 4.0). Cada una mide 8 x 8 y cada casilla dice cuánta tinta hay, de 0 a 16.
"""

import numpy as np

DIBUJOS = np.array([int(letra, 17) for letra in CIFRAS], dtype=float).reshape(-1, 8, 8)
ETIQUETAS = np.array([int(letra) for letra in RESPUESTAS])
DE_ENTRENAR = 1437  # las 360 últimas se guardan para el examen
OCULTAS = 32


def al_azar(semilla=0):
    """Una red que no sabe nada: pesos pequeños al azar."""
    rng = np.random.default_rng(semilla)
    return rng.normal(0, 0.1, (64, 10)), np.zeros(10)


def dos_capas_al_azar(semilla=0):
    rng = np.random.default_rng(semilla)
    return [rng.normal(0, 0.2, (64, OCULTAS)), np.zeros(OCULTAS), rng.normal(0, 0.2, (OCULTAS, 10)), np.zeros(10)]


def probar(P, y):
    """Qué parte acierta."""
    return float((P.argmax(1) == y).mean())
