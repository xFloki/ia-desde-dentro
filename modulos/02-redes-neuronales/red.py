"""Una red neuronal aprende a separar dos espirales. Una recta jamás podría."""

import sys

import numpy as np

from minia import MLP, Adam, Tensor, entropia_cruzada


def espirales(n=150, semilla=0, ruido=0.08):
    rng = np.random.default_rng(semilla)
    t = np.sqrt(rng.uniform(0.02, 1, n)) * 3 * np.pi
    brazo = np.stack([t * np.cos(t), t * np.sin(t)], 1) / (3 * np.pi)
    x = np.concatenate([brazo, -brazo]) + rng.normal(0, ruido / 3, (2 * n, 2))
    return x.astype(np.float32), np.repeat([0, 1], n)


def comprobar_gradiente(f, x: Tensor, eps=1e-2) -> float:
    """Compara backward() con la definición de derivada: (f(x+e) - f(x-e)) / 2e."""
    x.grad = None
    f(x).backward()
    numerico = np.zeros_like(x.datos)
    for i in np.ndindex(x.forma):
        original = x.datos[i]
        x.datos[i] = original + eps
        arriba = float(f(x).datos)
        x.datos[i] = original - eps
        abajo = float(f(x).datos)
        x.datos[i] = original
        numerico[i] = (arriba - abajo) / (2 * eps)
    return float(np.abs(numerico - x.grad).max())


def entrenar(modelo, x, y, pasos=800, lr=0.02, avisar=0):
    opt = Adam(modelo.parametros(), lr=lr)
    for paso in range(pasos + 1):
        perdida = entropia_cruzada(modelo(Tensor(x)), y)
        perdida.backward()
        opt.paso()
        if avisar and paso % avisar == 0:
            print(f"   paso {paso:4d}  pérdida {float(perdida.datos):.3f}  "
                  f"acierto {acierto(modelo, x, y):.0%}")
    return modelo


def acierto(modelo, x, y) -> float:
    return float((modelo(Tensor(x)).datos.argmax(1) == y).mean())


def dibujar(modelo, lado=30):
    """Frontera de decisión en la terminal."""
    ejes = np.linspace(-1.05, 1.05, lado * 2), np.linspace(1.05, -1.05, lado)
    malla = np.stack(np.meshgrid(*ejes), -1).reshape(-1, 2)
    clase = modelo(Tensor(malla)).datos.argmax(1).reshape(lado, -1)
    print("\n".join("   " + "".join("·#"[c] for c in fila) for fila in clase))


def main():
    rng = np.random.default_rng(0)
    a = Tensor(rng.normal(size=(3, 4)), entrenable=True)
    m = Tensor(rng.normal(size=(4, 2)))
    error = comprobar_gradiente(lambda t: ((t @ m).tanh() ** 2).sum(), a)
    print(f"1) Diferencia máxima entre autograd y derivada numérica: {error:.1e}\n")

    x, y = espirales()
    x_p, y_p = espirales(semilla=9)
    print("2) Modelo lineal (sin capas ocultas)")
    lineal = entrenar(MLP([2, 2], rng), x, y)
    print(f"   acierto en prueba: {acierto(lineal, x_p, y_p):.0%}\n")

    print("3) Red con dos capas ocultas de 32 neuronas")
    red = entrenar(MLP([2, 32, 32, 2], rng), x, y, avisar=200)
    print(f"   acierto en prueba: {acierto(red, x_p, y_p):.0%}\n")
    dibujar(red)


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
