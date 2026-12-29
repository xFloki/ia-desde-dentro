"""Aprender cómo funciona el mundo e imaginar antes de actuar."""

import sys

import numpy as np

from minia import MLP, Adam, Tensor

PASOS, FUERZA = 120, 2.0


# --- el mundo de verdad: levantar un péndulo con un motor flojo ---------------------------------------
def mover(s, a):
    """s = (coseno, seno, velocidad). El motor no puede subirlo de una vez: hay que balancearlo."""
    angulo, v = np.arctan2(s[..., 1], s[..., 0]), s[..., 2]
    v = np.clip(v + 0.05 * (15 * np.sin(angulo) + 3 * np.clip(a, -FUERZA, FUERZA)), -8, 8)
    angulo = angulo + 0.05 * v
    return np.stack([np.cos(angulo), np.sin(angulo), v], -1)


def premio(s, a):
    """1 arriba y quieto, 0 abajo."""
    return (1 + s[..., 0]) / 2 - 0.02 * np.abs(s[..., 2]) - 0.005 * a**2


def salida(rng):
    angulo = np.pi + rng.uniform(-0.3, 0.3)
    return np.array([np.cos(angulo), np.sin(angulo), 0.0])


# --- el modelo del mundo ----------------------------------------------------------------------------------
class Modelo:
    """Una red que contesta: si estoy así y hago esto, ¿cómo estaré después?"""

    def __init__(self, semilla=0, ancho=64):
        self.rng = np.random.default_rng(semilla)
        self.red = MLP([4, ancho, ancho, 3], self.rng)
        self.escala = np.array([1, 1, 8, FUERZA], np.float32)

    def entrada(self, s, a):
        return (np.concatenate([s, a[..., None]], -1) / self.escala).astype(np.float32)

    def aprender(self, S, A, S2, pasos=1500):
        X, Y = self.entrada(S, A), (S2 - S).astype(np.float32)  # solo el cambio: lo demás ya se sabe
        self.media, self.ancho = Y.mean(0), Y.std(0) + 1e-6
        Y, opt = (Y - self.media) / self.ancho, Adam(self.red.parametros(), lr=3e-3)
        for t in range(pasos):
            i = self.rng.integers(0, len(X), 64)
            ((self.red(Tensor(X[i])) - Y[i]) ** 2).mean().backward()
            opt.lr = 3e-3 * (1 - 0.9 * t / pasos)
            opt.paso()
        return self

    def __call__(self, s, a):
        s2 = s + self.red(Tensor(self.entrada(s, a))).datos * self.ancho + self.media
        s2[..., :2] /= np.linalg.norm(s2[..., :2], axis=-1, keepdims=True) + 1e-9  # que siga siendo un ángulo
        return s2


# --- imaginar y elegir ----------------------------------------------------------------------------------------
def planear(modelo, s, rng, horizonte=20, planes=100, rondas=3, previo=None):
    """Inventa planes, los vive por dentro, se queda con los mejores y prueba variaciones de ellos."""
    media = np.zeros(horizonte) if previo is None else np.append(previo[1:], 0)
    ancho = np.full(horizonte, FUERZA)
    for _ in range(rondas):
        A = np.clip(media + ancho * rng.normal(size=(planes, horizonte)), -FUERZA, FUERZA)
        x, total = np.repeat(s[None], planes, 0), np.zeros(planes)
        for t in range(horizonte):
            x = modelo(x, A[:, t])
            total += premio(x, A[:, t])
        mejores = A[np.argsort(-total)[:10]]
        media, ancho = mejores.mean(0), mejores.std(0) + 0.05
    return media


def episodio(rng, modelo=None, horizonte=20, repensar=1):
    """Una partida. Sin modelo, actúa al azar. Devuelve lo vivido y el premio medio de la segunda mitad."""
    s, vivido, plan, notas = salida(rng), [], None, []
    for t in range(PASOS):
        if modelo is None:
            a = rng.uniform(-FUERZA, FUERZA) if t % 5 == 0 else a  # noqa: F821  mantiene cada empujón un rato
        else:
            if t % repensar == 0:
                plan = planear(modelo, s, rng, horizonte, previo=plan)
            a = plan[t % repensar]
        s2 = mover(s, np.float64(a))
        vivido.append((s, a, s2))
        notas.append(premio(s2, a))
        s = s2
    return vivido, float(np.mean(notas[PASOS // 2:]))


def juntar(vivido):
    S, A, S2 = zip(*vivido)
    return np.array(S), np.array(A), np.array(S2)


def nota(modelo, veces=4, **ajustes):
    return np.mean([episodio(np.random.default_rng(100 + i), modelo, **ajustes)[1] for i in range(veces)])


def deriva(modelo, rng, hasta=40, veces=100):
    """Cuánto se separa lo imaginado de lo real, sin volver a mirar."""
    angulo = rng.uniform(-np.pi, np.pi, veces)
    real = np.stack([np.cos(angulo), np.sin(angulo), rng.uniform(-4, 4, veces)], -1)
    sueno, error = real.copy(), []
    for _ in range(hasta):
        a = rng.uniform(-FUERZA, FUERZA, veces)
        real, sueno = mover(real, a), modelo(sueno, a)
        coseno = np.clip((sueno[:, :2] * real[:, :2]).sum(1), -1, 1)
        error.append(np.degrees(np.arccos(coseno)).mean())
    return error


def main():
    rng = np.random.default_rng(0)
    print("Un péndulo que hay que levantar con un motor flojo. Premio de 0 (abajo) a 1 (arriba y quieto)\n")
    print(f"   {'actuar al azar':<48}{np.mean([episodio(np.random.default_rng(i))[1] for i in range(20)]):.2f}")
    print(f"   {'imaginar con las leyes de verdad':<48}{nota(mover):.2f}")

    print("\n1) Aprender el mundo jugando: cada partida son 120 pasos, 6 segundos\n")
    vivido, _ = episodio(rng)
    for partida in range(1, 9):
        modelo = Modelo(partida).aprender(*juntar(vivido))
        nuevo, _ = episodio(rng, modelo)
        print(f"   {partida} partidas vividas   {nota(modelo):.2f}")
        vivido += nuevo  # lo que ha pasado de verdad corrige lo que creía

    print("\n2) Imaginar lejos: grados de diferencia con la realidad\n")
    error = deriva(modelo, rng)
    print("   " + "   ".join(f"{k} pasos: {error[k - 1]:.0f}°" for k in (1, 5, 10, 20, 40)))

    print("\n3) ¿Cuánto hay que imaginar? Y ¿hace falta volver a pensar en cada paso?\n")
    for h in (3, 10, 20, 40):
        print(f"   imagina {h:>2} pasos y repiensa siempre       {nota(modelo, horizonte=h):.2f}")
    for r in (5, 20):
        print(f"   imagina 20 pasos y repiensa cada {r:>2}        {nota(modelo, repensar=r):.2f}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
