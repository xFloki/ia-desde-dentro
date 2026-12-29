"""Aprende a jugar al cuatro en raya jugando contra sí mismo, sin ver ninguna partida humana.

    python proyectos/cuatro-en-raya/entrenar.py --minutos 30
    python proyectos/cuatro-en-raya/entrenar.py --minutos 30 --seguir   # mejora la red que ya hay
"""

from __future__ import annotations

import argparse
import os
import sys
import time
from concurrent.futures import ProcessPoolExecutor

os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")  # el reparto entre procesadores lo hacemos nosotros

import numpy as np  # noqa: E402
from cerebro import PESOS, Red, buscar  # noqa: E402
from juego import LLENO, U, a_planos, gana, poner  # noqa: E402
from jugar import torneo  # noqa: E402

from minia import Adam  # noqa: E402


def partidas(red: Red, n: int, simulaciones: int, semilla: int):
    """Juega n partidas a la vez. Devuelve posiciones, visitas de la búsqueda y resultado final."""
    rng = np.random.default_rng(semilla)
    yo, rival, cual = np.zeros(n, U), np.zeros(n, U), np.arange(n)
    guardado, resultado = [], np.zeros(n)  # resultado para quien empezó
    for turno in range(42):
        visitas = buscar(red, yo, rival, simulaciones, rng)
        reparto = visitas / visitas.sum(1, keepdims=True)
        guardado.append((yo, rival, reparto, cual, turno % 2))
        if turno < 10:  # al principio se sortea, para ver aperturas variadas
            jugada = (reparto.cumsum(1) > rng.random((len(yo), 1))).argmax(1)
        else:
            jugada = visitas.argmax(1)
        yo, rival = poner(yo, rival, jugada)
        fin = gana(rival)
        resultado[cual[fin]] = 1 if turno % 2 == 0 else -1
        sigue = ~fin & ((yo | rival) != U(LLENO))
        yo, rival, cual = yo[sigue], rival[sigue], cual[sigue]
        if not len(yo):
            break
    planos = np.concatenate([a_planos(a, b) for a, b, *_ in guardado]).astype(np.int8)
    repartos = np.concatenate([r for _, _, r, _, _ in guardado]).astype(np.float32)
    notas = np.concatenate([resultado[c] * (1 if t == 0 else -1) for *_, c, t in guardado]).astype(np.float32)
    return planos, repartos, notas


def espejo(planos, repartos, rng):
    """El tablero visto en un espejo vale lo mismo: el doble de ejemplos gratis."""
    vuelta = rng.random(len(planos)) < 0.5
    planos, repartos = planos.astype(np.float32), repartos.copy()
    planos[vuelta] = planos[vuelta].reshape(-1, 6, 7, 2)[:, :, ::-1].reshape(-1, 42, 2)
    repartos[vuelta] = repartos[vuelta][:, ::-1]
    return planos, repartos


def estudiar(red, opt, memoria, pasos, rng, tamano=256):
    planos, repartos, notas = (np.concatenate(x) for x in zip(*memoria))
    for _ in range(pasos):
        i = rng.integers(0, len(planos), tamano)
        x, meta = espejo(planos[i], repartos[i], rng)
        jugada, pronostico = red(x)
        # Dos lecciones: jugar como jugó la búsqueda, y adivinar quién acabó ganando.
        fallo_jugada = -((jugada.softmax() + 1e-9).log() * meta).sum(-1).mean()
        fallo_nota = ((pronostico - notas[i][:, None]) ** 2).mean()
        (fallo_jugada + fallo_nota).backward()
        opt.paso()
    return float(fallo_jugada.datos), float(fallo_nota.datos)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--minutos", type=float, default=30)
    ap.add_argument("--simulaciones", type=int, default=64)
    ap.add_argument("--procesos", type=int, default=max(1, (os.cpu_count() or 2) - 1))
    ap.add_argument("--partidas", type=int, default=128, help="por proceso y vuelta")
    ap.add_argument("--seguir", action="store_true", help="parte de los pesos guardados, no de cero")
    a = ap.parse_args()

    semilla = time.time_ns() % 2**32 if a.seguir else 0  # al seguir, que no repita las mismas partidas
    rng, red = np.random.default_rng(semilla), Red.cargar() if a.seguir else Red()
    ritmo = 1.2e-3 if a.seguir else 2e-3
    opt = Adam(red.parametros(), lr=ritmo, decaimiento=1e-2)
    memoria, inicio, vuelta, jugadas = [], time.time(), 0, 0
    with ProcessPoolExecutor(a.procesos) as grupo:
        while (avance := (time.time() - inicio) / (60 * a.minutos)) < 1:
            tareas = [grupo.submit(partidas, red, a.partidas, a.simulaciones, semilla + 1000 * vuelta + k)
                      for k in range(a.procesos)]
            nuevas = [t.result() for t in tareas]
            jugadas += a.procesos * a.partidas
            memoria = (memoria + nuevas)[-20 * a.procesos:]  # lo muy viejo lo jugó alguien peor
            opt.lr = ritmo * (1 - 0.9 * avance)
            fj, fn = estudiar(red, opt, memoria, 60 * a.procesos, rng)
            if vuelta % 5 == 0:
                g, e, p = torneo(red, 0, 2, 40)
                print(f"{avance:4.0%}  {jugadas:6d} partidas  fallo jugada {fj:.2f}  nota {fn:.2f}  "
                      f"solo intuición contra un rival que mira 2 jugadas: gana {g}, empata {e}, pierde {p}", flush=True)
                red.guardar()
            vuelta += 1
    red.guardar()
    print(f"Listo: {jugadas} partidas. Guardado en {PESOS.name}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
