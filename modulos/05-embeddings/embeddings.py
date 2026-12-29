"""Embeddings desde cero: 'conocerás una palabra por sus compañías' (J. R. Firth).

Cuenta qué palabras aparecen juntas en el Quijote, lo convierte en PPMI y lo comprime
con SVD. Es, en esencia, la misma información que explota word2vec.
"""

import re
import sys
from collections import Counter
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]


class Embeddings:
    def __init__(self, texto: str, dimension=60, n_vocab=1500, ventana=4):
        palabras = re.findall(r"[a-záéíóúüñ]+", texto.lower())
        self.palabras = [p for p, _ in Counter(palabras).most_common(n_vocab)]
        self.indice = {p: i for i, p in enumerate(self.palabras)}
        ids = np.array([self.indice.get(p, -1) for p in palabras])

        # 1. coocurrencias, más peso cuanto más cerca
        C = np.zeros((n_vocab, n_vocab), dtype=np.float64)
        for salto in range(1, ventana + 1):
            a, b = ids[:-salto], ids[salto:]
            ok = (a >= 0) & (b >= 0)
            np.add.at(C, (a[ok], b[ok]), 1 / salto)
        C += C.T

        # 2. PPMI: ¿aparecen juntas más de lo que tocaría por azar?
        total, fila = C.sum(), C.sum(1, keepdims=True)
        contexto = fila.T**0.75 / (fila**0.75).sum() * total  # suaviza palabras raras
        with np.errstate(divide="ignore"):
            pmi = np.log(C * total / (fila * contexto))
        ppmi = np.maximum(pmi, 0)

        # 3. SVD: de 1500 columnas a `dimension`, conservando lo esencial
        U, S, _ = np.linalg.svd(ppmi, full_matrices=False)
        E = U[:, :dimension] * np.sqrt(S[:dimension])
        self.E = E / (np.linalg.norm(E, axis=1, keepdims=True) + 1e-9)

    def __getitem__(self, palabra):
        return self.E[self.indice[palabra]]

    def similitud(self, a, b) -> float:
        """Coseno del ángulo entre dos palabras (los vectores ya miden 1)."""
        return float(self[a] @ self[b])

    def vecinos(self, palabra, k=6):
        s = self.E @ self[palabra]
        return [(self.palabras[i], float(s[i])) for i in np.argsort(-s)[1:k + 1]]


def main():
    texto = (RAIZ / "datos" / "quijote.txt").read_text(encoding="utf-8")
    emb = Embeddings(texto)
    print(f"{len(emb.palabras)} palabras, {emb.E.shape[1]} dimensiones, solo 600 KB de texto\n")
    print("Vecinos más cercanos")
    for p in ("rocinante", "ojos", "dos", "lanza", "padre", "castillo"):
        print(f"   {p:<10}", ", ".join(f"{q} {s:.2f}" for q, s in emb.vecinos(p)))
    print("\nParejas")
    for a, b in (("lanza", "espada"), ("padre", "madre"), ("lanza", "madre")):
        print(f"   {a} / {b}: {emb.similitud(a, b):.2f}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
