"""Un clasificador entero: de dos medidas a tres porcentajes.

    python guias/clasificar.py

Aprende a distinguir limones, mandarinas y naranjas por su ancho y su largo. Las frutas son inventadas.
"""

from __future__ import annotations

import sys

import numpy as np

FRUTAS = ["limón", "mandarina", "naranja"]
CENTROS = np.array([[5.4, 7.2], [6.4, 5.2], [7.6, 7.4]])  # ancho y largo típicos, en centímetros
VARIA = 0.65


def recoger(por_fruta: int, rng) -> tuple[np.ndarray, np.ndarray]:
    """Frutas al azar alrededor de lo típico de cada una. Ninguna es exactamente igual."""
    y = np.repeat(np.arange(3), por_fruta)
    return CENTROS[y] + VARIA * rng.normal(size=(len(y), 2)), y


def porcentajes(notas: np.ndarray) -> np.ndarray:
    """Softmax: de notas cualesquiera a números positivos que suman 1."""
    e = np.exp(notas - notas.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


class Clasificador:
    """Regresión logística: una nota por fruta, y las notas pasadas a porcentajes."""

    def __init__(self):
        self.W, self.b = np.zeros((2, 3)), np.zeros(3)

    def notas(self, x: np.ndarray) -> np.ndarray:
        return x @ self.W + self.b

    def aprender(self, x: np.ndarray, y: np.ndarray, pasos=3000, lr=0.5):
        media, correcta = x.mean(0), np.eye(3)[y]
        z = x - media                                    # centrar las medidas hace que aprenda antes
        for _ in range(pasos):
            error = porcentajes(z @ self.W + self.b) - correcta
            self.W -= lr * z.T @ error / len(x)
            self.b -= lr * error.mean(0)
        self.b -= media @ self.W                         # y al final se deshace, para usar centímetros
        return self


def confusiones(real: np.ndarray, dicho: np.ndarray, n=3) -> np.ndarray:
    """Una fila por lo que era y una columna por lo que dijo."""
    tabla = np.zeros((n, n), int)
    for r, d in zip(real, dicho):
        tabla[r, d] += 1
    return tabla


def bayes(antes: np.ndarray, encaja: np.ndarray) -> np.ndarray:
    """Lo que creías, multiplicado por lo bien que encaja la pista, y repartido para que sume 1."""
    p = antes * encaja
    return p / p.sum()


def entrenado() -> Clasificador:
    return Clasificador().aprender(*recoger(100, np.random.default_rng(0)))


def ensenar(modelo, nombre, ancho, largo):
    notas = modelo.notas(np.array([ancho, largo]))
    p = porcentajes(notas)
    print(f"{nombre:<20}{ancho:>5} × {largo:<5}" + "".join(f"{n:>8.1f}" for n in notas) + "   "
          + "".join(f"{q:>8.1%}" for q in p) + f"   {FRUTAS[p.argmax()]}")


def main():
    modelo = entrenado()
    print("1) De medidas a notas, y de notas a porcentajes")
    print(f"{'':<33}{'notas':^24}   {'porcentajes':^24}")
    print(f"{'':<33}" + "".join(f"{f[:6]:>8}" for f in FRUTAS) + "   " + "".join(f"{f[:6]:>8}" for f in FRUTAS))
    ensenar(modelo, "un limón normal", 5.4, 7.2)
    ensenar(modelo, "algo a medias", 6.6, 7.0)
    print("\n   Cosas que nunca ha visto:")
    ensenar(modelo, "un huevo", 4.5, 6.0)
    ensenar(modelo, "un melón", 15.0, 22.0)

    x, y = recoger(200, np.random.default_rng(1))
    p = porcentajes(modelo.notas(x))
    dicho = p.argmax(1)
    print(f"\n2) Examen con 600 frutas nuevas: acierta el {(dicho == y).mean():.1%}")
    print(f"{'era / dijo':<12}" + "".join(f"{f:>11}" for f in FRUTAS))
    for f, fila in zip(FRUTAS, confusiones(y, dicho)):
        print(f"{f:<12}" + "".join(f"{v:>11}" for v in fila))

    seguro = p.max(1) >= 0.8
    print(f"\n3) Si solo contesta cuando pasa del 80 %: contesta el {seguro.mean():.0%} y acierta el "
          f"{(dicho == y)[seguro].mean():.1%}")

    print("\n4) La regla de Bayes: una fruta a ciegas, y dos pistas")
    p = np.ones(3) / 3
    for pista, encaja in (("(ninguna)", np.ones(3)), ("es alargada", np.array([0.9, 0.05, 0.3])),
                          ("huele a naranja", np.array([0.1, 0.5, 0.9]))):
        p = bayes(p, encaja)
        print(f"   {pista:<18}" + "  ".join(f"{f} {q:.0%}" for f, q in zip(FRUTAS, p)))


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
