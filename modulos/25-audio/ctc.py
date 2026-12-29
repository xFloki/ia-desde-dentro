"""CTC: entrenar un reconocedor de voz sin saber en qué instante suena cada letra."""

import itertools
import sys

import numpy as np

BLANCO = 0


def colapsar(camino) -> list[int]:
    """Une repeticiones y quita blancos: h h _ o o l l a -> h o l a."""
    return [int(s) for s, _ in itertools.groupby(camino) if s != BLANCO]


def probabilidad_bruta(P: np.ndarray, objetivo: list[int]) -> float:
    """Suma todos los caminos que colapsan en el objetivo. Imposible en audios reales."""
    T, V = P.shape
    return sum(float(np.prod(P[np.arange(T), list(c)]))
               for c in itertools.product(range(V), repeat=T) if colapsar(c) == objetivo)


def probabilidad_ctc(P: np.ndarray, objetivo: list[int]) -> float:
    """La misma suma con programación dinámica: T·L operaciones en vez de V^T."""
    estados = [BLANCO]
    for s in objetivo:
        estados += [s, BLANCO]
    a = np.zeros(len(estados))
    a[0], a[1] = P[0, BLANCO], P[0, estados[1]]
    for t in range(1, len(P)):
        nuevo = a.copy()  # quedarse
        nuevo[1:] += a[:-1]  # avanzar uno
        for i in range(2, len(estados)):  # saltar el blanco entre dos letras distintas
            if estados[i] != BLANCO and estados[i] != estados[i - 2]:
                nuevo[i] += a[i - 2]
        a = nuevo * P[t, estados]
    return float(a[-1] + a[-2])


def main():
    letras = "_hola"
    camino = [1, 1, 0, 2, 2, 3, 0, 4, 4]
    print("1) Colapsar:", " ".join(letras[c] for c in camino), "->",
          "".join(letras[c] for c in colapsar(camino)))
    print("   Para una letra doble hace falta un blanco en medio:",
          colapsar([1, 1, 1]), "frente a", colapsar([1, 0, 1]))

    rng = np.random.default_rng(0)
    P, objetivo = rng.dirichlet(np.ones(3), 9), [1, 2, 2]
    print(f"\n2) Sumar los {3**9:,} caminos: {probabilidad_bruta(P, objetivo):.10f}")
    print(f"   Programación dinámica:   {probabilidad_ctc(P, objetivo):.10f}")

    print("\n3) El camino más probable no siempre da el texto más probable")
    P = np.array([[0.6, 0.4], [0.6, 0.4]])
    voraz = colapsar(P.argmax(1))
    print(f"   voraz: {voraz or 'nada'} (camino con probabilidad {0.6 * 0.6:.2f})")
    print(f"   texto «{letras[1]}»: probabilidad total {probabilidad_ctc(P, [1]):.2f}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
