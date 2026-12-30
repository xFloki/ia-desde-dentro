"""Un rival de cuatro en raya que piensa. El tablero y las reglas: las funciones que faltan las escribes tú."""

import random

FILAS, COLUMNAS = 6, 7
VACIA, PERSONA, RIVAL = 0, 1, -1  # cambiar de turno es cambiar de signo
CENTRO = (3, 2, 4, 1, 5, 0, 6)    # las columnas, empezando por la del medio
INFINITO = 10 ** 9
VICTORIA = 10 ** 6

# Las 69 formas de hacer cuatro en raya, cada una con sus cuatro casillas (fila, columna).
LINEAS = [[(f + i * df, c + i * dc) for i in range(4)]
          for df, dc in ((0, 1), (1, 0), (1, 1), (1, -1)) for f in range(FILAS) for c in range(COLUMNAS)
          if f + 3 * df < FILAS and 0 <= c + 3 * dc < COLUMNAS]


def tablero_nuevo():
    return [[VACIA] * COLUMNAS for _ in range(FILAS)]  # tablero[0] es la fila de abajo


def libres(tablero):
    """Las columnas donde aún cabe una ficha, empezando por el centro."""
    return [c for c in CENTRO if tablero[FILAS - 1][c] == VACIA]


def al_azar(tablero, ficha):
    return random.choice(libres(tablero))


def notas_por_columna(tablero, ficha, nota):
    """Prueba cada columna y apunta qué nota saca el tablero que queda."""
    return {c: nota(soltar(tablero, c, ficha)) for c in libres(tablero)}


def la_mejor(notas):
    return max(notas, key=notas.get)


def enfrentar(uno, otro, partidas):
    """Cuántas gana cada uno. Empiezan por turnos y las dos primeras fichas caen al azar."""
    ganadas = [0, 0, 0]
    for n in range(partidas):
        tablero, turno = tablero_nuevo(), PERSONA if n % 2 else RIVAL
        for jugada in range(FILAS * COLUMNAS):
            quien = al_azar if jugada < 2 else uno if turno == PERSONA else otro
            tablero = soltar(tablero, quien(tablero, turno), turno)
            if gana(tablero, turno):
                ganadas[0 if turno == PERSONA else 1] += 1
                break
            turno = -turno
        else:
            ganadas[2] += 1
    return ganadas
