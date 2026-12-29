"""Las piezas que distinguen a un LLM actual del transformer de 2017."""

import sys

import numpy as np

from minia import MLP, Adam, Lineal, Modulo, Tensor


# --- RoPE: la posición como un giro ------------------------------------------------
def rope(x: np.ndarray, pos: np.ndarray, base=10_000.0) -> np.ndarray:
    """Gira cada pareja de dimensiones un ángulo proporcional a la posición."""
    d = x.shape[-1]
    angulo = pos[..., None] * base ** (-np.arange(0, d, 2) / d)
    c, s = np.cos(angulo), np.sin(angulo)
    a, b = x[..., 0::2], x[..., 1::2]
    y = np.empty_like(x)
    y[..., 0::2], y[..., 1::2] = a * c - b * s, a * s + b * c
    return y


# --- GQA: menos claves y valores que guardar ----------------------------------------
def memoria_kv(capas, cabezas_kv, dim_cabeza, tokens, bytes_por_numero=2) -> float:
    """GB que ocupa la caché de claves y valores de una conversación."""
    return 2 * capas * cabezas_kv * dim_cabeza * tokens * bytes_por_numero / 1e9


# --- MoE: muchos expertos, pocos activos --------------------------------------------
class MoE(Modulo):
    """Un enrutador elige un experto por ejemplo; solo ese hace cálculos en inferencia."""

    def __init__(self, d, oculta, expertos, rng):
        self.enrutador = Lineal(d, expertos, rng)
        self.expertos = [MLP([d, oculta, 1], rng) for _ in range(expertos)]

    def perdida(self, x: Tensor, y: np.ndarray) -> Tensor:
        """Cada experto responde de *su* error (Jacobs et al., 1991), así se especializan.

        El segundo término castiga que el enrutador mande todo al mismo experto.
        """
        p = self.enrutador(x).softmax()
        error = 0
        for i, e in enumerate(self.expertos):
            error = p[:, [i]] * (e(x) - y) ** 2 + error
        reparto = (p.mean(0) * len(self.expertos) - 1) ** 2
        return error.mean() + reparto.mean() * 0.05

    def inferir(self, x: np.ndarray):
        quien = self.enrutador(Tensor(x)).datos.argmax(1)
        y = np.zeros((len(x), 1), dtype=np.float32)
        for i, e in enumerate(self.expertos):
            if (quien == i).any():
                y[quien == i] = e(Tensor(x[quien == i])).datos
        return y, quien


def funcion_a_trozos(x):
    """Cuatro comportamientos distintos según la zona."""
    return np.select([x < -1, x < 0, x < 1], [np.sin(6 * x), -2 * x - 1, x**2], 1 - np.cos(5 * x))


def entrenar(modelo, pasos, rng):
    opt = Adam(modelo.parametros(), lr=1e-2)
    for _ in range(pasos):
        x = rng.uniform(-2, 2, (128, 1)).astype(np.float32)
        y = funcion_a_trozos(x)
        if isinstance(modelo, MoE):
            modelo.perdida(Tensor(x), y).backward()
        else:
            ((modelo(Tensor(x)) - y) ** 2).mean().backward()
        opt.paso()
    return modelo


# --- SSM: una recurrencia lineal ------------------------------------------------------
def ssm_recurrente(x, a, b, c):
    """h[t] = a·h[t-1] + b·x[t];  y[t] = c·h[t]. Memoria constante al generar."""
    h, y = np.zeros_like(a), []
    for xt in x:
        h = a * h + b * xt
        y.append(c @ h)
    return np.array(y)


def ssm_convolucion(x, a, b, c):
    """La misma función como convolución: se calcula de golpe (con FFT) al entrenar."""
    T = len(x)
    nucleo = (c * b * a ** np.arange(T)[:, None]).sum(1)  # c·aᵗ·b
    n = 2 * T
    return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(nucleo, n), n)[:T]


def main():
    rng = np.random.default_rng(0)
    print("1) RoPE: la afinidad depende solo de la distancia, no de la posición absoluta")
    q, k = rng.normal(size=16), rng.normal(size=16)
    for i, j in ((3, 7), (103, 107), (3, 57)):
        v = rope(q[None], np.array([i])) @ rope(k[None], np.array([j])).T
        print(f"   posiciones {i:3d} y {j:3d} (distancia {j - i:2d}): {v.item():+.3f}")

    print("\n2) Caché KV para 100.000 tokens (32 capas, 32 cabezas de 128)")
    for nombre, n in (("MHA: 32 cabezas KV", 32), ("GQA: 8", 8), ("MQA: 1", 1)):
        print(f"   {nombre:<20} {memoria_kv(32, n, 128, 100_000):6.1f} GB")

    print("\n3) MoE: cuatro expertos pequeños frente a una red densa")
    x = np.linspace(-2, 2, 800, dtype=np.float32)[:, None]
    densa = entrenar(MLP([1, 12, 1], rng), 1500, rng)
    moe = entrenar(MoE(1, 12, 4, rng), 1500, rng)
    y_moe, quien = moe.inferir(x)
    real = funcion_a_trozos(x)
    print(f"   densa  {densa.n_parametros():3d} parámetros, 37 activos    "
          f"error {np.mean((densa(Tensor(x)).datos - real) ** 2):.4f}")
    print(f"   MoE    {moe.n_parametros():3d} parámetros, 45 activos   error {np.mean((y_moe - real) ** 2):.4f}")
    print("   experto elegido a lo largo del eje x: " + "".join(str(q) for q in quien[::16]))

    print("\n4) SSM: la recurrencia y la convolución dan el mismo resultado")
    a, b, c = rng.uniform(0.5, 0.99, 8), rng.normal(size=8), rng.normal(size=8)
    s = rng.normal(size=2000)
    dif = np.abs(ssm_recurrente(s, a, b, c) - ssm_convolucion(s, a, b, c)).max()
    print(f"   diferencia máxima en 2.000 pasos: {dif:.1e}")
    print("   estado que hay que guardar: 8 números, sea cual sea la longitud")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
