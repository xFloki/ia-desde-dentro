"""Aprender por prueba y error: Q-learning en un laberinto y gradiente de política."""

import sys

import numpy as np

MAPA = """
S..#....
.#.#.##.
.#...#..
.####.#.
......#G
.##X....
"""
ACCIONES = {"↑": (-1, 0), "↓": (1, 0), "←": (0, -1), "→": (0, 1)}


PASILLO = "g..S....G"  # un premio pequeño cerca, uno grande lejos


class Laberinto:
    """S salida, G meta (+1), g premio menor (+0,2), X trampa (-1), # muro. Cada paso, -0,01."""

    def __init__(self, mapa=MAPA):
        self.m = [list(f) for f in mapa.strip().split("\n")]
        self.alto, self.ancho = len(self.m), len(self.m[0])
        self.inicio = next((f, c) for f in range(self.alto) for c in range(self.ancho)
                           if self.m[f][c] == "S")

    def paso(self, estado, accion):
        df, dc = list(ACCIONES.values())[accion]
        f, c = estado[0] + df, estado[1] + dc
        if not (0 <= f < self.alto and 0 <= c < self.ancho) or self.m[f][c] == "#":
            f, c = estado  # chocar es quedarse quieto
        premio = {"G": 1.0, "g": 0.2, "X": -1.0}.get(self.m[f][c], -0.01)
        return (f, c), premio, self.m[f][c] in "GgX"


def q_learning(lab, episodios=600, lr=0.5, descuento=0.97, explorar=0.2, semilla=0):
    """Q[estado, acción] = cuánto premio espero en total si hago esto y luego actúo bien."""
    rng = np.random.default_rng(semilla)
    Q = np.zeros((lab.alto, lab.ancho, 4))
    premios = []
    for ep in range(episodios):
        s, total = lab.inicio, 0.0
        epsilon = explorar * (1 - ep / episodios)
        for _ in range(200):
            if rng.random() < epsilon:
                a = int(rng.integers(4))
            else:  # empates al azar
                a = int(rng.choice(np.flatnonzero(Q[s] == Q[s].max())))
            s2, r, fin = lab.paso(s, a)
            objetivo = r if fin else r + descuento * Q[s2].max()
            Q[s][a] += lr * (objetivo - Q[s][a])  # acercarse un poco a lo observado
            s, total = s2, total + r
            if fin:
                break
        premios.append(total)
    return Q, premios


def recorrer(lab, Q, tope=60):
    s, camino = lab.inicio, [lab.inicio]
    for _ in range(tope):
        s, _, fin = lab.paso(s, int(Q[s].argmax()))
        camino.append(s)
        if fin:
            break
    return camino


def ver_politica(lab, Q):
    flechas = list(ACCIONES)
    return "\n".join("   " + " ".join(
        lab.m[f][c] if lab.m[f][c] in "#GX" else flechas[int(Q[f, c].argmax())] if Q[f, c].any() else "·"
        for c in range(lab.ancho)) for f in range(lab.alto))


def reinforce(utilidad, pasos=3000, lr=0.1, con_base=True, semilla=0):
    """Gradiente de política: sube la probabilidad de lo que salió mejor de lo esperado.

    Es el esqueleto de RLHF: `utilidad` sería un modelo de recompensa y cada acción,
    una respuesta completa.
    """
    rng = np.random.default_rng(semilla)
    logits, base, premios = np.zeros(len(utilidad)), 0.0, []
    for _ in range(pasos):
        p = np.exp(logits - logits.max())
        p /= p.sum()
        a = rng.choice(len(p), p=p)
        premio = utilidad[a] + rng.normal(0, 1)
        ventaja = premio - (base if con_base else 0)
        gradiente = -p
        gradiente[a] += 1  # d log p(a) / d logits
        logits += lr * ventaja * gradiente
        base += 0.05 * (premio - base)
        premios.append(premio)
    return p, premios


def main():
    lab = Laberinto()
    Q, premios = q_learning(lab)
    print("1) Q-learning en el laberinto")
    for i in range(0, 600, 150):
        print(f"   episodios {i:3d}-{i + 149}: premio medio {np.mean(premios[i:i + 150]):+.2f}")
    camino = recorrer(lab, Q)
    print(f"\n   política aprendida (llega en {len(camino) - 1} pasos):\n{ver_politica(lab, Q)}")

    print(f"\n2) Explorar o conformarse: {PASILLO}")
    pasillo = Laberinto(PASILLO)
    for e in (0.0, 0.3, 0.6, 0.9):
        grandes = 0
        for semilla in range(20):
            Q2, _ = q_learning(pasillo, 300, explorar=e, semilla=semilla)
            f, c = recorrer(pasillo, Q2)[-1]
            grandes += pasillo.m[f][c] == "G"
        print(f"   explorar={e}: encuentra el premio grande en {grandes} de 20 intentos")

    print("\n3) REINFORCE con premios ruidosos y desplazados (todas las opciones dan entre 9 y 10)")
    utilidad = np.array([9.0, 9.4, 10.0, 9.2])
    for con in (False, True):
        ps = np.mean([reinforce(utilidad, 800, con_base=con, semilla=s)[0] for s in range(20)], 0)
        print(f"   {'con' if con else 'sin'} línea base: probabilidad de cada opción {ps.round(2)}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
