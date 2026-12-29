"""LoRA: enseñar cocina a un modelo que solo ha leído el Quijote, tocando un 5 % de los pesos."""

import sys
from pathlib import Path

import numpy as np

from minia import Adam, Lineal, Modulo, Tensor, entropia_cruzada

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "modulos" / "07-transformer"))
from transformer import GPT, generar, lote, perdida_media  # noqa: E402


class LoRA(Modulo):
    """y = x·W + escala · x·A·B, con W congelada y A, B diminutas."""

    def __init__(self, base: Lineal, rango: int, rng, escala=2.0):
        entrada, salida = base.W.forma
        self.base, self.escala = base, escala
        self.A = Tensor(rng.normal(0, 1 / np.sqrt(entrada), (entrada, rango)), entrenable=True)
        self.B = Tensor(np.zeros((rango, salida)), entrenable=True)  # al empezar no cambia nada

    def __call__(self, x):
        return self.base(x) + x @ self.A @ self.B * self.escala

    def fusionar(self) -> Lineal:
        """Suma A·B a W: en producción no cuesta nada extra."""
        self.base.W.datos = self.base.W.datos + self.escala * (self.A.datos @ self.B.datos)
        return self.base


CAPAS = (("atencion", "qkv"), ("atencion", "salida"), (None, "sube"), (None, "baja"))


def poner_lora(modelo: GPT, rango: int, rng) -> list[Tensor]:
    for p in modelo.parametros():
        p.entrenable = False
    for bloque in modelo.bloques:
        for sub, nombre in CAPAS:
            donde = getattr(bloque, sub) if sub else bloque
            setattr(donde, nombre, LoRA(getattr(donde, nombre), rango, rng))
    return modelo.parametros()  # solo A y B siguen siendo entrenables


def quitar_lora(modelo: GPT):
    for bloque in modelo.bloques:
        for sub, nombre in CAPAS:
            donde = getattr(bloque, sub) if sub else bloque
            setattr(donde, nombre, getattr(donde, nombre).fusionar())


def ajustar(modelo, parametros, ids, pasos, lr, rng):
    opt = Adam(parametros, lr=lr)
    for _ in range(pasos):
        x, y = lote(ids, modelo.contexto, 16, rng)
        entropia_cruzada(modelo(x), y).backward()
        opt.paso()


def main(pasos=150):
    recetas = (RAIZ / "datos" / "recetas.txt").read_text(encoding="utf-8")
    quijote = (RAIZ / "datos" / "quijote.txt").read_text(encoding="utf-8")[-30_000:]

    def medir(modelo, vocab, prueba):
        r = np.random.default_rng(5)
        return (perdida_media(modelo, vocab.codificar(prueba), r, 5),
                perdida_media(modelo, vocab.codificar(quijote), r, 5))

    lineas = recetas.strip().split("\n")
    entreno, prueba = "\n".join(lineas[:9]), "\n".join(lineas[9:])
    print("                 parámetros   pérdida recetas   pérdida Quijote")
    for modo in ("original", "completo", "LoRA r=4"):
        rng = np.random.default_rng(0)
        modelo, vocab = GPT.cargar(RAIZ / "datos" / "gpt-quijote.npz")
        total = modelo.n_parametros()
        n = 0
        if modo != "original":
            ps = poner_lora(modelo, 4, rng) if "LoRA" in modo else modelo.parametros()
            n = sum(p.datos.size for p in ps)
            ajustar(modelo, ps, vocab.codificar(entreno), pasos, 3e-3 if "LoRA" in modo else 1e-3, rng)
            if "LoRA" in modo:
                quitar_lora(modelo)
        r, q = medir(modelo, vocab, prueba)
        print(f"{modo:<14} {n:7d} ({n / total:4.0%})   {r:15.3f}   {q:15.3f}")
        muestra = generar(modelo, vocab, "Corta ", 110, temperatura=0.6)
        print("     " + muestra.replace("\n", " / "))


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
