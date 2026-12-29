"""Un GPT completo, entrenado sobre el Quijote con el motor del módulo 02.

    python modulos/07-transformer/transformer.py              # demo, un par de minutos
    python modulos/07-transformer/transformer.py --pasos 5000 --d 96 --capas 3 --contexto 96  # el que usa la web (16 min)
"""

from __future__ import annotations

import argparse
import sys
import time
from pathlib import Path

import numpy as np

from minia import Adam, Lineal, Modulo, Tensor, entropia_cruzada

RAIZ = Path(__file__).resolve().parents[2]


class Vocabulario:
    """Tokenizador de caracteres: el más simple posible (el módulo 04 hace uno real)."""

    def __init__(self, texto_o_letras: str):
        self.letras = "".join(sorted(set(texto_o_letras)))
        self.a_id = {c: i for i, c in enumerate(self.letras)}

    def codificar(self, texto: str) -> np.ndarray:
        return np.array([self.a_id[c] for c in texto if c in self.a_id], dtype=np.int64)

    def decodificar(self, ids) -> str:
        return "".join(self.letras[i] for i in ids)


class NormaRMS(Modulo):
    """Reescala cada vector a tamaño ~1 para que la señal no explote al apilar capas."""

    def __init__(self, d: int):
        self.ganancia = Tensor(np.ones(d), entrenable=True)

    def __call__(self, x: Tensor) -> Tensor:
        return x * ((x * x).mean(-1, keepdims=True) + 1e-5) ** -0.5 * self.ganancia


class AutoAtencion(Modulo):
    """Cada posición reúne información de las anteriores."""

    def __init__(self, d: int, cabezas: int, rng):
        self.cabezas = cabezas
        self.qkv = Lineal(d, 3 * d, rng, sesgo=False)
        self.salida = Lineal(d, d, rng, sesgo=False)

    def __call__(self, x: Tensor) -> Tensor:
        B, T, D = x.forma
        h = self.cabezas
        # (B, T, 3D) -> tres tensores (B, h, T, D/h): consultas, claves y valores
        qkv = self.qkv(x).reshape(B, T, 3, h, D // h).transponer(2, 0, 3, 1, 4)
        q, k, v = qkv[0], qkv[1], qkv[2]

        afinidad = q @ k.transponer(0, 1, 3, 2) * (D // h) ** -0.5
        futuro = np.triu(np.full((T, T), -1e9, dtype=np.float32), k=1)
        pesos = (afinidad + futuro).softmax()  # prohibido mirar hacia delante

        mezcla = (pesos @ v).transponer(0, 2, 1, 3).reshape(B, T, D)
        return self.salida(mezcla)


class Bloque(Modulo):
    """Comunicación (atención) y después reflexión individual (MLP), ambas residuales."""

    def __init__(self, d: int, cabezas: int, rng):
        self.norma1, self.norma2 = NormaRMS(d), NormaRMS(d)
        self.atencion = AutoAtencion(d, cabezas, rng)
        self.sube = Lineal(d, 4 * d, rng, sesgo=False)
        self.baja = Lineal(4 * d, d, rng, sesgo=False)

    def __call__(self, x: Tensor) -> Tensor:
        x = x + self.atencion(self.norma1(x))
        return x + self.baja(self.sube(self.norma2(x)).relu())


class GPT(Modulo):
    def __init__(self, n_vocab: int, contexto=64, d=96, cabezas=4, capas=3, semilla=0):
        rng = np.random.default_rng(semilla)
        self.contexto = contexto
        self.config = dict(n_vocab=n_vocab, contexto=contexto, d=d, cabezas=cabezas, capas=capas)
        self.tokens = Tensor(rng.normal(0, 0.05, (n_vocab, d)), entrenable=True)
        self.posiciones = Tensor(rng.normal(0, 0.05, (contexto, d)), entrenable=True)
        self.bloques = [Bloque(d, cabezas, rng) for _ in range(capas)]
        for b in self.bloques:  # las ramas residuales empiezan pequeñas
            b.atencion.salida.W.datos *= 0.3
            b.baja.W.datos *= 0.3
        self.norma = NormaRMS(d)
        self.cabeza = Lineal(d, n_vocab, rng, sesgo=False)
        self.cabeza.W.datos *= 0.1  # al empezar, todas las letras casi igual de probables

    def __call__(self, ids: np.ndarray) -> Tensor:
        """ids (B, T) -> logits (B, T, vocabulario)."""
        x = self.tokens[ids] + self.posiciones[np.arange(ids.shape[1])]
        for bloque in self.bloques:
            x = bloque(x)
        return self.cabeza(self.norma(x))

    def guardar(self, ruta, letras: str):
        pesos = {f"p{i}": p.datos for i, p in enumerate(self.parametros())}
        np.savez(ruta, letras=letras, config=np.array(list(self.config.values())), **pesos)

    @staticmethod
    def cargar(ruta) -> tuple[GPT, Vocabulario]:
        z = np.load(ruta)
        modelo = GPT(*(int(v) for v in z["config"]))
        for i, p in enumerate(modelo.parametros()):
            p.datos = z[f"p{i}"].astype(np.float32)
        return modelo, Vocabulario(str(z["letras"]))


def lote(ids: np.ndarray, contexto: int, tamano: int, rng):
    """Ventanas al azar. El objetivo es la misma ventana desplazada un token."""
    inicio = rng.integers(0, len(ids) - contexto - 1, tamano)[:, None] + np.arange(contexto)
    return ids[inicio], ids[inicio + 1]


def perdida_media(modelo: GPT, ids, rng, lotes=10) -> float:
    return float(
        np.mean([entropia_cruzada(modelo(x), y).datos
                 for x, y in (lote(ids, modelo.contexto, 32, rng) for _ in range(lotes))])
    )


def entrenar(modelo: GPT, ids_entreno, ids_prueba, pasos: int, lr=3e-3, tamano=32, cada=100):
    rng = np.random.default_rng(1)
    opt = Adam(modelo.parametros(), lr=lr, decaimiento=0.01)
    t0 = time.time()
    for paso in range(pasos + 1):
        # calentamiento corto y después descenso en coseno
        avance = paso / max(pasos, 1)
        opt.lr = lr * min(1, (paso + 1) / 50) * (0.05 + 0.95 * (1 + np.cos(np.pi * avance)) / 2)
        x, y = lote(ids_entreno, modelo.contexto, tamano, rng)
        perdida = entropia_cruzada(modelo(x), y)
        perdida.backward()
        opt.paso()
        if paso % cada == 0:
            prueba = perdida_media(modelo, ids_prueba, np.random.default_rng(2))
            print(f"paso {paso:5d}  entreno {float(perdida.datos):.3f}  "
                  f"prueba {prueba:.3f}  ({time.time() - t0:.0f} s)", flush=True)
    return modelo


def generar(modelo: GPT, vocab: Vocabulario, inicio: str, n: int, temperatura=0.8, semilla=0):
    rng = np.random.default_rng(semilla)
    ids = list(vocab.codificar(inicio))
    for _ in range(n):
        ventana = np.array([ids[-modelo.contexto:]])
        logits = modelo(ventana).datos[0, -1] / temperatura
        p = np.exp(logits - logits.max())
        ids.append(int(rng.choice(len(p), p=p / p.sum())))
    return vocab.decodificar(ids)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--pasos", type=int, default=600)
    ap.add_argument("--d", type=int, default=64)
    ap.add_argument("--capas", type=int, default=2)
    ap.add_argument("--contexto", type=int, default=64)
    ap.add_argument("--guardar", help="ruta .npz donde guardar los pesos")
    a = ap.parse_args()

    texto = (RAIZ / "datos" / "quijote.txt").read_text(encoding="utf-8")
    vocab = Vocabulario(texto)
    ids = vocab.codificar(texto)
    corte = int(len(ids) * 0.95)
    modelo = GPT(len(vocab.letras), contexto=a.contexto, d=a.d, capas=a.capas)
    print(f"{len(ids):,} caracteres, vocabulario de {len(vocab.letras)}, "
          f"{modelo.n_parametros():,} parámetros")
    print(f"Pérdida de adivinar al azar: {np.log(len(vocab.letras)):.3f}\n")

    entrenar(modelo, ids[:corte], ids[corte:], a.pasos)
    print("\n--- texto generado ---")
    print(generar(modelo, vocab, "En un lugar de la Mancha", 400))
    if a.guardar:
        modelo.guardar(a.guardar, vocab.letras)


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
