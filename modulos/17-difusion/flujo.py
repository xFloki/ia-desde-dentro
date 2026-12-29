"""Flow matching: en vez de quitar ruido a pasitos, aprender una corriente que lleva del
ruido al dato en línea casi recta. Es la formulación de muchos generadores de imágenes."""

import sys

import numpy as np
from difusion import distancia_media, lunas

from minia import MLP, Adam, Tensor


def entrada(x, t, clase=None):
    f = t[:, None] * np.pi * np.array([0.5, 1, 2])
    columnas = [x, np.sin(f), np.cos(f)]
    if clase is not None:
        columnas.append(np.eye(3)[clase])  # 0 y 1: clases; 2: "sin condición"
    return Tensor(np.concatenate(columnas, 1))


def entrenar(rng, pasos=3000, con_clase=False):
    red = MLP([8 + 3 * con_clase, 96, 96, 2], rng, "relu")
    opt = Adam(red.parametros(), lr=2e-3)
    for paso in range(1, pasos + 1):
        opt.lr = 2e-3 * (1 - 0.9 * paso / pasos)
        dato = lunas(256, rng)
        clase = None
        if con_clase:
            clase = (dato[:, 0] > 0).astype(int)
            clase[rng.random(256) < 0.15] = 2  # a veces se oculta: aprende las dos cosas
        ruido = rng.normal(size=dato.shape).astype(np.float32)
        t = rng.random(256)
        x = (1 - t[:, None]) * ruido + t[:, None] * dato  # punto intermedio de la recta
        velocidad = dato - ruido  # hacia dónde habría que moverse
        ((red(entrada(x, t, clase)) - velocidad) ** 2).mean().backward()
        opt.paso()
    return red


def generar(red, n, pasos, rng, clase=None, guia=1.0):
    """Sigue la corriente con el método de Euler, empezando en ruido."""
    x = rng.normal(size=(n, 2))
    for i in range(pasos):
        t = np.full(n, i / pasos)
        if clase is None:
            v = red(entrada(x, t)).datos
        else:  # guía sin clasificador: exagerar la diferencia que aporta la condición
            libre = red(entrada(x, t, np.full(n, 2))).datos
            v = libre + guia * (red(entrada(x, t, np.full(n, clase))).datos - libre)
        x = x + v / pasos
    return x


def main():
    rng = np.random.default_rng(0)
    reales = lunas(3000, rng)
    red = entrenar(rng)
    print("1) Calidad según el número de pasos (distancia al dato real más cercano)")
    for pasos in (1, 2, 4, 16, 64):
        d = distancia_media(generar(red, 800, pasos, np.random.default_rng(1)), reales)
        print(f"   {pasos:3d} pasos: {d:.3f}")
    print(f"   referencia, otro dato real: {distancia_media(lunas(800, rng), reales):.3f}")

    print("\n2) Guía sin clasificador, pidiendo el lado derecho")
    red = entrenar(rng, con_clase=True)
    for guia in (0.0, 1.0, 3.0):
        x = generar(red, 800, 32, np.random.default_rng(1), clase=1, guia=guia)
        print(f"   guía {guia}: {np.mean(x[:, 0] > 0):.0%} cumple la condición, "
              f"variedad {x.std(0).mean():.2f}, distancia al dato {distancia_media(x, reales):.3f}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
