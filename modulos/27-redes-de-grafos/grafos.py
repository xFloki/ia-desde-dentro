"""Redes de grafos: cada nodo aprende de sus vecinos."""

import sys

import numpy as np

from minia import Adam, Lineal, Modulo, Tensor, concatenar, entropia_cruzada

TEMAS = 3


def citas(rng, n=300, palabras=60, mismo=0.85, enlaces=3):
    """Artículos que se citan. `mismo` es la probabilidad de citar a uno del mismo tema.

    El texto de cada artículo da una pista floja de su tema: casi todas sus palabras son comunes.
    """
    tema = rng.integers(0, TEMAS, n)
    A = np.zeros((n, n))
    for i in range(n):
        for _ in range(enlaces):
            igual = rng.random() < mismo
            posibles = np.flatnonzero((tema == tema[i]) == igual)
            j = rng.choice(posibles[posibles != i])
            A[i, j] = A[j, i] = 1
    propias = np.arange(palabras) % TEMAS  # cada palabra es algo más típica de un tema
    X = (rng.random((n, palabras)) < np.where(propias == tema[:, None], 0.19, 0.10)).astype(np.float32)
    return A, X, tema


def normalizar(A, con_uno_mismo=True) -> np.ndarray:
    """La media de los vecinos: cada fila suma 1."""
    A = A + np.eye(len(A)) * con_uno_mismo
    return (A / np.maximum(A.sum(1, keepdims=True), 1)).astype(np.float32)


# --- tres redes, de no mirar a nadie a mirar a los vecinos --------------------------------------
class RedDeGrafos(Modulo):
    """Cada vuelta: H = relu(media de los vecinos · W). Con `vuelta='nada'` ignora el grafo."""

    def __init__(self, entra, rng, vueltas=2, d=16, modo="media"):
        self.modo, self.capas = modo, []
        for i in range(vueltas):
            ancho = (entra if i == 0 else d) * (2 if modo == "aparte" else 1)
            self.capas.append(Lineal(ancho, d if i < vueltas - 1 else TEMAS, rng))

    def __call__(self, X, A):
        h = Tensor(X)
        for i, capa in enumerate(self.capas):
            if self.modo == "media":  # yo soy uno más del grupo
                h = Tensor(normalizar(A)) @ h
            elif self.modo == "aparte":  # lo mío por un lado y lo de los vecinos por otro
                h = concatenar([h, Tensor(normalizar(A, False)) @ h])
            h = capa(h)
            if i < len(self.capas) - 1:
                h = h.relu()
        return h


def entrenar(red, X, A, tema, con_etiqueta, pasos=150):
    opt = Adam(red.parametros(), lr=1e-2, decaimiento=5e-2)
    for _ in range(pasos):
        entropia_cruzada(red(X, A)[con_etiqueta], tema[con_etiqueta]).backward()
        opt.paso()
    return red


def propagar(A, tema, con_etiqueta, vueltas=30):
    """Sin red ni palabras: las etiquetas conocidas se contagian por los enlaces."""
    M, F = normalizar(A), np.zeros((len(A), TEMAS))
    for _ in range(vueltas):
        F[con_etiqueta] = np.eye(TEMAS)[tema[con_etiqueta]]
        F = M @ F
    return F.argmax(1)


def separacion(X, A, vueltas) -> float:
    """Distancia media entre artículos tras promediar con los vecinos unas cuantas veces, sin entrenar nada."""
    H, M = X, normalizar(A)
    for _ in range(vueltas):
        H = M @ H
    return float(np.linalg.norm(H[:50, None] - H[None, :50], axis=2).mean())


def repartir(tema, rng, por_tema=5):
    """Solo cinco artículos de cada tema llevan etiqueta. El resto es el examen."""
    si = np.concatenate([rng.choice(np.flatnonzero(tema == t), por_tema, replace=False) for t in range(TEMAS)])
    return si, np.setdiff1d(np.arange(len(tema)), si)


def comparar(mismo, semillas=5):
    notas = {}
    for s in range(semillas):
        rng = np.random.default_rng(s)
        A, X, tema = citas(rng, mismo=mismo)
        si, no = repartir(tema, rng)
        dice = {"solo las palabras": entrenar(RedDeGrafos(X.shape[1], rng, modo="nada"), X, A, tema, si)(X, A).datos.argmax(1),
                "solo los enlaces": propagar(A, tema, si),
                "red de grafos": entrenar(RedDeGrafos(X.shape[1], rng), X, A, tema, si)(X, A).datos.argmax(1),
                "red de grafos, lo propio aparte": entrenar(RedDeGrafos(X.shape[1], rng, modo="aparte"), X, A, tema, si)(X, A).datos.argmax(1)}
        for k, d in dice.items():
            notas.setdefault(k, []).append((d == tema)[no].mean())
    return {k: float(np.mean(v)) for k, v in notas.items()}


# --- lo que no puede ver -------------------------------------------------------------------------------
def anillos(*tamanos) -> np.ndarray:
    """Un grafo hecho de anillos sueltos."""
    n = sum(tamanos)
    A, base = np.zeros((n, n)), 0
    for t in tamanos:
        for i in range(t):
            a, b = base + i, base + (i + 1) % t
            A[a, b] = A[b, a] = 1
        base += t
    return A


def main():
    print("300 artículos que se citan, 15 con el tema puesto. ¿De qué van los demás? (al azar, 33 %)\n")
    normal, contrario = comparar(0.85), comparar(0.05)
    print(f"{'':<34}{'cita a los suyos':>18}{'cita a los otros':>18}")
    for k in normal:
        print(f"{k:<34}{normal[k]:>18.0%}{contrario[k]:>18.0%}")

    print("\n¿Y con más vueltas? Distancia entre dos artículos al promediar, y acierto de la red entrenada")
    for vueltas in (0, 1, 2, 4, 8):
        notas, distancias = [], []
        for s in range(3):
            rng = np.random.default_rng(s)
            A, X, tema = citas(rng)
            distancias.append(separacion(X, A, vueltas))
            if vueltas:
                si, no = repartir(tema, rng)
                red = entrenar(RedDeGrafos(X.shape[1], rng, vueltas), X, A, tema, si)
                notas.append((red(X, A).datos.argmax(1) == tema)[no].mean())
        print(f"   {vueltas} vueltas   distancia {np.mean(distancias):.2f}" + (f"   acierto {np.mean(notas):.0%}" if notas else ""))

    print("\nUn anillo de seis y dos de tres, sin más datos que los enlaces")
    rng = np.random.default_rng(0)
    red = RedDeGrafos(4, rng, 4)
    unos = np.ones((6, 4), np.float32)
    a, b = red(unos, anillos(6)).datos.sum(0), red(unos, anillos(3, 3)).datos.sum(0)
    print("   el de seis:   ", a.round(3), "\n   los de tres:  ", b.round(3))


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
