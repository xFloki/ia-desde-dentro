"""Una red convolucional que reconoce cifras escritas a mano, entrenada con minia.

    python proyectos/lee-tu-letra/cifras.py                 # mide la red ya entrenada (descarga 11 MB la primera vez)
    python proyectos/lee-tu-letra/cifras.py --entrenar      # la entrena desde cero, unos 4 minutos
    python proyectos/lee-tu-letra/cifras.py --ver           # enseña dónde se equivoca
"""

from __future__ import annotations

import argparse
import gzip
import sys
import time
import urllib.request
from pathlib import Path

import numpy as np

from minia import Adam, Lineal, Modulo, Tensor, concatenar, entropia_cruzada

AQUI = Path(__file__).resolve().parent
PESOS = AQUI / "pesos.npz"
ORIGEN = "https://ossci-datasets.s3.amazonaws.com/mnist/"


def cargar(parte: str) -> tuple[np.ndarray, np.ndarray]:
    """MNIST: `train` son 60.000 cifras y `t10k`, otras 10.000 escritas por otras personas."""
    datos = []
    for tipo in ("images-idx3", "labels-idx1"):
        ruta = AQUI / "datos" / f"{parte}-{tipo}-ubyte.gz"
        if not ruta.exists():
            ruta.parent.mkdir(exist_ok=True)
            print(f"Descargando {ruta.name}...")
            temporal = ruta.with_suffix(".parte")
            urllib.request.urlretrieve(ORIGEN + ruta.name, temporal)
            temporal.rename(ruta)
        datos.append(np.frombuffer(gzip.decompress(ruta.read_bytes()), np.uint8, offset=16 if "images" in tipo else 8))
    return datos[0].reshape(-1, 28, 28).astype(np.float32) / 255, datos[1].astype(np.int64)


# --- la red ---------------------------------------------------------------------------
def vecinos(lado: int, k: int, salto: int) -> np.ndarray:
    """Qué k·k casillas mira cada posición de salida. La casilla lado² es el borde, siempre a cero."""
    n = np.full((lado + 2 * (k // 2),) * 2, lado * lado)
    n[k // 2:k // 2 + lado, k // 2:k // 2 + lado] = np.arange(lado * lado).reshape(lado, lado)
    v = np.lib.stride_tricks.sliding_window_view(n, (k, k))[::salto, ::salto]
    return v.reshape(-1, k * k).copy()


class Convolucion(Modulo):
    """El mismo filtro en cada posición. Con salto 2, la salida mide la mitad de lado."""

    def __init__(self, lado, k, entra, sale, rng, salto=2):
        self.indices = vecinos(lado, k, salto)
        self.filtro = Lineal(k * k * entra, sale, rng)

    def __call__(self, x: Tensor) -> Tensor:  # (n, lado·lado, canales)
        n, _, canales = x.forma
        # Una casilla de más, a cero, para lo que cae fuera de la imagen.
        borde = Tensor(np.zeros((n, 1, canales), dtype=np.float32))
        ventanas = concatenar([x, borde], eje=1)[:, self.indices]
        return self.filtro(ventanas.reshape(n, len(self.indices), -1)).relu()


class Red(Modulo):
    """28×28 -> 14×14 con 12 filtros -> 7×7 con 24 -> 10 cifras."""

    def __init__(self, semilla=0):
        rng = np.random.default_rng(semilla)
        self.c1 = Convolucion(28, 5, 1, 12, rng)
        self.c2 = Convolucion(14, 5, 12, 24, rng)
        self.salida = Lineal(7 * 7 * 24, 10, rng)

    def __call__(self, imagenes: np.ndarray) -> Tensor:
        x = Tensor(imagenes.reshape(len(imagenes), 784, 1))
        return self.salida(self.c2(self.c1(x)).reshape(len(imagenes), -1))

    def guardar(self, ruta=PESOS):
        np.savez(ruta, **{f"p{i}": p.datos.astype(np.float32) for i, p in enumerate(self.parametros())})

    @staticmethod
    def cargar(ruta=PESOS) -> Red:
        red, z = Red(), np.load(ruta)
        for i, p in enumerate(red.parametros()):
            p.datos = z[f"p{i}"]
        return red


# --- que se parezca a lo que dibujará la gente ---------------------------------------------
def deformar(x: np.ndarray, rng) -> np.ndarray:
    """Gira, inclina, estira y mueve un poco cada imagen: la cifra sigue siendo la misma."""
    n = len(x)
    giro, inclina = rng.normal(0, 0.15, n), rng.normal(0, 0.15, n)
    ex, ey = np.exp(rng.normal(0, 0.1, (2, n)))
    mx, my = rng.normal(0, 1.3, (2, n))
    f, c = (np.mgrid[:28, :28] - 13.5).reshape(2, 1, -1)
    # Para cada píxel de la imagen nueva, de dónde sale en la vieja.
    co, si = np.cos(giro)[:, None], np.sin(giro)[:, None]
    of = (co * f - si * c) * ey[:, None] + 13.5 + my[:, None]
    oc = (si * f + co * c + inclina[:, None] * f) * ex[:, None] + 13.5 + mx[:, None]
    f0, c0 = np.floor(of).astype(int), np.floor(oc).astype(int)
    df, dc = of - f0, oc - c0
    ancho = np.pad(x, ((0, 0), (1, 2), (1, 2)))
    fila = np.arange(n)[:, None]
    f0, c0 = np.clip(f0 + 1, 0, 29), np.clip(c0 + 1, 0, 29)
    mezcla = ((1 - df) * ((1 - dc) * ancho[fila, f0, c0] + dc * ancho[fila, f0, c0 + 1])
              + df * ((1 - dc) * ancho[fila, f0 + 1, c0] + dc * ancho[fila, f0 + 1, c0 + 1]))
    return mezcla.reshape(n, 28, 28).astype(np.float32)


def entrenar(x, y, epocas=12, tamano=64, lr=2e-3, avisar=print) -> Red:
    rng, red = np.random.default_rng(1), Red()
    opt = Adam(red.parametros(), lr=lr)
    pasos, t0 = epocas * (len(x) // tamano), time.time()
    orden = np.concatenate([rng.permutation(len(x))[: len(x) // tamano * tamano] for _ in range(epocas)])
    for paso, filas in enumerate(orden.reshape(-1, tamano)):
        opt.lr = lr * (0.02 + 0.98 * (1 + np.cos(np.pi * paso / pasos)) / 2)
        perdida = entropia_cruzada(red(deformar(x[filas], rng)), y[filas])
        perdida.backward()
        opt.paso()
        if paso % 500 == 0:
            avisar(f"paso {paso:5d} de {pasos}  pérdida {float(perdida.datos):.3f}  ({time.time() - t0:.0f} s)")
    return red


def predecir(red: Red, x: np.ndarray) -> np.ndarray:
    """Probabilidades, por tandas para no llenar la memoria."""
    z = np.concatenate([red(x[i:i + 500]).datos for i in range(0, len(x), 500)])
    p = np.exp(z - z.max(1, keepdims=True))
    return p / p.sum(1, keepdims=True)


def en_letras(imagen: np.ndarray) -> str:
    return "\n".join("".join(" .:*#"[min(4, int(v * 5))] * 2 for v in fila) for fila in imagen[2:26, 2:26])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--entrenar", action="store_true")
    ap.add_argument("--ver", action="store_true", help="dibuja los tres fallos más seguros de sí mismos")
    a = ap.parse_args()
    x, y = cargar("t10k")
    if a.entrenar:
        red = entrenar(*cargar("train"))
        red.guardar()
    else:
        red = Red.cargar()
    p = predecir(red, x)
    dice = p.argmax(1)
    print(f"{red.n_parametros():,} parámetros. Acierto en 10.000 cifras que no ha visto: {(dice == y).mean():.2%}")

    # Lo mismo, pero con las cifras movidas: ¿ha aprendido la forma o el sitio?
    for nombre, mueve in (("movidas 4 píxeles a un lado", lambda v: np.pad(v, ((0, 0), (0, 0), (4, 0)))[:, :, :28]),
                          ("en negativo", lambda v: 1 - v),
                          ("del revés", lambda v: v[:, ::-1, ::-1])):
        print(f"   {nombre:<30}{(predecir(red, mueve(x)).argmax(1) == y).mean():.1%}")

    fallos = np.flatnonzero(dice != y)
    parejas = {}
    for i in fallos:
        parejas[(y[i], dice[i])] = parejas.get((y[i], dice[i]), 0) + 1
    peores = sorted(parejas.items(), key=lambda v: -v[1])[:4]
    print("Confusiones más comunes:", ", ".join(f"{r} por {d} ({n})" for (r, d), n in peores))
    if a.ver:
        for i in fallos[np.argsort(-p[fallos].max(1))][:3]:
            print(f"\nEra un {y[i]} y dice {dice[i]} con un {p[i].max():.0%}\n{en_letras(x[i])}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
