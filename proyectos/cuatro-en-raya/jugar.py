"""Juega contra la red, o ponla a prueba.

    python proyectos/cuatro-en-raya/jugar.py                 # tú contra ella
    python proyectos/cuatro-en-raya/jugar.py --torneo        # ella contra programas clásicos
"""

from __future__ import annotations

import argparse
import sys
from functools import lru_cache

import numpy as np
from cerebro import Red, buscar
from juego import LLENO, U, dibujar, gana, legales, poner

ORDEN = (3, 2, 4, 1, 5, 0, 6)


# --- el rival clásico: mirar unas jugadas por delante, sin aprender nada -------------------
@lru_cache(maxsize=400_000)
def minimax(yo: int, rival: int, fondo: int, alfa=-2, beta=2) -> int:
    """1 si gano seguro en `fondo` jugadas, −1 si pierdo, 0 si no se sabe."""
    if fondo == 0 or (yo | rival) == LLENO:
        return 0
    for c in ORDEN:
        if not (yo | rival) >> (7 * c + 5) & 1:
            todo = yo | rival
            nuevo = yo | ((todo + (1 << 7 * c)) & (63 << 7 * c))
            nota = 1 if _gana(nuevo) else -minimax(rival, nuevo, fondo - 1, -beta, -alfa)
            alfa = max(alfa, nota)
            if alfa >= beta or alfa == 1:
                break
    return alfa


def _gana(x: int) -> bool:
    return any((d := x & (x >> s)) & (d >> 2 * s) for s in (1, 7, 6, 8))


def clasico(yo: int, rival: int, fondo: int, rng) -> int:
    """La mejor columna según minimax. Entre iguales, al azar pero prefiriendo el centro."""
    notas = {}
    for c in ORDEN:
        if not (yo | rival) >> (7 * c + 5) & 1:
            nuevo = yo | (((yo | rival) + (1 << 7 * c)) & (63 << 7 * c))
            notas[c] = 1 if _gana(nuevo) else -minimax(rival, nuevo, fondo - 1) if fondo > 1 else 0
    mejores = [c for c, n in notas.items() if n == max(notas.values())]
    pesos = np.array([4 - abs(c - 3) for c in mejores], float)
    return int(rng.choice(mejores, p=pesos / pesos.sum()))


def elegir(red, yo, rival, simulaciones: int) -> np.ndarray:
    """Con 0 simulaciones juega por pura intuición."""
    if simulaciones == 0:
        return red.opinar(yo, rival)[0].argmax(1)
    return buscar(red, yo, rival, simulaciones).argmax(1)


def torneo(red, simulaciones: int, fondo: int, n=100, semilla=0) -> tuple[int, int, int]:
    """n partidas, la mitad empezando cada uno, con las dos primeras jugadas al azar. fondo 0: juega al azar."""
    rng = np.random.default_rng(semilla)
    yo, rival = np.zeros(n, U), np.zeros(n, U)
    toca_red = np.arange(n) % 2 == 0
    marcador, vivas = np.zeros(n), np.ones(n, bool)
    for turno in range(42):
        v = np.flatnonzero(vivas)
        if not len(v):
            break
        jugada = np.zeros(n, int)
        for i in v:
            if turno < 2 or (not toca_red[i] and fondo == 0):
                jugada[i] = rng.choice(np.flatnonzero(legales(yo[i:i + 1], rival[i:i + 1])[0]))
            elif not toca_red[i]:
                jugada[i] = clasico(int(yo[i]), int(rival[i]), fondo, rng)
        suyas = v[toca_red[v]]
        if turno >= 2 and len(suyas):
            jugada[suyas] = elegir(red, yo[suyas], rival[suyas], simulaciones)
        yo[v], rival[v] = poner(yo[v], rival[v], jugada[v])
        fin = vivas & gana(rival)
        marcador[fin] = np.where(toca_red[fin], 1, -1)
        vivas &= ~fin & ((yo | rival) != U(LLENO))
        toca_red = ~toca_red
    return int((marcador == 1).sum()), int((marcador == 0).sum()), int((marcador == -1).sum())


def partida(red, simulaciones):
    yo, rival = np.zeros(1, U), np.zeros(1, U)
    humano = input("¿Empiezas tú? [S/n] ").strip().lower() != "n"
    while True:
        if humano:
            print("\n" + dibujar(yo[0], rival[0], "X", "O"))
            while True:
                c = input("Tu columna: ").strip()
                if c in tuple("1234567") and legales(yo, rival)[0, int(c) - 1]:
                    break
                print("Escribe el número de una columna con hueco.")
            jugada = np.array([int(c) - 1])
        else:
            visitas = buscar(red, yo, rival, simulaciones)
            jugada = visitas.argmax(1)
            _, nota = red.opinar(yo, rival)
            print(f"\nJuego en la {jugada[0] + 1}. A ojo, mis opciones van {nota[0]:+.2f}, de −1 a +1. "
                  f"He mirado cada columna {visitas[0].astype(int).tolist()} veces.")
        yo, rival = poner(yo, rival, jugada)
        if gana(rival)[0] or (yo | rival)[0] == U(LLENO):
            print("\n" + dibujar(rival[0], yo[0], *("XO" if humano else "OX")))
            return print("Tablas." if not gana(rival)[0] else "¡Has ganado!" if humano else "He ganado yo.")
        humano = not humano


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--torneo", action="store_true")
    ap.add_argument("--simulaciones", type=int, default=200)
    a = ap.parse_args()
    red = Red.cargar()
    if not a.torneo:
        return partida(red, a.simulaciones)
    print(f"{'':<30}{'gana':>6}{'empata':>8}{'pierde':>8}   de 100")
    for nombre, fondo in (("al azar", 0), ("mira 2 jugadas", 2), ("mira 4 jugadas", 4), ("mira 6 jugadas", 6)):
        for s in (0, a.simulaciones):
            g, e, p = torneo(red, s, fondo)
            quien = f"{nombre}, {'solo intuición' if s == 0 else f'{s} simulaciones'}"
            print(f"{quien:<38}{g:>4}{e:>7}{p:>8}", flush=True)


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
