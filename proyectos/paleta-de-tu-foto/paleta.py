"""Los colores de tu foto: agrupar píxeles parecidos con k-medias, sin que nadie diga qué grupos hay.

    python proyectos/paleta-de-tu-foto/paleta.py                     # con un atardecer de ejemplo
    python proyectos/paleta-de-tu-foto/paleta.py mi-foto.png -k 6    # deja mi-foto-6-colores.png
    python proyectos/paleta-de-tu-foto/paleta.py --examen            # ¿cuánto se pierde con k colores?
"""

from __future__ import annotations

import argparse
import struct
import sys
import zlib
from pathlib import Path

import numpy as np


# --- azar con semilla, idéntico al de la web (mulberry32) ------------------------------------------
def azar(semilla: int):
    s = semilla & 0xFFFFFFFF

    def f() -> float:
        nonlocal s
        s = (s + 0x6D2B79F5) & 0xFFFFFFFF
        t = ((s ^ (s >> 15)) * (1 | s)) & 0xFFFFFFFF
        t = ((t + (((t ^ (t >> 7)) * (61 | t)) & 0xFFFFFFFF)) & 0xFFFFFFFF) ^ t
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return f


# --- leer y escribir PNG solo con la biblioteca estándar ---------------------------------------------
def leer_png(ruta) -> np.ndarray:
    """PNG de 8 bits en color o gris, con o sin transparencia, sin entrelazar. Devuelve alto × ancho × 3."""
    ruta = Path(ruta)
    if ruta.is_dir():
        raise SystemExit(f"{ruta} es una carpeta. Dame una foto en PNG.")
    if not ruta.is_file():
        raise SystemExit(f"No encuentro el archivo {ruta}. Comprueba el nombre, o arrastra la foto a esta ventana para escribirlo.")
    try:
        return _leer_png(ruta)
    except (struct.error, zlib.error, ValueError, NameError, UnboundLocalError):
        raise SystemExit(f"{ruta} parece un PNG cortado o dañado. Prueba a guardarlo otra vez.") from None


def _leer_png(ruta: Path) -> np.ndarray:
    datos = ruta.read_bytes()
    if datos[:8] != b"\x89PNG\r\n\x1a\n":
        raise SystemExit(f"{ruta} no es un PNG. Ábrelo con cualquier programa de fotos y guárdalo como PNG.")
    i, comprimido = 8, b""
    while i < len(datos):
        largo, tipo = struct.unpack(">I4s", datos[i:i + 8])
        trozo = datos[i + 8:i + 8 + largo]
        if tipo == b"IHDR":
            ancho, alto, bits, color, _, _, entrelazado = struct.unpack(">IIBBBBB", trozo)
        elif tipo == b"IDAT":
            comprimido += trozo
        i += 12 + largo
    canales = {0: 1, 2: 3, 4: 2, 6: 4}.get(color)
    if bits != 8 or canales is None or entrelazado:
        raise SystemExit("Este PNG usa una forma poco común (paleta, 16 bits o entrelazado). Guárdalo otra vez como PNG normal.")
    crudo, fila = zlib.decompress(comprimido), ancho * canales
    img, previa = np.zeros((alto, fila), np.uint8), np.zeros(fila, np.int32)
    for y in range(alto):
        filtro, linea = crudo[y * (fila + 1)], np.frombuffer(crudo[y * (fila + 1) + 1:(y + 1) * (fila + 1)], np.uint8).astype(np.int32)
        if filtro == 0:
            actual = linea
        elif filtro == 2:
            actual = (linea + previa) & 255
        else:  # 1, 3 y 4 dependen del píxel de la izquierda: hay que ir de uno en uno
            actual = np.zeros(fila, np.int32)
            for x in range(fila):
                a = actual[x - canales] if x >= canales else 0
                b, c = previa[x], previa[x - canales] if x >= canales else 0
                if filtro == 1:
                    p = a
                elif filtro == 3:
                    p = (a + b) // 2
                else:
                    e = a + b - c
                    p = min((abs(e - a), 0, a), (abs(e - b), 1, b), (abs(e - c), 2, c))[2]
                actual[x] = (linea[x] + p) & 255
        img[y], previa = actual, actual
    img = img.reshape(alto, ancho, canales).astype(float)
    if canales in (2, 4):  # lo transparente se ve sobre blanco, como en la web
        opaco = img[..., -1:] / 255
        img = img[..., :-1] * opaco + 255 * (1 - opaco)
    img = np.repeat(img, 3, 2) if img.shape[2] == 1 else img
    return img.round().astype(np.uint8)


def escribir_png(ruta, img: np.ndarray):
    alto, ancho, _ = img.shape
    crudo = b"".join(b"\x00" + img[y].astype(np.uint8).tobytes() for y in range(alto))
    trozo = lambda tipo, d: struct.pack(">I", len(d)) + tipo + d + struct.pack(">I", zlib.crc32(tipo + d))  # noqa: E731
    Path(ruta).write_bytes(b"\x89PNG\r\n\x1a\n" + trozo(b"IHDR", struct.pack(">IIBBBBB", ancho, alto, 8, 2, 0, 0, 0))
                           + trozo(b"IDAT", zlib.compress(crudo, 9)) + trozo(b"IEND", b""))


def atardecer(ancho=96, alto=64) -> np.ndarray:
    """Una foto de ejemplo, dibujada con cuentas: cielo, sol, mar y una barca."""
    img = np.zeros((alto, ancho, 3))
    for y in range(alto):
        for x in range(ancho):
            t = y / (alto * 0.62)
            if t < 1:
                cielo = np.array([255, 140, 60]) * t + np.array([70, 40, 110]) * (1 - t)
            else:
                ola = 0.5 + 0.5 * np.sin(x * 0.7 + y * 1.9)
                cielo = np.array([20, 60, 110]) + ola * np.array([20, 30, 40])
            if (x - ancho * 0.62) ** 2 + (y - alto * 0.5) ** 2 < (alto * 0.14) ** 2:
                cielo = np.array([255, 215, 90])
            if alto * 0.66 < y < alto * 0.74 and ancho * 0.2 < x < ancho * 0.38 - (y - alto * 0.66):
                cielo = np.array([40, 25, 20])
            img[y, x] = cielo
    return img.round().astype(np.uint8)


# --- k-medias -----------------------------------------------------------------------------------------
def distancias(X: np.ndarray, C: np.ndarray) -> np.ndarray:
    """Distancia al cuadrado de cada píxel a cada color, sumando rojo, verde y azul en ese orden."""
    d = np.zeros((len(X), len(C)))
    for j in range(3):
        d += (X[:, None, j] - C[None, :, j]) ** 2
    return d


def empezar(X: np.ndarray, k: int, rnd) -> np.ndarray:
    """k-medias++: el primer color, un píxel al azar; cada siguiente, mejor lejos de los que ya hay."""
    C = [X[int(rnd() * len(X))]]
    for _ in range(1, k):
        d = distancias(X, np.array(C)).min(1)
        acumulado = np.cumsum(d)
        objetivo = rnd() * acumulado[-1]
        C.append(X[min(int(np.searchsorted(acumulado, objetivo, side="right")), len(X) - 1)])
    return np.array(C, dtype=float)


def kmedias(X: np.ndarray, k: int, semilla=1, vueltas=30, al_azar=False):
    """Repite: cada píxel al color más cercano; cada color, a la media de sus píxeles. Devuelve colores, grupos y error por vuelta."""
    X = X.astype(float)
    rnd = azar(semilla)
    C = np.array([X[int(rnd() * len(X))] for _ in range(k)]) if al_azar else empezar(X, k, rnd)
    errores = []
    for _ in range(vueltas):
        d = distancias(X, C)
        grupo = d.argmin(1)
        errores.append(float(d[np.arange(len(X)), grupo].mean()))
        nuevo = C.copy()
        for j in range(k):
            if (grupo == j).any():
                nuevo[j] = X[grupo == j].mean(0)
        if np.array_equal(nuevo, C):
            break
        C = nuevo
    return C, grupo, errores


def populares(X: np.ndarray, k: int) -> np.ndarray:
    """Sin aprender: redondea cada color a 8 niveles y se queda con los k que más salen."""
    cubos = (X // 32) * 32 + 16
    valores, cuantos = np.unique(cubos, axis=0, return_counts=True)
    return valores[np.argsort(-cuantos, kind="stable")[:k]].astype(float)


def error_con(X: np.ndarray, C: np.ndarray) -> float:
    return float(distancias(X.astype(float), C).min(1).mean())


def examen():
    X = atardecer().reshape(-1, 3)
    print("Error medio por píxel (distancia, de 0 a 442) al pintar el atardecer de ejemplo con k colores.\n")
    print(f"{'k':>4}{'los k más frecuentes':>24}{'k-medias':>12}")
    for k in (2, 4, 8, 16):
        print(f"{k:>4}{error_con(X, populares(X, k)) ** 0.5:>24.1f}{kmedias(X, k)[2][-1] ** 0.5:>12.1f}")
    print("\nEl punto de partida importa. Error final con k = 6 y diez semillas distintas:")
    for nombre, al_azar in (("empezando con píxeles al azar", True), ("empezando con k-medias++", False)):
        e = [kmedias(X, 6, s, al_azar=al_azar)[2][-1] ** 0.5 for s in range(10)]
        print(f"   {nombre:<32} mejor {min(e):.1f}, peor {max(e):.1f}")
    C, _, errores = kmedias(X, 6)
    print(f"\nCon k = 6 se para en la vuelta {len(errores)}. Error en cada vuelta: " + ", ".join(f"{e ** 0.5:.1f}" for e in errores))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("foto", nargs="?", help="un PNG; sin él, usa un atardecer de ejemplo")
    ap.add_argument("-k", type=int, default=6, help="cuántos colores (de 1 a 64)")
    ap.add_argument("--examen", action="store_true", help="mide cuánto se pierde con pocos colores")
    a = ap.parse_args()
    if a.examen:
        return examen()
    if not 1 <= a.k <= 64:
        ap.error("-k va de 1 a 64")
    img = leer_png(a.foto) if a.foto else atardecer()
    paso = max(1, int(np.ceil(max(img.shape[:2]) / 200)))  # para aprender basta una foto pequeña
    C, _, errores = kmedias(img[::paso, ::paso].reshape(-1, 3), a.k)
    grupo = np.concatenate([distancias(trozo.astype(float), C).argmin(1) for trozo in np.array_split(img.reshape(-1, 3), 64)])
    cuantos = np.bincount(grupo, minlength=a.k) / len(grupo)
    distintos = len(np.unique(img.reshape(-1, 3), axis=0))
    if distintos <= a.k:
        print(f"Esta imagen solo tiene {distintos} {'color distinto' if distintos == 1 else 'colores distintos'}: con {a.k} no hay nada que resumir.")
    n = len(errores)
    print(f"Paleta de {a.k} colores, encontrada en {n} {'vuelta' if n == 1 else 'vueltas'}" + (" (paro ahí, aunque algún píxel aún cambiaba de grupo):" if n == 30 else ":"))
    for j in np.argsort(-cuantos):
        r, g, b = C[j].round().astype(int)
        print(f"   #{r:02x}{g:02x}{b:02x}  {cuantos[j]:>5.1%}")
    salida = Path(a.foto).with_name(f"{Path(a.foto).stem}-{a.k}-colores.png") if a.foto else Path(f"atardecer-{a.k}-colores.png")
    escribir_png(salida, C.round().astype(np.uint8)[grupo].reshape(img.shape))
    print(f"\nLa foto con solo esos colores: {salida}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
