"""Coches que aprenden a conducir solos, por evolución: se prueban muchos, se quedan los mejores y se copian con cambios.

    python proyectos/coche-que-aprende/coche.py                          # aprende en un circuito y lo enseña
    python proyectos/coche-que-aprende/coche.py --examen                 # ¿sabe conducir, o se sabe el circuito?
    python proyectos/coche-que-aprende/coche.py --circuitos ocho habichuela   # aprende en varios a la vez
"""

from __future__ import annotations

import argparse
import sys
import time

import numpy as np

ANCHO, ALTO, CELDA = 1.6, 1.0, 0.005  # el mundo mide 1,6 × 1 y se mira en una rejilla de 320 × 200
MITAD = 0.05  # del centro de la carretera al borde
RAYOS = np.array([-1.4, -0.8, -0.35, 0.0, 0.35, 0.8, 1.4])  # hacia dónde miran los siete sensores, en radianes
ALCANCE, TROZOS = 0.35, 24
ENTRADAS, OCULTAS, SALIDAS = len(RAYOS) + 1, 8, 2
GENES = (ENTRADAS + 1) * OCULTAS + (OCULTAS + 1) * SALIDAS  # 90 números: todo lo que sabe un coche


# --- 1. el mundo --------------------------------------------------------------------------------------
PUNTOS = {
    "ovalo": [(0.3, 0.25), (0.8, 0.14), (1.3, 0.25), (1.45, 0.5), (1.3, 0.75), (0.8, 0.86), (0.3, 0.75), (0.15, 0.5)],
    "habichuela": [(0.2, 0.2), (0.7, 0.12), (1.3, 0.15), (1.47, 0.4), (1.2, 0.6), (0.85, 0.5), (0.6, 0.62), (0.75, 0.85),
              (0.4, 0.88), (0.13, 0.6)],
    "ocho": [(0.15, 0.3), (0.45, 0.13), (0.75, 0.3), (0.95, 0.55), (1.2, 0.45), (1.1, 0.2), (1.4, 0.13), (1.48, 0.55),
             (1.25, 0.86), (0.8, 0.85), (0.5, 0.6), (0.25, 0.82), (0.12, 0.6)],
    "dientes": [(0.12, 0.15), (0.5, 0.12), (0.6, 0.4), (0.8, 0.45), (0.9, 0.14), (1.3, 0.12), (1.48, 0.35), (1.2, 0.5),
                (1.47, 0.7), (1.3, 0.88), (0.95, 0.72), (0.7, 0.88), (0.45, 0.65), (0.2, 0.86), (0.12, 0.5)],
}


class Circuito:
    """Una curva cerrada. Se guarda como mapa: en cada celda, si hay carretera y por qué punto de la vuelta va."""

    def __init__(self, puntos):
        p = np.asarray(puntos, float)
        a, b, c, d = p, np.roll(p, -1, 0), np.roll(p, -2, 0), np.roll(p, 1, 0)
        t = np.linspace(0, 1, 40, endpoint=False)[:, None, None]
        curva = 0.5 * (2 * a + (b - d) * t + (2 * d - 5 * a + 4 * b - c) * t**2 + (3 * a - d - 3 * b + c) * t**3)
        curva = curva.transpose(1, 0, 2).reshape(-1, 2)  # Catmull-Rom: pasa por todos los puntos sin picos
        lejos = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.vstack([curva, curva[:1]]), axis=0), axis=1))]
        self.largo = lejos[-1]
        s = np.linspace(0, self.largo, 240, endpoint=False)
        cerrada = np.vstack([curva, curva[:1]])
        self.centro = np.stack([np.interp(s, lejos, cerrada[:, k]) for k in (0, 1)], 1)  # 240 puntos a la misma distancia
        x, y = np.meshgrid((np.arange(round(ANCHO / CELDA)) + 0.5) * CELDA, (np.arange(round(ALTO / CELDA)) + 0.5) * CELDA)
        dist = np.sqrt((x[..., None] - self.centro[:, 0]) ** 2 + (y[..., None] - self.centro[:, 1]) ** 2)
        self.hito, self.pista = dist.argmin(-1), dist.min(-1) < MITAD

    def celda(self, x, y):
        i, j = np.floor(y / CELDA).astype(int), np.floor(x / CELDA).astype(int)
        dentro = (i >= 0) & (i < self.pista.shape[0]) & (j >= 0) & (j < self.pista.shape[1])
        i, j = np.where(dentro, i, 0), np.where(dentro, j, 0)
        return self.pista[i, j] & dentro, self.hito[i, j]

    def mirar(self, x, y, rumbo):
        """Cuánta carretera hay por delante en cada dirección, de 0 a 1."""
        angulo = rumbo[:, None, None] + RAYOS[:, None]
        r = (np.arange(TROZOS) + 1) / TROZOS
        libre, _ = self.celda(x[:, None, None] + np.cos(angulo) * r * ALCANCE, y[:, None, None] + np.sin(angulo) * r * ALCANCE)
        return np.where(libre.all(-1), TROZOS, libre.argmin(-1)) / TROZOS


# --- 2. el conductor -------------------------------------------------------------------------------------
def decidir(genes, x):
    """Una red mínima por coche: 8 entradas, 8 neuronas y 2 salidas (volante y pedal)."""
    n, corte = len(genes), (ENTRADAS + 1) * OCULTAS
    A, B = genes[:, :corte].reshape(n, OCULTAS, -1), genes[:, corte:].reshape(n, SALIDAS, -1)
    h = np.tanh(np.einsum("noi,ni->no", A[:, :, :-1], x) + A[:, :, -1])
    return np.tanh(np.einsum("nso,no->ns", B[:, :, :-1], h) + B[:, :, -1])


def correr(genes, circuito, pasos=500):
    """Todos los coches a la vez. Devuelve cuántas vueltas ha dado cada uno antes de salirse o acabar el tiempo."""
    n, c = len(genes), circuito.centro
    x, y = np.full(n, c[0, 0]), np.full(n, c[0, 1])
    rumbo = np.full(n, np.arctan2(*(c[1] - c[0])[::-1]))
    v, vivo, antes, avance = np.zeros(n), np.ones(n, bool), np.zeros(n, int), np.zeros(n)
    quieto = np.zeros(n, int)
    for _ in range(pasos):
        volante, pedal = decidir(genes, np.column_stack([circuito.mirar(x, y, rumbo), v / 0.014])).T
        v = np.clip(v + 0.0006 * pedal, 0, 0.014) * vivo
        rumbo = rumbo + 0.09 * volante * np.minimum(1, v / 0.004)  # parado no gira
        x, y = x + v * np.cos(rumbo), y + v * np.sin(rumbo)
        en_pista, hito = circuito.celda(x, y)
        paso = (hito - antes + 120) % 240 - 120  # ir marcha atrás resta
        # Un salto grande es cambiar de tramo por un cruce o un hueco: no cuenta como avanzar.
        avance += np.where(vivo & en_pista & (np.abs(paso) < 12), paso, 0)
        antes = np.where(en_pista, hito, antes)
        quieto = np.where(v > 0.001, 0, quieto + 1)
        vivo &= en_pista & (quieto < 40)
        if not vivo.any():
            break
    return avance / 240


# --- 3. la evolución ---------------------------------------------------------------------------------------
def criar(genes, notas, rng, cambio=0.25, padres=10, elite=2):
    """Los mejores pasan tal cual. El resto son copias de un padre con algunos genes cambiados."""
    mejores = genes[np.argsort(-notas)[:padres]]
    hijos = mejores[rng.integers(0, padres, len(genes) - elite)]
    toca = rng.random(hijos.shape) < 0.3
    return np.vstack([mejores[:elite], hijos + toca * cambio * rng.normal(size=hijos.shape)])


def evolucionar(circuitos, generaciones=60, coches=80, semilla=0, cambio=0.25, cada=None):
    rng = np.random.default_rng(semilla)
    genes, historia = rng.normal(size=(coches, GENES)), []
    for g in range(generaciones):
        notas = np.min([correr(genes, c) for c in circuitos], 0)  # vale lo que haga en el peor
        historia.append(notas.max())
        if cada and g % cada == 0:
            print(f"   generación {g:>3}   el mejor da {notas.max():>5.2f} vueltas   {'█' * round(8 * notas.max())}")
        campeon = genes[notas.argmax()]
        if g < generaciones - 1:
            genes = criar(genes, notas, rng, cambio)
    return campeon, historia


def examen(mapas, semillas=5, generaciones=40):
    """Cada campeón conduce en todos los circuitos, también en los que nunca ha visto."""
    print(f"Campeones que completan una vuelta, de {semillas}. En columnas, dónde se les examina.\n")
    print(f"{'aprendió en':<22}" + "".join(f"{n:>12}" for n in mapas))
    for sabe in [[n] for n in mapas] + [["ocho", "dientes"]]:
        campeones = np.array([evolucionar([mapas[n] for n in sabe], generaciones, semilla=s)[0] for s in range(semillas)])
        print(f"{' y '.join(sabe):<22}" + "".join(f"{(correr(campeones, c) >= 1).sum():>12}" for c in mapas.values()), flush=True)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--circuitos", nargs="+", default=["habichuela"], choices=PUNTOS)
    ap.add_argument("--generaciones", type=int, default=60)
    ap.add_argument("--semilla", type=int, default=0)
    ap.add_argument("--examen", action="store_true")
    a = ap.parse_args()
    mapas = {n: Circuito(p) for n, p in PUNTOS.items()}
    if a.examen:
        return examen(mapas)
    t = time.time()
    print(f"80 coches con {GENES} números al azar cada uno. Circuito: {', '.join(a.circuitos)}")
    campeon, historia = evolucionar([mapas[n] for n in a.circuitos], a.generaciones, semilla=a.semilla, cada=5)
    print(f"\nEl campeón da {historia[-1]:.2f} vueltas en 500 pasos ({time.time() - t:.0f} s). En los demás circuitos:")
    for n in mapas:
        if n not in a.circuitos:
            print(f"   {n:<12}{correr(campeon[None], mapas[n])[0]:.2f}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
