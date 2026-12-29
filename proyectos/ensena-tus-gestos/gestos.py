"""Enséñale unos gestos con cuatro fotos de cada uno, y que los reconozca.

    python proyectos/ensena-tus-gestos/gestos.py mis_fotos nueva.jpg    # una subcarpeta por gesto dentro de mis_fotos
    python proyectos/ensena-tus-gestos/gestos.py --examen               # piedra, papel o tijera (descarga 29 MB la primera vez)

Para abrir fotos hace falta Pillow: pip install pillow
"""

from __future__ import annotations

import argparse
import io
import re
import sys
import urllib.request
import zipfile
from pathlib import Path

import numpy as np

AQUI = Path(__file__).resolve().parent
ORIGEN = "https://storage.googleapis.com/download.tensorflow.org/data/rps-test-set.zip"
LADO, CELDAS, RUMBOS = 48, 6, 8


# --- 1. de una foto a 288 números --------------------------------------------------------
def rasgos(fotos: np.ndarray) -> np.ndarray:
    """Hacia dónde van los bordes en cada zona de la foto (se conoce como HOG).

    La foto se parte en 6×6 zonas. En cada una se suma cuánto borde hay en ocho direcciones.
    Así da igual que haya más o menos luz: solo cuentan los contornos.
    """
    dx, dy = np.zeros_like(fotos), np.zeros_like(fotos)
    dx[:, :, 1:-1] = fotos[:, :, 2:] - fotos[:, :, :-2]
    dy[:, 1:-1] = fotos[:, 2:] - fotos[:, :-2]
    fuerza = np.hypot(dx, dy)
    rumbo = np.arctan2(dy, dx) % np.pi / np.pi * RUMBOS  # un borde y el contrario cuentan igual
    abajo = np.floor(rumbo)
    n, k = len(fotos), LADO // CELDAS
    zonas = np.zeros((n, CELDAS, CELDAS, RUMBOS))
    for r in range(RUMBOS):
        # Lo que cae entre dos direcciones se reparte entre las dos.
        parte = (abajo % RUMBOS == r) * (1 - rumbo + abajo) + ((abajo + 1) % RUMBOS == r) * (rumbo - abajo)
        zonas[..., r] = (fuerza * parte).reshape(n, CELDAS, k, CELDAS, k).sum((2, 4))
    v = np.sqrt(zonas).reshape(n, -1)
    return v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-6)


def pixeles(fotos: np.ndarray) -> np.ndarray:
    """El rival: la foto encogida a 12×12, tal cual."""
    v = fotos.reshape(-1, 12, LADO // 12, 12, LADO // 12).mean((2, 4)).reshape(len(fotos), -1)
    v = v - v.mean(1, keepdims=True)
    return v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-6)


# --- 2. de los números al gesto ------------------------------------------------------------
class Cabeza:
    """Regresión logística. Se entrena desde cero en un instante cada vez que le enseñas algo."""

    def __init__(self, X, y, clases: int, pasos=200, ritmo=5.0, freno=1e-3):
        self.media = X.mean(0)
        X, Y = X - self.media, np.eye(clases)[y]
        peso = 1 / np.maximum(Y.sum(0), 1)[y]          # que un gesto con más fotos no mande más
        peso = (peso / peso.sum())[:, None]
        self.W, self.b = np.zeros((X.shape[1], clases)), np.zeros(clases)
        for _ in range(pasos):
            error = (self._softmax(X) - Y) * peso
            self.W -= ritmo * (X.T @ error + freno * self.W)
            self.b -= ritmo * error.sum(0)

    def _softmax(self, X):
        z = X @ self.W + self.b
        p = np.exp(z - z.max(1, keepdims=True))
        return p / p.sum(1, keepdims=True)

    def probabilidades(self, X) -> np.ndarray:
        return self._softmax(X - self.media)


# --- 3. fotos ---------------------------------------------------------------------------------
def con_pillow():
    try:
        from PIL import Image, ImageOps
    except ImportError:
        raise SystemExit("Para abrir fotos hace falta Pillow: pip install pillow") from None
    return Image, ImageOps


def abrir(foto) -> np.ndarray:
    """El cuadrado del centro, en gris y a 48×48."""
    Image, ImageOps = con_pillow()
    imagen = ImageOps.exif_transpose(Image.open(foto)).convert("L")
    lado = min(imagen.size)
    return np.asarray(ImageOps.fit(imagen, (lado, lado)).resize((LADO, LADO), Image.BOX), np.float32) / 255


def carpeta(ruta: Path):
    clases = sorted(d.name for d in ruta.iterdir() if d.is_dir() and not d.name.startswith("."))
    fotos, y = [], []
    for i, c in enumerate(clases):
        for f in sorted((ruta / c).iterdir()):
            if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp", ".bmp"):
                try:
                    fotos.append(abrir(f))
                    y.append(i)
                except OSError:
                    print(f"Aviso: no he podido abrir {f}")
    if len(set(y)) < 2:
        raise SystemExit(f"{ruta} necesita al menos dos subcarpetas con fotos, una por gesto")
    return np.array(fotos), np.array(y), clases


# --- 4. ¿cuántas fotos hacen falta? ---------------------------------------------------------------
def manos():
    """372 fotos de cuatro manos jugando a piedra, papel o tijera, de Laurence Moroney."""
    con_pillow()
    zip_ = AQUI / "datos" / "manos.zip"
    if not zip_.exists():
        zip_.parent.mkdir(exist_ok=True)
        print("Descargando 29 MB de fotos...")
        temporal = zip_.with_suffix(".parte")
        urllib.request.urlretrieve(ORIGEN, temporal)
        temporal.rename(zip_)
    fotos, y, de_quien = [], [], []
    with zipfile.ZipFile(zip_) as z:
        for nombre in sorted(z.namelist()):
            if m := re.search(r"/(rock|paper|scissors)/test\D+(\d+)-.*\.png$", nombre):
                fotos.append(abrir(io.BytesIO(z.read(nombre))))
                y.append(("rock", "paper", "scissors").index(m[1]))
                de_quien.append(int(m[2]))
    return np.array(fotos), np.array(y), np.array(de_quien)


def examen(repeticiones=10):
    fotos, y, mano = manos()
    rng = np.random.default_rng(0)

    def nota(X, aprende, examina):
        p = Cabeza(X[aprende], y[aprende], 3).probabilidades(X[examina])
        return (p.argmax(1) == y[examina]).mean()

    print(f"{len(fotos)} fotos de {len(set(mano))} manos. Al azar acertaría el 33 %\n")
    print(f"{'':<30}{'la misma mano':>24}{'otra mano':>22}")
    print(f"{'fotos de cada gesto':<30}{'píxeles':>12}{'bordes':>12}{'píxeles':>12}{'bordes':>10}")
    entradas = pixeles(fotos), rasgos(fotos)
    for k in (1, 2, 5, 10, 20):
        notas = np.zeros((2, 2))
        for _ in range(repeticiones):
            for h in set(mano):
                aprende = np.concatenate([rng.permutation(np.flatnonzero((mano == h) & (y == c)))[:k] for c in range(3)])
                misma = np.setdiff1d(np.flatnonzero(mano == h), aprende)
                for i, X in enumerate(entradas):
                    notas[0, i] += nota(X, aprende, misma)
                    notas[1, i] += nota(X, aprende, np.flatnonzero(mano != h))
        notas /= repeticiones * len(set(mano))
        print(f"{k:<30}{notas[0, 0]:>12.0%}{notas[0, 1]:>12.0%}{notas[1, 0]:>12.0%}{notas[1, 1]:>10.0%}")
    tres = [np.mean([nota(X, np.flatnonzero(mano != h), np.flatnonzero(mano == h)) for h in set(mano)]) for X in entradas]
    print(f"{'todas las de otras tres manos':<30}{'':>24}{tres[0]:>12.0%}{tres[1]:>10.0%}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("carpeta", nargs="?", type=Path)
    ap.add_argument("fotos", nargs="*", type=Path)
    ap.add_argument("--examen", action="store_true")
    a = ap.parse_args()
    if a.examen:
        return examen()
    if not a.carpeta or not a.carpeta.is_dir() or not a.fotos:
        ap.error("di la carpeta con tus fotos y la foto que quieres reconocer, o usa --examen")
    fotos, y, clases = carpeta(a.carpeta)
    cabeza = Cabeza(rasgos(fotos), y, len(clases))
    print("He aprendido de " + ", ".join(f"{(y == i).sum()} de «{c}»" for i, c in enumerate(clases) if (y == i).any()))
    for f in a.fotos:
        try:
            foto = abrir(f)
        except OSError:
            print(f"{f}: no existe o no es una foto")
            continue
        p = cabeza.probabilidades(rasgos(foto[None]))[0]
        print(f"{f.name}: " + ", ".join(f"{clases[i]} {p[i]:.0%}" for i in np.argsort(-p)[:3]))


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
