"""CNN, RNN y autoencoder: tres formas de meter en la red lo que ya sabemos del problema."""

import sys

import numpy as np

from minia import MLP, Adam, Lineal, Modulo, Tensor, concatenar, entropia_cruzada

LADO = 16


# --- CNN: el mismo detector recorre toda la imagen ------------------------------
def formas(n, rng, zona="todo"):
    """Imágenes de 16x16 con una cruz (0) o un cuadrado (1) de 5x5."""
    cruz = np.zeros((5, 5))
    cruz[2, :] = cruz[:, 2] = 1
    cuadrado = np.ones((5, 5))
    cuadrado[1:4, 1:4] = 0
    x, y = rng.normal(0, 0.15, (n, LADO, LADO)), rng.integers(0, 2, n)
    for i in range(n):
        if zona == "izquierda":
            f, c = rng.integers(0, LADO - 4), rng.integers(3, 6)
        elif zona == "derecha":
            f, c = rng.integers(0, LADO - 4), rng.integers(8, 11)
        else:
            f, c = rng.integers(0, LADO - 4, 2)
        x[i, f:f + 5, c:c + 5] += (cruz, cuadrado)[y[i]]
    return x.astype(np.float32), y


def ventanas(x: np.ndarray, k: int) -> np.ndarray:
    """(n, H, W) -> (n, posiciones, k·k): cada recorte de k x k de la imagen."""
    v = np.lib.stride_tricks.sliding_window_view(x, (k, k), axis=(1, 2))
    return v.reshape(len(x), -1, k * k)


class CNN(Modulo):
    """Convolución + máximo global. Convolucionar es multiplicar cada ventana por W."""

    def __init__(self, filtros, rng, k=5):
        self.k = k
        self.filtro = Lineal(k * k, filtros, rng)
        self.salida = Lineal(filtros, 2, rng)

    def __call__(self, x: np.ndarray) -> Tensor:
        mapas = self.filtro(Tensor(ventanas(x, self.k))).relu()  # (n, posiciones, filtros)
        n, _, f = mapas.forma
        donde = mapas.datos.argmax(axis=1)  # el máximo: "¿aparece en algún sitio?"
        maximo = mapas[np.arange(n)[:, None], donde, np.arange(f)[None, :]]
        return self.salida(maximo)


class Densa(Modulo):
    def __init__(self, rng):
        self.red = MLP([LADO * LADO, 32, 2], rng, "relu")

    def __call__(self, x):
        return self.red(Tensor(x.reshape(len(x), -1)))


# --- RNN: una memoria que se actualiza paso a paso ------------------------------
class RNN(Modulo):
    """Con `puerta=True` es una GRU simplificada: decide cuánto olvidar en cada paso."""

    def __init__(self, d, rng, puerta):
        self.d, self.puerta = d, puerta
        self.entrada = Lineal(3, d, rng)
        self.memoria = Lineal(d, d, rng, sesgo=False)
        if puerta:
            self.g = Lineal(3 + d, d, rng)
            self.g.b.datos -= 2.0  # por defecto, conservar la memoria
        self.salida = Lineal(d, 2, rng)

    def __call__(self, x: np.ndarray) -> Tensor:
        h = Tensor(np.zeros((len(x), self.d)))
        for t in range(x.shape[1]):
            xt = Tensor(x[:, t])
            candidato = (self.entrada(xt) + self.memoria(h)).tanh()
            if self.puerta:
                z = self.g(concatenar([xt, h])).sigmoide()
                h = h * (1 - z) + candidato * z
            else:
                h = candidato
        return self.salida(h)


def recordar(n, largo, rng):
    """El primer símbolo (0/1) es la respuesta; el resto es ruido que hay que ignorar."""
    y = rng.integers(0, 2, n)
    x = np.zeros((n, largo, 3), dtype=np.float32)
    x[np.arange(n), 0, y] = 1
    x[:, 1:, 2] = rng.normal(0, 1, (n, largo - 1))
    return x, y


# --- entrenamiento común ----------------------------------------------------------
def entrenar(modelo, lotes, pasos, lr):
    opt = Adam(modelo.parametros(), lr=lr)
    for _ in range(pasos):
        x, y = lotes()
        entropia_cruzada(modelo(x), y).backward()
        opt.paso()
    return modelo


def acierto(modelo, x, y):
    return float((modelo(x).datos.argmax(1) == y).mean())


def autoencoder(rng, cuello=2, pasos=1500):
    """Comprime 16x16 = 256 números en `cuello` y los reconstruye."""
    def cuadros(n):
        f, c = rng.integers(0, LADO - 3, (2, n))
        x = np.zeros((n, LADO, LADO), dtype=np.float32)
        for i in range(n):
            x[i, f[i]:f[i] + 4, c[i]:c[i] + 4] = 1
        return x.reshape(n, -1)

    codificador = MLP([LADO * LADO, 64, cuello], rng)
    decodificador = MLP([cuello, 64, LADO * LADO], rng)
    opt = Adam(codificador.parametros() + decodificador.parametros(), lr=3e-3)
    for _ in range(pasos):
        x = Tensor(cuadros(64))
        ((decodificador(codificador(x)) - x) ** 2).mean().backward()
        opt.paso()
    x = cuadros(200)
    error = float(((decodificador(codificador(Tensor(x))).datos - x) ** 2).mean())
    return error, float(((x.mean(0) - x) ** 2).mean())


def main():
    rng = np.random.default_rng(0)
    print("1) CNN frente a red densa. Se entrena con figuras a la izquierda...")
    der = formas(500, rng, "derecha")
    izq = formas(500, rng, "izquierda")
    for nombre, m in (("densa", Densa(rng)), ("CNN", CNN(8, rng))):
        entrenar(m, lambda: formas(64, rng, "izquierda"), 300, 5e-3)
        print(f"   {nombre:<6} {m.n_parametros():5d} parámetros   "
              f"izquierda {acierto(m, *izq):.0%}   derecha (nunca vista) {acierto(m, *der):.0%}")

    print("\n2) RNN: recordar el primer símbolo tras 40 pasos de ruido")
    for nombre, puerta in (("simple", False), ("con puerta", True)):
        m = entrenar(RNN(16, rng, puerta), lambda: recordar(32, 40, rng), 250, 5e-3)
        print(f"   {nombre:<11} acierto {acierto(m, *recordar(400, 40, rng)):.0%}")

    print("\n3) Autoencoder: 256 píxeles -> 2 números -> 256 píxeles")
    error, base = autoencoder(rng)
    print(f"   error {error:.4f}  (predecir siempre la imagen media: {base:.4f})")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
