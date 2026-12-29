"""CLIP en miniatura: imágenes y frases en el mismo espacio, aprendido solo con parejas."""

import sys

import numpy as np

from minia import MLP, Adam, Modulo, Tensor, entropia_cruzada

FORMAS = ["círculo", "cuadrado", "triángulo", "cruz"]
COLORES = {"rojo": (1, 0.1, 0.1), "verde": (0.1, 0.8, 0.2), "azul": (0.15, 0.25, 1),
           "amarillo": (1, 0.9, 0.1)}
RETENIDAS = [("rojo", "cruz"), ("azul", "círculo"), ("verde", "triángulo")]  # nunca se entrenan
LADO = 10


def dibujar(color, forma, rng):
    f, c = np.mgrid[:LADO, :LADO]
    cf, cc = rng.uniform(4, 5, 2)
    r = rng.uniform(3, 4)
    df, dc = f - cf, c - cc
    dentro = {
        "círculo": df**2 + dc**2 < r**2,
        "cuadrado": np.maximum(abs(df), abs(dc)) < r * 0.85,
        "triángulo": (df < r * 0.8) & (abs(dc) < (df + r) * 0.6),
        "cruz": (np.minimum(abs(df), abs(dc)) < 1.1) & (np.maximum(abs(df), abs(dc)) < r),
    }[forma]
    img = np.where(dentro[..., None], np.array(COLORES[color]), 0.0)
    return img + rng.normal(0, 0.08, img.shape)


PLANTILLAS = ["un {f} {c}", "dibujo de un {f} de color {c}", "{f} {c}", "se ve un {f} {c}"]
VOCAB = {p: i for i, p in enumerate(sorted(
    {w for t in PLANTILLAS for f in FORMAS for c in COLORES for w in t.format(f=f, c=c).split()}))}


def lote(n, rng, combinaciones):
    combos = [combinaciones[i] for i in rng.integers(0, len(combinaciones), n)]
    imagenes = np.stack([dibujar(c, f, rng) for c, f in combos]).reshape(n, -1)
    frases = [PLANTILLAS[rng.integers(4)].format(f=f, c=c) for c, f in combos]
    return imagenes, frases, combos


def bolsa(frases):
    x = np.zeros((len(frases), len(VOCAB)))
    for i, f in enumerate(frases):
        for p in f.split():
            x[i, VOCAB[p]] = 1
    return x


class CLIP(Modulo):
    def __init__(self, rng, d=16):
        self.ojo = MLP([LADO * LADO * 3, 64, d], rng, "relu")
        self.texto = MLP([len(VOCAB), 32, d], rng, "relu")
        self.log_escala = Tensor(np.array(1.5), entrenable=True)

    @staticmethod
    def _unidad(x):
        return x * ((x * x).sum(-1, keepdims=True) + 1e-6) ** -0.5

    def imagen(self, x):
        return self._unidad(self.ojo(Tensor(x)))

    def frase(self, frases):
        return self._unidad(self.texto(Tensor(bolsa(frases))))

    def perdida(self, imagenes, frases):
        """En una tabla N×N, la diagonal (parejas reales) debe ganar por filas y por columnas."""
        s = self.imagen(imagenes) @ self.frase(frases).transponer(1, 0) * self.log_escala.exp()
        y = np.arange(len(frases))
        return (entropia_cruzada(s, y) + entropia_cruzada(s.transponer(1, 0), y)) * 0.5


def entrenar(rng, pasos=600):
    todas = [(c, f) for c in COLORES for f in FORMAS if (c, f) not in RETENIDAS]
    modelo = CLIP(rng)
    opt = Adam(modelo.parametros(), lr=3e-3)
    for _ in range(pasos):
        x, frases, _ = lote(32, rng, todas)
        modelo.perdida(x, frases).backward()
        opt.paso()
    return modelo, todas


def zero_shot(modelo, imagenes, etiquetas: list[str]) -> list[str]:
    """Clasificar con frases: gana la descripción más cercana a la imagen."""
    s = modelo.imagen(imagenes).datos @ modelo.frase(etiquetas).datos.T
    return [etiquetas[i] for i in s.argmax(1)]


def acierto(modelo, combos, rng, n=300):
    etiquetas = [f"un {f} {c}" for c in COLORES for f in FORMAS]
    x, _, reales = lote(n, rng, combos)
    predicho = zero_shot(modelo, x, etiquetas)
    return float(np.mean([p == f"un {f} {c}" for p, (c, f) in zip(predicho, reales)]))


def main():
    rng = np.random.default_rng(0)
    modelo, vistas = entrenar(rng)
    print("Elegir entre 16 descripciones (al azar: 6 %)")
    print(f"   combinaciones vistas     {acierto(modelo, vistas, rng):.0%}")
    print(f"   combinaciones NO vistas  {acierto(modelo, RETENIDAS, rng):.0%}   {RETENIDAS}")

    print("\nMismo modelo, otra pregunta: clasificar solo por color o por forma")
    x, _, reales = lote(300, rng, vistas + RETENIDAS)
    for nombre, opciones, pos in (("color", list(COLORES), 0), ("forma", FORMAS, 1)):
        p = zero_shot(modelo, x, opciones)
        print(f"   {nombre}: {np.mean([a == r[pos] for a, r in zip(p, reales)]):.0%}")

    print("\nBuscar imágenes con texto: «triángulo amarillo»")
    s = (modelo.imagen(x).datos @ modelo.frase(["triángulo amarillo"]).datos.T)[:, 0]
    print("   las 5 primeras:", [" ".join(reales[i][::-1]) for i in np.argsort(-s)[:5]])

    print("\n¿Y si se entrena otra vez con otra semilla? Combinaciones no vistas:")
    notas = []
    for semilla in range(6):
        rng = np.random.default_rng(semilla)
        notas.append(acierto(entrenar(rng)[0], RETENIDAS, rng))
    print("  ", "  ".join(f"{n:.0%}" for n in notas), f"  media {np.mean(notas):.0%}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
