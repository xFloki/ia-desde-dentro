"""Difusión en 2D: aprender a deshacer el ruido hasta que del azar salga una forma."""

import sys

import numpy as np

from minia import MLP, Adam, Tensor

PASOS = 50


def lunas(n, rng):
    """Dos medias lunas entrelazadas: la 'imagen' que queremos aprender a generar."""
    t = rng.uniform(0, np.pi, n)
    arriba = rng.random(n) < 0.5
    x = np.where(arriba, np.cos(t), 1 - np.cos(t))
    y = np.where(arriba, np.sin(t), 0.5 - np.sin(t))
    p = np.stack([x - 0.5, y - 0.25], 1) + rng.normal(0, 0.05, (n, 2))
    return (p * 1.3).astype(np.float32)


# Calendario: cuánta señal queda (a_barra) después de t pasos de ruido.
BETAS = np.linspace(1e-3, 0.2, PASOS)
ALFAS = 1 - BETAS
A_BARRA = np.cumprod(ALFAS)


def ensuciar(x0, t, ruido):
    """Salta directamente al paso t: x_t = √ā·x0 + √(1-ā)·ruido."""
    a = A_BARRA[t][:, None]
    return (np.sqrt(a) * x0 + np.sqrt(1 - a) * ruido).astype(np.float32)


def con_tiempo(x, t):
    """La red necesita saber cuánto ruido hay. Senos y cosenos del instante t."""
    f = (t / PASOS)[:, None] * np.pi * np.array([0.5, 1, 2, 4])
    return Tensor(np.concatenate([x, np.sin(f), np.cos(f)], 1))


def entrenar(rng, pasos=3000, avisar=0):
    red = MLP([10, 96, 96, 2], rng, "relu")
    opt = Adam(red.parametros(), lr=2e-3)
    recientes = []
    for paso in range(1, pasos + 1):
        opt.lr = 2e-3 * (1 - 0.9 * paso / pasos)
        x0 = lunas(256, rng)
        t = rng.integers(0, PASOS, 256)
        ruido = rng.normal(size=x0.shape).astype(np.float32)
        # toda la pérdida de un modelo de difusión: adivina qué ruido se añadió
        perdida = ((red(con_tiempo(ensuciar(x0, t, ruido), t)) - ruido) ** 2).mean()
        perdida.backward()
        opt.paso()
        recientes.append(float(perdida.datos))
        if avisar and paso % avisar == 0:
            # Cada lote mezcla niveles de ruido fáciles y difíciles: uno suelto no dice nada.
            print(f"   paso {paso}  error al predecir el ruido {np.mean(recientes[-500:]):.3f}")
    return red


def generar(red, n, rng, historia=()):
    """Del ruido puro a la muestra, quitando un poco de ruido en cada paso (DDPM)."""
    x = rng.normal(size=(n, 2)).astype(np.float32)
    fotos = {}
    for t in reversed(range(PASOS)):
        if t + 1 in historia:
            fotos[t + 1] = x.copy()
        e = red(con_tiempo(x, np.full(n, t))).datos
        x = (x - BETAS[t] / np.sqrt(1 - A_BARRA[t]) * e) / np.sqrt(ALFAS[t])
        if t > 0:  # reponer algo de ruido evita colapsar en la media
            x = x + np.sqrt(BETAS[t]) * rng.normal(size=x.shape)
        x = x.astype(np.float32)
    fotos[0] = x
    return x, fotos


def distancia_media(a, b) -> float:
    """Distancia de cada punto generado al dato real más cercano."""
    return float(np.sqrt(((a[:, None] - b[None]) ** 2).sum(-1)).min(1).mean())


def dibujar(p, ancho=44, alto=13):
    h, _, _ = np.histogram2d(-p[:, 1], p[:, 0], bins=(alto, ancho), range=((-2, 2), (-2.4, 2.4)))
    return ["".join(" .:*#"[min(4, int(np.ceil(c / 3)))] for c in f) for f in h]


def main():
    rng = np.random.default_rng(0)
    print("Entrenando")
    red = entrenar(rng, avisar=1000)
    muestra, fotos = generar(red, 1200, rng, historia=(50, 12))
    print("\n" + "".join(f"{f'quedan {k} pasos':<46}" for k in fotos))
    for fila in zip(*(dibujar(f) for f in fotos.values())):
        print("  ".join(fila))
    reales = lunas(3000, rng)
    print(f"\ndistancia al dato real más cercano: ruido {distancia_media(fotos[50], reales):.3f}, "
          f"generado {distancia_media(muestra, reales):.3f}, "
          f"otro dato real {distancia_media(lunas(1200, rng), reales):.3f}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
