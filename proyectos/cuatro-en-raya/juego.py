"""Las reglas del cuatro en raya, para muchas partidas a la vez.

Cada tablero son dos números enteros de 49 bits: las fichas de quien mueve y las del rival.
La columna c ocupa los bits 7c a 7c+5, de abajo arriba, y el 7c+6 queda siempre libre:

     5 12 19 26 33 40 47
     4 11 18 25 32 39 46
     3 10 17 24 31 38 45
     2  9 16 23 30 37 44
     1  8 15 22 29 36 43
     0  7 14 21 28 35 42
"""

import numpy as np

U = np.uint64
FILAS, COLUMNAS = 6, 7
SUELO = np.array([1 << (7 * c) for c in range(7)], dtype=U)
TECHO = np.array([1 << (7 * c + 5) for c in range(7)], dtype=U)
COLUMNA = np.array([((1 << 6) - 1) << (7 * c) for c in range(7)], dtype=U)
CASILLAS = np.array([7 * c + f for f in range(6) for c in range(7)], dtype=U)  # por filas, desde abajo
LLENO = int(sum(int(c) for c in COLUMNA))

# Las 69 formas de hacer cuatro en raya, como índices de casilla (fila · 7 + columna).
LINEAS = np.array([[(f + i * df) * 7 + c + i * dc for i in range(4)]
                   for df, dc in ((0, 1), (1, 0), (1, 1), (1, -1)) for f in range(6) for c in range(7)
                   if f + 3 * df < 6 and 0 <= c + 3 * dc < 7])


def legales(yo, rival) -> np.ndarray:
    """(n, 7) con verdadero donde la columna no está llena."""
    return ((yo | rival)[:, None] & TECHO) == 0


def poner(yo, rival, columna):
    """Juega y devuelve el tablero visto por el otro jugador."""
    todo = yo | rival
    ficha = (todo + SUELO[columna]) & COLUMNA[columna]  # al sumar, el acarreo sube hasta el primer hueco
    return rival, yo | ficha


def gana(fichas) -> np.ndarray:
    """¿Hay cuatro seguidas? Desplaza y cruza el tablero consigo mismo en cada dirección."""
    hay = np.zeros(np.shape(fichas), bool)
    for d in (1, 7, 6, 8):  # vertical, horizontal y las dos diagonales
        dos = fichas & (fichas >> U(d))
        hay |= (dos & (dos >> U(2 * d))) != 0
    return hay


def a_planos(yo, rival) -> np.ndarray:
    """(n, 42, 2): dónde están mis fichas y dónde las del rival."""
    return np.stack([(p[:, None] >> CASILLAS) & U(1) for p in (yo, rival)], axis=2).astype(np.float32)


def dibujar(yo, rival, mias="X", suyas="O") -> str:
    p = a_planos(np.array([yo], dtype=U), np.array([rival], dtype=U))[0]
    casilla = [mias if a else suyas if b else "·" for a, b in p]
    return "\n".join(" ".join(casilla[f * 7:f * 7 + 7]) for f in range(5, -1, -1)) + "\n1 2 3 4 5 6 7"
