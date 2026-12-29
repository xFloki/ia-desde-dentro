"""Byte Pair Encoding: el algoritmo con el que casi todos los LLM trocean el texto."""

import sys
from collections import Counter
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]


def fusionar(ids: list[int], par: tuple[int, int], nuevo: int) -> list[int]:
    salida, i = [], 0
    while i < len(ids):
        if i + 1 < len(ids) and (ids[i], ids[i + 1]) == par:
            salida.append(nuevo)
            i += 2
        else:
            salida.append(ids[i])
            i += 1
    return salida


class BPE:
    """Empieza con los 256 bytes y va fusionando la pareja vecina más frecuente."""

    def __init__(self):
        self.fusiones: dict[tuple[int, int], int] = {}
        self.vocabulario = {i: bytes([i]) for i in range(256)}

    def entrenar(self, texto: str, n_fusiones: int):
        # Contamos palabras una vez y fusionamos sobre la lista de palabras únicas.
        palabras = Counter(self._palabras(texto))
        trozos = {p: list(p.encode()) for p in palabras}
        for _ in range(n_fusiones):
            pares = Counter()
            for p, veces in palabras.items():
                ids = trozos[p]
                for par in zip(ids, ids[1:]):
                    pares[par] += veces
            if not pares:
                break
            par = max(pares, key=lambda q: (pares[q], q))
            nuevo = len(self.vocabulario)
            self.fusiones[par] = nuevo
            self.vocabulario[nuevo] = self.vocabulario[par[0]] + self.vocabulario[par[1]]
            trozos = {p: fusionar(ids, par, nuevo) for p, ids in trozos.items()}
        return self

    @staticmethod
    def _palabras(texto: str) -> list[str]:
        """Parte dejando el espacio pegado a la palabra siguiente: ' hidalgo'."""
        salida, actual = [], ""
        for c in texto:
            if c.isspace() or (actual and c.isalnum() != actual[-1].isalnum()
                               and actual != " "):
                salida.append(actual)
                actual = c
            else:
                actual += c
        salida.append(actual)
        return [p for p in salida if p]

    def codificar(self, texto: str) -> list[int]:
        salida = []
        for palabra in self._palabras(texto):
            ids = list(palabra.encode())
            while len(ids) > 1:
                # aplicar siempre la fusión que se aprendió antes
                par = min(zip(ids, ids[1:]), key=lambda q: self.fusiones.get(q, 1 << 30))
                if par not in self.fusiones:
                    break
                ids = fusionar(ids, par, self.fusiones[par])
            salida += ids
        return salida

    def decodificar(self, ids: list[int]) -> str:
        return b"".join(self.vocabulario[i] for i in ids).decode(errors="replace")

    def ver(self, texto: str) -> str:
        return "|".join(
            self.vocabulario[i].decode(errors="replace") for i in self.codificar(texto)
        )


def main():
    texto = (RAIZ / "datos" / "quijote.txt").read_text(encoding="utf-8")[:200_000]
    print("Fusiones   tokens   bytes/token   troceado")
    frase = "En un lugar de la Mancha vivía un hidalgo"
    muestra = texto[:20_000]
    for n in (0, 50, 200, 800):
        bpe = BPE().entrenar(texto, n)
        ids = bpe.codificar(muestra)
        print(f"{n:8d}   {len(ids):6d}   {len(muestra.encode()) / len(ids):11.2f}   {bpe.ver(frase)}")

    print("\nPrimeras fusiones aprendidas:",
          [bpe.vocabulario[256 + i].decode(errors="replace") for i in range(12)])
    print("\nEl mismo contenido no cuesta lo mismo en cada idioma:")
    for t in ("El caballero llegó a la venta", "The knight arrived at the inn",
              "騎士は宿屋に着いた", "def f(x): return x**2"):
        print(f"   {len(bpe.codificar(t)):3d} tokens  {t}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
