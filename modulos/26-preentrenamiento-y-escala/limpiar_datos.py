"""Antes de entrenar hay que limpiar: filtros de calidad y duplicados aproximados con MinHash."""

import re
import sys
import zlib
from itertools import combinations
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
PRIMO = (1 << 31) - 1


def fragmentos(texto: str, n=5) -> set[int]:
    """Todas las secuencias de n palabras, convertidas en números."""
    p = re.findall(r"\w+", texto.lower())
    return {zlib.crc32(" ".join(p[i:i + n]).encode()) for i in range(max(1, len(p) - n + 1))}


def jaccard(a: set, b: set) -> float:
    return len(a & b) / len(a | b)


class MinHash:
    """Resume un documento en k números. La fracción que coincide estima el parecido."""

    def __init__(self, k=128, semilla=0):
        rng = np.random.default_rng(semilla)
        self.a, self.b = rng.integers(1, PRIMO, (2, k, 1))

    def firma(self, texto: str) -> np.ndarray:
        x = np.fromiter(fragmentos(texto), dtype=np.int64) % PRIMO
        return ((self.a * x + self.b) % PRIMO).min(1)


def candidatos(firmas: list[np.ndarray], bandas=32) -> set[tuple[int, int]]:
    """LSH: solo se comparan documentos que coinciden en alguna banda completa."""
    cubos, parejas = {}, set()
    for i, f in enumerate(firmas):
        for j, banda in enumerate(np.split(f, bandas)):
            cubos.setdefault((j, banda.tobytes()), []).append(i)
    for grupo in cubos.values():
        parejas.update(combinations(grupo, 2))
    return parejas


def calidad(texto: str) -> str | None:
    """Reglas simples, del estilo de las que usan los grandes conjuntos abiertos."""
    p = texto.split()
    if len(p) < 20:
        return "demasiado corto"
    if sum(c.isalpha() or c.isspace() for c in texto) / len(texto) < 0.75:
        return "demasiados símbolos"
    if len(set(p)) / len(p) < 0.3:
        return "repetitivo"
    return None


def coleccion(rng, n=300):
    """Párrafos del Quijote, más copias retocadas y basura como la que hay en la web."""
    parrafos = [p for p in (RAIZ / "datos" / "quijote.txt").read_text(encoding="utf-8").split("\n")
                if 60 < len(p.split()) < 200][:n]
    docs = list(parrafos)
    for i in rng.choice(n, 40, replace=False):  # cambia un 3 % de las palabras
        p = parrafos[i].split()
        for j in rng.choice(len(p), max(1, len(p) * 3 // 100), replace=False):
            p[j] = "nuevo"
        docs.append(" ".join(p))
    docs += ["Compra ya", "$$$ 50% >>> !!! *** 100% €€€ ### 24/7 " * 5, "clic aquí " * 60]
    return docs


def main():
    docs = coleccion(np.random.default_rng(0))
    print(f"1) Filtro de calidad sobre {len(docs)} documentos")
    motivos = [calidad(d) for d in docs]
    for d, m in zip(docs, motivos):
        if m:
            print(f"   fuera ({m}): {d[:40]!r}")
    docs = [d for d, m in zip(docs, motivos) if not m]

    mh = MinHash()
    firmas = [mh.firma(d) for d in docs]
    parejas = candidatos(firmas)
    duplicados = [(i, j) for i, j in parejas if (firmas[i] == firmas[j]).mean() > 0.5]
    print(f"\n2) Duplicados aproximados: {len(docs) * (len(docs) - 1) // 2:,} parejas posibles, "
          f"{len(parejas)} comparadas, {len(duplicados)} duplicados (había 40)")
    i, j = duplicados[0]
    print(f"   ejemplo: parecido real {jaccard(fragmentos(docs[i]), fragmentos(docs[j])):.2f}, "
          f"estimado con 128 números {(firmas[i] == firmas[j]).mean():.2f}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
