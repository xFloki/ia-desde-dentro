"""Una red que adivina lo que dibujas mientras lo dibujas, entre cincuenta cosas.

    python proyectos/adivina-mi-dibujo/adivinar.py                 # el examen: cuánto acierta, y con cuánto dibujo
    python proyectos/adivina-mi-dibujo/adivinar.py --ver gato      # cómo lo dibuja la gente, y qué dice la red
    python proyectos/adivina-mi-dibujo/adivinar.py --entrenar 40   # la entrena desde cero, 40 minutos

El examen descarga 25 MB de dibujos la primera vez. Entrenar, 170 MB más.
"""

from __future__ import annotations

import argparse
import json
import sys
import time
import unicodedata
import urllib.parse
import urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

from minia import Adam, Lineal, Modulo, Tensor, entropia_cruzada

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent / "lee-tu-letra"))
from cifras import Convolucion, en_letras  # noqa: E402

PESOS = AQUI / "pesos.npz"
ORIGEN = "https://storage.googleapis.com/quickdraw_dataset/full/simplified/"
COSAS = json.loads((AQUI / "cosas.json").read_text(encoding="utf-8"))  # nombre en inglés -> [«un», «gato»]
NOMBRES = [n for _, n in COSAS.values()]


# --- 1. los dibujos -------------------------------------------------------------------------
def cargar(parte: str, por_cosa: int) -> tuple[list, np.ndarray, list]:
    """Dibujos de «Quick, Draw!»: cada uno es una lista de trazos, y cada trazo, una lista de puntos.

    De cada cosa hay más de cien mil. Se descarga solo un trozo del archivo, y otro distinto para el examen.
    """
    desde, cuantos = {"entreno": (0, 3_400_000), "examen": (20_000_000, 500_000)}[parte]

    def bajar(cosa):
        ruta = AQUI / "datos" / f"{cosa}-{parte}.ndjson"
        if not ruta.exists():
            ruta.parent.mkdir(exist_ok=True)
            peticion = urllib.request.Request(ORIGEN + urllib.parse.quote(cosa) + ".ndjson",
                                              headers={"Range": f"bytes={desde}-{desde + cuantos}"})
            with urllib.request.urlopen(peticion) as r:
                datos = r.read()
            temporal = ruta.with_suffix(".parte")
            temporal.write_bytes(datos)
            temporal.rename(ruta)
        lineas = ruta.read_text(encoding="utf-8", errors="ignore").split("\n")
        return [d for d in map(json.loads, lineas[1:-1]) if d["recognized"]][:por_cosa]

    if not (AQUI / "datos" / f"{list(COSAS)[-1]}-{parte}.ndjson").exists():
        print("Descargando dibujos...")
    with ThreadPoolExecutor(8) as hilos:
        grupos = list(hilos.map(bajar, COSAS))
    dibujos = [[np.array(t, np.float32).T for t in d["drawing"]] for g in grupos for d in g]
    return dibujos, np.repeat(np.arange(len(grupos)), [len(g) for g in grupos]), [d["countrycode"] for g in grupos for d in g]


def recortar(trazos: list, parte: float) -> list:
    """Solo el principio del dibujo, como si aún se estuviera haciendo."""
    quedan = max(2, round(parte * sum(map(len, trazos))))
    salida = []
    for t in trazos:
        if quedan > 0:
            salida.append(t[:quedan])
            quedan -= len(t)
    return salida


def pintar(trazos: list, grosor=0.85) -> np.ndarray:
    """De trazos a 28×28. Se encaja en el recuadro y cada píxel mira a qué distancia le queda la línea."""
    puntos = np.concatenate(trazos)
    menor, mayor = puntos.min(0), puntos.max(0)
    k = 23 / max((mayor - menor).max(), 1e-6)
    a, b = [], []
    for t in trazos:
        t = (t - (menor + mayor) / 2) * k + 13.5
        a.append(t[:-1] if len(t) > 1 else t)
        b.append(t[1:] if len(t) > 1 else t)
    a, b = np.concatenate(a)[:, None, :], np.concatenate(b)[:, None, :]
    y, x = np.divmod(np.arange(784, dtype=np.float32), 28)
    p, d = np.stack([x, y], 1)[None], b - a
    t = np.clip(((p - a) * d).sum(2) / np.maximum((d**2).sum(2), 1e-9), 0, 1)
    lejos = np.sqrt((((a + t[..., None] * d) - p) ** 2).sum(2)).min(0)
    return np.clip(grosor + 0.5 - lejos, 0, 1).reshape(28, 28)


# --- 2. la red ----------------------------------------------------------------------------------
class Red(Modulo):
    """28×28 -> 14×14 con 24 filtros -> 7×7 con 48 -> 96 números -> una nota por cosa."""

    def __init__(self, semilla=0):
        rng = np.random.default_rng(semilla)
        self.c1, self.c2 = Convolucion(28, 5, 1, 24, rng), Convolucion(14, 3, 24, 48, rng)
        self.oculta, self.salida = Lineal(7 * 7 * 48, 96, rng), Lineal(96, len(COSAS), rng)

    def __call__(self, imagenes: np.ndarray) -> Tensor:
        x = self.c2(self.c1(Tensor(imagenes.reshape(len(imagenes), 784, 1))))
        return self.salida(self.oculta(x.reshape(len(imagenes), -1)).relu())

    def guardar(self, ruta=PESOS):
        np.savez(ruta, **{f"p{i}": p.datos.astype(np.float16) for i, p in enumerate(self.parametros())})

    @staticmethod
    def cargar(ruta=PESOS) -> Red:
        red, z = Red(), np.load(ruta)
        for i, p in enumerate(red.parametros()):
            p.datos = z[f"p{i}"].astype(np.float32)
        return red


def probabilidades(red, x) -> np.ndarray:
    z = np.concatenate([red(x[i:i + 500]).datos for i in range(0, len(x), 500)])
    p = np.exp(z - z.max(1, keepdims=True))
    return p / p.sum(1, keepdims=True)


def entrenar(minutos: float, por_cosa=6000, lote=128, lr=2e-3):
    dibujos, y, _ = cargar("entreno", por_cosa)
    print(f"{len(dibujos):,} dibujos de {len(COSAS)} cosas. Pintándolos dos veces: enteros y a medias...", flush=True)
    rng = np.random.default_rng(0)
    partes = np.concatenate([np.ones(len(dibujos)), rng.uniform(0.2, 1, len(dibujos))])
    x = np.stack([(pintar(recortar(d, p)) * 255).astype(np.uint8) for d, p in zip(dibujos + dibujos, partes)])
    y = np.concatenate([y, y])
    red = Red()
    opt, inicio, aviso, paso, media = Adam(red.parametros(), lr=lr), time.time(), 0.0, 0, 0.0
    print(f"{red.n_parametros():,} parámetros", flush=True)
    while (avance := (time.time() - inicio) / 60 / minutos) < 1:
        opt.lr = lr * min(1, (paso + 1) / 100) * (0.02 + 0.98 * (1 + np.cos(np.pi * avance)) / 2)
        filas = rng.integers(0, len(x), lote)
        imagenes = x[filas].astype(np.float32) / 255
        volteados = rng.random(lote) < 0.5                       # un gato mirando al otro lado es el mismo gato
        imagenes[volteados] = imagenes[volteados, :, ::-1]
        perdida = entropia_cruzada(red(imagenes), y[filas])
        perdida.backward()
        opt.paso()
        paso += 1
        media += (float(perdida.datos) - media) / min(paso, 200)
        if avance >= aviso:
            aviso += 0.05
            print(f"{avance:4.0%}  paso {paso:6}  pérdida {media:.3f}", flush=True)
            red.guardar()
    red.guardar()


# --- 3. el examen -------------------------------------------------------------------------------------
def examen(red):
    dibujos, y, paises = cargar("examen", 200)
    print(f"{red.n_parametros():,} parámetros. {len(dibujos):,} dibujos que no ha visto, de {len(COSAS)} cosas\n")
    print(f"{'parte del dibujo':<20}{'acierta':>9}{'está entre sus 3 primeras':>28}")
    for parte in (0.2, 0.4, 0.6, 0.8, 1):
        p = probabilidades(red, np.stack([pintar(recortar(d, parte)) for d in dibujos]).astype(np.float32))
        orden = np.argsort(-p, 1)
        print(f"{parte:<20.0%}{(orden[:, 0] == y).mean():>9.1%}{(orden[:, :3] == y[:, None]).any(1).mean():>28.1%}")
    dice = p.argmax(1)
    nota = np.array([(dice[y == c] == c).mean() for c in range(len(COSAS))])
    orden = np.argsort(-nota)
    print("\nLas más fáciles:  " + ", ".join(f"{NOMBRES[c]} {nota[c]:.0%}" for c in orden[:5]))
    print("Las más difíciles: " + ", ".join(f"{NOMBRES[c]} {nota[c]:.0%}" for c in orden[:-6:-1]))
    lios = Counter((NOMBRES[a], NOMBRES[b]) for a, b in zip(y, dice) if a != b).most_common(5)
    print("Las confunde:      " + ", ".join(f"{a} con {b} ({n})" for (a, b), n in lios))
    veces = Counter(paises)
    print("\nDe dónde son los dibujos: " + ", ".join(f"{p} {n / len(paises):.0%}" for p, n in veces.most_common(5)))
    paises = np.array(paises)
    for nombre, grupo in (("los 5 países con más dibujos", [p for p, _ in veces.most_common(5)]),
                          ("los que tienen menos de 100", [p for p, n in veces.items() if n < 100])):
        filas = np.isin(paises, grupo)
        print(f"   acierto en {nombre:<30}{(dice[filas] == y[filas]).mean():.1%}   ({filas.sum()} dibujos)")


def elegir_muestras(red):
    """Un dibujo típico de cada cosa, para la lámina del README: el que más se parece a la media de los que tiene claros."""
    dibujos, y, _ = cargar("examen", 200)
    x = np.stack([pintar(d) for d in dibujos]).astype(np.float32)
    p, salida = probabilidades(red, x), {}
    for c, cosa in enumerate(COSAS):
        filas = np.flatnonzero(y == c)
        claros = filas[p[filas, c] >= min(0.95, np.sort(p[filas, c])[-10])]
        planos = x[claros].reshape(len(claros), -1)
        trazos = dibujos[claros[np.argmax(planos @ planos.mean(0) / np.linalg.norm(planos, axis=1))]]
        puntos = np.concatenate(trazos)
        menor, mayor = puntos.min(0), puntos.max(0)
        k = 100 / max(mayor - menor)
        salida[cosa] = [np.round((t - (menor + mayor) / 2) * k + 50).astype(int).tolist() for t in trazos]
    (AQUI / "muestras.json").write_text(json.dumps(salida, separators=(",", ":")), encoding="utf-8")


def sencillo(texto: str) -> str:
    """«Árbol» y «arbol» son lo mismo."""
    return unicodedata.normalize("NFD", texto.strip().lower()).encode("ascii", "ignore").decode()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--entrenar", type=float, metavar="MINUTOS")
    ap.add_argument("--ver", metavar="COSA", help="enseña tres dibujos de una cosa: gato, árbol…")
    ap.add_argument("--muestras", action="store_true", help="vuelve a elegir los dibujos de muestras.json")
    a = ap.parse_args()
    if a.muestras:
        return elegir_muestras(Red.cargar())
    if a.ver:
        sin_tildes = {sencillo(n): n for n in NOMBRES}
        if sencillo(a.ver) not in sin_tildes:
            ap.error(f"no conoce «{a.ver}». Conoce: {', '.join(NOMBRES)}")
        a.ver = sin_tildes[sencillo(a.ver)]
    if a.entrenar:
        entrenar(a.entrenar)
    red = Red.cargar()
    if not a.ver:
        return examen(red)
    dibujos, y, _ = cargar("examen", 200)
    for i in np.flatnonzero(y == NOMBRES.index(a.ver))[:3]:
        x = pintar(dibujos[i]).astype(np.float32)
        p = probabilidades(red, x[None])[0]
        print(en_letras(x) + "\n" + ", ".join(f"{NOMBRES[c]} {p[c]:.0%}" for c in np.argsort(-p)[:3]) + "\n")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
