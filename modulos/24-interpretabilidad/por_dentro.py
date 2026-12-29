"""Abrir el GPT del Quijote: qué decide en cada capa y qué pasa al apagar cada cabeza."""

import sys
from pathlib import Path

import numpy as np

from minia import Tensor, entropia_cruzada

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "modulos" / "07-transformer"))
from transformer import GPT, lote  # noqa: E402


def lente(modelo: GPT, ids: np.ndarray) -> list[np.ndarray]:
    """Lente de logits: leer el estado intermedio como si ya fuera la salida."""
    x = modelo.tokens[ids] + modelo.posiciones[np.arange(ids.shape[1])]
    capas = [modelo.cabeza(modelo.norma(x)).softmax().datos]
    for bloque in modelo.bloques:
        x = bloque(x)
        capas.append(modelo.cabeza(modelo.norma(x)).softmax().datos)
    return capas


class Apagada:
    """Anula una cabeza poniendo a cero su parte de la matriz de salida."""

    def __init__(self, modelo, capa, cabeza):
        at = modelo.bloques[capa].atencion
        ancho = at.salida.W.forma[0] // at.cabezas
        self.W, self.trozo = at.salida.W, slice(cabeza * ancho, (cabeza + 1) * ancho)

    def __enter__(self):
        self.copia = self.W.datos.copy()
        self.W.datos[self.trozo] = 0

    def __exit__(self, *_):
        self.W.datos = self.copia


def mapas(modelo: GPT, ids: np.ndarray) -> np.ndarray:
    """Pesos de atención (capa, cabeza, T, T) para una secuencia."""
    T = len(ids)
    x = modelo.tokens[ids[None]] + modelo.posiciones[np.arange(T)]
    salida = []
    for b in modelo.bloques:
        at = b.atencion
        qkv = at.qkv(b.norma1(x)).datos[0].reshape(T, 3, at.cabezas, -1).transpose(1, 2, 0, 3)
        a = qkv[0] @ qkv[1].transpose(0, 2, 1) / np.sqrt(qkv.shape[-1])
        a = np.where(np.tri(T, dtype=bool), a, -1e9)
        salida.append(Tensor(a).softmax().datos)
        x = b(x)
    return np.array(salida)


def main():
    modelo, vocab = GPT.cargar(RAIZ / "datos" / "gpt-quijote.npz")
    texto = (RAIZ / "datos" / "quijote.txt").read_text(encoding="utf-8")
    ids = vocab.codificar(texto[-30_000:])

    frase = "el caballero de la Triste Figura"
    print("1) Lente de logits: ¿cuándo aparece la letra correcta?\n")
    x = vocab.codificar(frase)
    capas = lente(modelo, x[None, :-1])
    print("   siguiente letra   " + " ".join(frase[1:].replace(" ", "_")))
    for n, p in enumerate(capas):
        fila = [vocab.letras[i].replace(" ", "_") if i == ok else "·"
                for i, ok in zip(p[0].argmax(1), x[1:])]
        print(f"   {'solo embeddings' if n == 0 else f'tras el bloque {n}':<17} " + " ".join(fila))

    print("\n   acierto en texto no visto: ", end="")
    X, Y = lote(ids, modelo.contexto, 40, np.random.default_rng(0))
    print("  ".join(f"{(p.argmax(-1) == Y).mean():.0%}" for p in lente(modelo, X)))

    print("\n2) Ablación: cuánto empeora la pérdida al apagar cada cabeza")
    base = float(entropia_cruzada(modelo(X), Y).datos)
    M = np.mean([mapas(modelo, fila) for fila in X[:10]], axis=0)
    print(f"   pérdida normal {base:.3f}\n   {'':<18}{'empeora':>9}{'mira a la letra anterior':>27}{'distancia media':>18}")
    T = modelo.contexto
    lejos = np.arange(T)[:, None] - np.arange(T)[None]
    for c in range(len(modelo.bloques)):
        for h in range(modelo.bloques[c].atencion.cabezas):
            with Apagada(modelo, c, h):
                peor = float(entropia_cruzada(modelo(X), Y).datos) - base
            anterior = np.diagonal(M[c, h], -1).mean()
            distancia = (M[c, h] * lejos).sum(1)[T // 2:].mean()
            print(f"   bloque {c + 1}, cabeza {h + 1}{peor:>+9.3f}{anterior:>27.0%}{distancia:>18.1f}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
