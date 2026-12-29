"""Cómo entra una imagen en un modelo de lenguaje: parches, proyector y una sola secuencia."""

import sys

import numpy as np
from clip import COLORES, FORMAS, dibujar

from minia import MLP, Adam, Lineal, Modulo, Tensor, concatenar, entropia_cruzada

LADO, P = 10, 5  # imagen de 10x10 en parches de 5x5: cuatro "palabras visuales"
PREGUNTAS = ["¿color?", "¿forma?"]
RESPUESTAS = list(COLORES) + FORMAS


def a_parches(img: np.ndarray, p=P) -> np.ndarray:
    """(n, H, W, 3) -> (n, parches, p·p·3). Exactamente lo que hace un ViT."""
    n, h, w, c = img.shape
    x = img.reshape(n, h // p, p, w // p, p, c).transpose(0, 1, 3, 2, 4, 5)
    return x.reshape(n, -1, p * p * c)


class MiniVLM(Modulo):
    """[parche][parche][parche][parche][pregunta] -> atención -> respuesta."""

    def __init__(self, rng, d=32):
        self.d = d
        self.ver = MLP([P * P * 3, 64, d], rng, "relu")  # codificador visual + proyector
        self.pos = Tensor(rng.normal(0, 0.1, (4, d)), entrenable=True)
        self.pregunta = Tensor(rng.normal(0, 0.3, (2, d)), entrenable=True)
        self.q, self.k, self.v = (Lineal(d, d, rng) for _ in range(3))
        self.salida = MLP([2 * d, 64, len(RESPUESTAS)], rng, "relu")

    def __call__(self, img, pregunta, formas=False):
        visuales = self.ver(Tensor(a_parches(img))) + self.pos  # (B, 4, d)
        B = len(img)
        texto = self.pregunta[pregunta].reshape(B, 1, self.d)
        secuencia = concatenar([visuales, texto], eje=1)  # (B, 5, d): ya son todo tokens
        q = self.q(texto)
        pesos = (q @ self.k(secuencia).transponer(0, 2, 1) * self.d**-0.5).softmax()
        leido = (pesos @ self.v(secuencia)).reshape(B, self.d)
        if formas:
            print(f"   imagen {img.shape} -> parches {a_parches(img).shape} -> tokens visuales "
                  f"{visuales.forma} -> secuencia con la pregunta {secuencia.forma}")
        return self.salida(concatenar([leido, self.pregunta[pregunta]]))


def lote(n, rng):
    c, f, q = rng.integers(0, 4, n), rng.integers(0, 4, n), rng.integers(0, 2, n)
    img = np.stack([dibujar(list(COLORES)[a], FORMAS[b], rng) for a, b in zip(c, f)])
    return img, q, np.where(q == 0, c, 4 + f)


def main():
    rng = np.random.default_rng(0)
    modelo = MiniVLM(rng)
    print("1) El recorrido de una imagen")
    img, q, y = lote(2, rng)
    modelo(img, q, formas=True)

    print("\n2) Entrenar con preguntas sobre imágenes")
    opt = Adam(modelo.parametros(), lr=3e-3)
    for _ in range(700):
        img, q, y = lote(48, rng)
        entropia_cruzada(modelo(img, q), y).backward()
        opt.paso()
    img, q, y = lote(400, rng)
    p = modelo(img, q).datos.argmax(1)
    for i, nombre in enumerate(PREGUNTAS):
        print(f"   {nombre:<9} acierto {(p == y)[q == i].mean():.0%}")
    print("   misma imagen, dos preguntas:",
          [RESPUESTAS[modelo(img[:1], np.array([i])).datos.argmax()] for i in (0, 1)],
          f"(era {RESPUESTAS[y[0]]})")

    print("\n3) Por qué las imágenes grandes cuestan: tokens con parches de 14x14")
    for lado in (224, 448, 1344):
        print(f"   {lado}x{lado}: {(lado // 14) ** 2:5d} tokens")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
