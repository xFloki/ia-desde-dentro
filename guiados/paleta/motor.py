"""Saca la paleta de una foto y píntala con otra. Las funciones que faltan las escribes tú."""

import struct
import sys
import zlib
from pathlib import Path

import numpy as np

PALETAS = {
    "neón": ["#12002f", "#5b0fbf", "#e0218a", "#ff6b35", "#f9f871", "#ffffff"],
    "mar": ["#03112b", "#0b3c5d", "#1d7a8c", "#5fb49c", "#cdeac0", "#fffbe6"],
    "imprenta": ["#16213d", "#b3261e", "#0072db", "#ff8f6b", "#ffcb1f", "#fff6df"],
    "sepia": ["#22150c", "#4f3422", "#80593b", "#ae855c", "#d9bb8f", "#f7ead0"],
}


def atardecer(ancho=96, alto=64):
    """Una foto de ejemplo, dibujada con cuentas: cielo, sol, mar y una barca."""
    y, x = np.mgrid[:alto, :ancho].astype(float)
    t = (y / (alto * 0.62))[..., None]
    ola = (0.5 + 0.5 * np.sin(x * 0.7 + y * 1.9))[..., None]
    foto = np.where(t < 1, np.array([255, 140, 60]) * t + np.array([70, 40, 110]) * (1 - t), np.array([20, 60, 110]) + ola * np.array([20, 30, 40]))
    foto[(x - ancho * 0.62) ** 2 + (y - alto * 0.5) ** 2 < (alto * 0.14) ** 2] = (255, 215, 90)
    foto[(alto * 0.66 < y) & (y < alto * 0.74) & (ancho * 0.2 < x) & (x < ancho * 0.38 - (y - alto * 0.66))] = (40, 25, 20)
    return foto.round()


def colores_al_azar(pixeles, k, semilla=1):
    """Para empezar: k píxeles cualesquiera de la foto."""
    return pixeles[np.random.default_rng(semilla).choice(len(pixeles), k, replace=False)].astype(float)


def error(pixeles, colores, grupo):
    """A qué distancia queda cada píxel de su color, de media."""
    return float(np.sqrt(((pixeles - colores[grupo]) ** 2).sum(axis=1)).mean())


def a_numeros(hexadecimales):
    return np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in hexadecimales], float)


def a_hexadecimal(color):
    return "#" + "".join(f"{int(round(c)):02x}" for c in np.clip(color, 0, 255))


def brillo(colores):
    """Lo claro que se ve cada color. El ojo nota más el verde que el azul."""
    return colores @ np.array([0.299, 0.587, 0.114])
