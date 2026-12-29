"""La red y la búsqueda: la intuición propone jugadas y el árbol las comprueba."""

from pathlib import Path

import numpy as np
from juego import LINEAS, LLENO, U, a_planos, gana, legales, poner

from minia import Lineal, Modulo, Tensor

PESOS = Path(__file__).with_name("pesos.npz")


class Red(Modulo):
    """Mira cada una de las 69 líneas posibles con los mismos filtros. Da jugadas y pronóstico."""

    def __init__(self, filtros=16, ancho=96, semilla=0):
        rng = np.random.default_rng(semilla)
        self.linea = Lineal(8, filtros, rng)  # 4 casillas × 2 jugadores
        self.junta = Lineal(len(LINEAS) * filtros, ancho, rng)
        self.jugada = Lineal(ancho, 7, rng)
        self.pronostico = Lineal(ancho, 1, rng)
        self.jugada.W.datos *= 0.1
        self.pronostico.W.datos *= 0.1

    def __call__(self, planos: np.ndarray) -> tuple[Tensor, Tensor]:
        n = len(planos)
        x = Tensor(planos[:, LINEAS].reshape(n, len(LINEAS), 8))
        h = self.junta(self.linea(x).relu().reshape(n, -1)).relu()
        return self.jugada(h), self.pronostico(h).tanh()

    def opinar(self, yo, rival) -> tuple[np.ndarray, np.ndarray]:
        """Probabilidad de cada columna y quién va ganando, de −1 a 1, para quien mueve."""
        z, v = self(a_planos(yo, rival))
        z = np.where(legales(yo, rival), z.datos, -1e9)
        p = np.exp(z - z.max(1, keepdims=True))
        return p / p.sum(1, keepdims=True), v.datos[:, 0]

    def guardar(self, ruta=PESOS):
        np.savez_compressed(ruta, **{f"p{i}": p.datos.astype(np.float16) for i, p in enumerate(self.parametros())})

    @staticmethod
    def cargar(ruta=PESOS):
        red, z = Red(), np.load(ruta)
        for i, p in enumerate(red.parametros()):
            p.datos = z[f"p{i}"].astype(np.float32)
        return red


def buscar(red, yo, rival, simulaciones: int, rng=None, explorar=1.5) -> np.ndarray:
    """Búsqueda en árbol (MCTS) en muchos tableros a la vez. Devuelve cuántas veces visita cada columna.

    Cada simulación baja por el árbol eligiendo la jugada con mejor
        media de resultados  +  explorar · intuición · √visitas / (1 + visitas a esa jugada)
    hasta llegar a una posición nueva. La red la valora, y esa nota se apunta en todo el camino,
    cambiando de signo en cada turno: lo bueno para mí es malo para ti.
    """
    G, g = len(yo), np.arange(len(yo))
    M = simulaciones + 1
    visitas = np.zeros((G, M, 7), np.float32)
    suma = np.zeros((G, M, 7), np.float32)
    hijo = np.zeros((G, M, 7), np.int32)  # 0 = todavía no existe (la raíz no es hija de nadie)
    final = np.full((G, M), np.nan, np.float32)  # resultado, si ahí se acaba la partida
    previa = np.zeros((G, M, 7), np.float32)
    puede = np.zeros((G, M, 7), bool)
    creados = np.ones(G, np.int32)

    previa[:, 0], _ = red.opinar(yo, rival)
    puede[:, 0] = legales(yo, rival)
    if rng is not None:  # al entrenar, algo de azar en la raíz para no jugar siempre igual
        azar = rng.gamma(0.8, 1, (G, 7)) * puede[:, 0]
        previa[:, 0] = 0.75 * previa[:, 0] + 0.25 * azar / azar.sum(1, keepdims=True)

    for _ in range(simulaciones):
        nodo, bajando, camino = np.zeros(G, np.int32), np.ones(G, bool), []
        a, b = yo.copy(), rival.copy()
        while bajando.any():
            v = visitas[g, nodo]
            media = suma[g, nodo] / np.maximum(v, 1)
            nota = media + explorar * previa[g, nodo] * np.sqrt(v.sum(1, keepdims=True) + 1) / (1 + v)
            jugada = np.where(puede[g, nodo], nota, -np.inf).argmax(1)
            camino.append((nodo.copy(), jugada, bajando.copy()))
            na, nb = poner(a, b, jugada)
            a, b = np.where(bajando, na, a), np.where(bajando, nb, b)
            siguiente = hijo[g, nodo, jugada]
            nuevo = bajando & (siguiente == 0)
            f = np.flatnonzero(nuevo)
            hijo[f, nodo[f], jugada[f]] = creados[f]
            nodo = np.where(nuevo, creados, np.where(bajando, siguiente, nodo))
            creados[f] += 1
            # Una partida terminada también detiene la bajada.
            bajando &= ~nuevo & np.isnan(final[g, nodo])

        # Valorar la posición a la que se ha llegado, vista por quien mueve en ella.
        valor = final[g, nodo].copy()
        nuevas = np.flatnonzero((visitas[g, nodo].sum(1) == 0) & np.isnan(valor) & (previa[g, nodo].sum(1) == 0))
        if len(nuevas):
            n, x, y = nodo[nuevas], a[nuevas], b[nuevas]
            p, v = red.opinar(x, y)
            previa[nuevas, n], puede[nuevas, n] = p, legales(x, y)
            perdida, tablas = gana(y), (x | y) == U(LLENO)
            final[nuevas, n] = np.where(perdida, -1, np.where(tablas, 0, np.nan))
            valor[nuevas] = np.where(perdida, -1, np.where(tablas, 0, v))
        for n, j, activo in reversed(camino):
            valor = np.where(activo, -valor, valor)
            visitas[g, n, j] += activo
            suma[g, n, j] += np.where(activo, valor, 0)
    salida = visitas[:, 0]
    for c in range(7):  # si puede ganar ya, gana. Sin esta regla a veces lo deja para luego: total, también gana
        ya = legales(yo, rival)[:, c] & gana(poner(yo, rival, np.full(G, c))[1])
        salida[ya] = 0
        salida[ya, c] = simulaciones
    return salida
