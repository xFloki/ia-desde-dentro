"""Una serpiente que aprende a jugar sola: aprendizaje por refuerzo con una tabla.

    python proyectos/serpiente-que-aprende/serpiente.py               # el examen: cuánto come, y contra quién
    python proyectos/serpiente-que-aprende/serpiente.py --ver 300     # la entrena 300 partidas y juega una aquí
"""

from __future__ import annotations

import argparse
import sys

import numpy as np

LADO = 12
GIROS = ("sigue", "izquierda", "derecha")
RUMBOS = [(0, -1), (1, 0), (0, 1), (-1, 0)]  # arriba, derecha, abajo, izquierda (x, y)


class Juego:
    def __init__(self, rng):
        self.rng = rng
        self.cuerpo = [(LADO // 2, LADO // 2), (LADO // 2, LADO // 2 + 1), (LADO // 2, LADO // 2 + 2)]
        self.rumbo, self.comidas, self.pasos, self.hambre, self.vivo, self.muerte = 0, 0, 0, 0, True, ""
        self.poner_comida()

    def poner_comida(self):
        libres = [(x, y) for x in range(LADO) for y in range(LADO) if (x, y) not in self.cuerpo]
        self.comida = libres[self.rng.integers(len(libres))]

    def choca(self, p) -> str:
        if not (0 <= p[0] < LADO and 0 <= p[1] < LADO):
            return "pared"
        return "cuerpo" if p in self.cuerpo[:-1] else ""

    def delante(self, giro: int):
        r = (self.rumbo + (0, -1, 1)[giro]) % 4
        return (self.cuerpo[0][0] + RUMBOS[r][0], self.cuerpo[0][1] + RUMBOS[r][1]), r

    def estado(self) -> int:
        """Lo único que ve: si hay peligro a un paso en cada dirección, y hacia dónde queda la comida.

        Tres bits de peligro y la comida en 3 × 3 posiciones relativas: 72 estados posibles."""
        peligro = sum(bool(self.choca(self.delante(g)[0])) << g for g in range(3))
        dx, dy = self.comida[0] - self.cuerpo[0][0], self.comida[1] - self.cuerpo[0][1]
        fx, fy = RUMBOS[self.rumbo]
        adelante, derecha = dx * fx + dy * fy, dx * -fy + dy * fx    # la comida, vista desde su cabeza
        return peligro * 9 + (int(np.sign(adelante)) + 1) * 3 + int(np.sign(derecha)) + 1

    def mover(self, giro: int) -> float:
        cabeza, self.rumbo = self.delante(giro)
        self.pasos += 1
        self.hambre += 1
        if (choque := self.choca(cabeza)) or self.hambre > LADO * LADO:
            self.vivo, self.muerte = False, choque or "hambre"
            return -10.0
        self.cuerpo.insert(0, cabeza)
        if cabeza == self.comida:
            self.comidas, self.hambre = self.comidas + 1, 0
            if len(self.cuerpo) == LADO * LADO:
                self.vivo, self.muerte = False, "ganó"
                return 10.0
            self.poner_comida()
            return 10.0
        self.cuerpo.pop()
        return -0.01


class Cerebro:
    """Una tabla: para cada estado, lo que espera ganar con cada giro. Empieza a cero."""

    def __init__(self, alfa=0.2, gamma=0.9):
        self.Q, self.alfa, self.gamma, self.partidas = np.zeros((72, 3)), alfa, gamma, 0

    def explora(self) -> float:
        """Al principio prueba mucho al azar; desde la partida 300, casi nada."""
        return max(0.01, 0.5 * (1 - self.partidas / 300))

    def elegir(self, s, rng, explora=0.0) -> int:
        if rng.random() < explora:
            return int(rng.integers(3))
        q = self.Q[s]
        return int(rng.choice(np.flatnonzero(q == q.max())))

    def aprender(self, s, a, premio, s2, fin):
        objetivo = premio + (0 if fin else self.gamma * self.Q[s2].max())
        self.Q[s, a] += self.alfa * (objetivo - self.Q[s, a])


def entrenar(partidas: int, rng, cerebro=None) -> tuple[Cerebro, list[int]]:
    cerebro, comidas = cerebro or Cerebro(), []
    for _ in range(partidas):
        explora = cerebro.explora()
        j = Juego(rng)
        s = j.estado()
        while j.vivo:
            a = cerebro.elegir(s, rng, explora)
            premio = j.mover(a)
            s2 = j.estado() if j.vivo else s
            cerebro.aprender(s, a, premio, s2, not j.vivo)
            s = s2
        comidas.append(j.comidas)
        cerebro.partidas += 1
    return cerebro, comidas


def jugar(politica, rng, n=200):
    """Juega n partidas sin aprender. Devuelve las comidas y de qué murió."""
    comidas, muertes = [], []
    for _ in range(n):
        j = Juego(rng)
        while j.vivo:
            j.mover(politica(j, rng))
        comidas.append(j.comidas)
        muertes.append(j.muerte)
    return np.array(comidas), muertes


def codiciosa(j, rng):
    """Una regla escrita a mano: ir hacia la comida sin chocar en el paso siguiente."""
    opciones = [g for g in range(3) if not j.choca(j.delante(g)[0])] or [0]
    d = lambda g: abs(j.delante(g)[0][0] - j.comida[0]) + abs(j.delante(g)[0][1] - j.comida[1])  # noqa: E731
    return min(opciones, key=d)


def examen():
    rng = np.random.default_rng(0)
    print(f"Tablero de {LADO}×{LADO}. Comidas por partida, media de 200 partidas sin aprender durante el examen.\n")
    print(f"{'quién juega':<32}{'come':>7}{'mejor':>7}   muere contra la pared / contra sí misma / de hambre")
    filas = [("al azar", lambda j, r: int(r.integers(3)))]
    filas.append(("regla escrita a mano", codiciosa))
    cerebro, hechas = Cerebro(), 0
    for partidas in (10, 50, 200, 1000):
        cerebro, _ = entrenar(partidas - hechas, rng, cerebro)
        hechas = partidas
        foto = cerebro.Q.copy()
        filas.append((f"la tabla, tras {partidas} partidas", lambda j, r, c=foto: int(np.argmax(c[j.estado()]))))
    for nombre, politica in filas:
        comidas, muertes = jugar(politica, np.random.default_rng(1))
        de = [muertes.count(m) / len(muertes) for m in ("pared", "cuerpo", "hambre")]
        print(f"{nombre:<32}{comidas.mean():>7.1f}{comidas.max():>7}   {de[0]:>5.0%} / {de[1]:>4.0%} / {de[2]:>4.0%}")
    print(f"\nLa tabla tiene {cerebro.Q.size} números. Lo aprendido, en tres ejemplos:")
    for nombre, s in (("sin peligro y comida delante", 0 * 9 + 2 * 3 + 1), ("pared delante y comida a la derecha", 1 * 9 + 1 * 3 + 2),
                      ("peligro delante y a la izquierda, comida delante", 3 * 9 + 2 * 3 + 1)):
        q = cerebro.Q[s]
        print(f"   {nombre:<50}" + "   ".join(f"{g} {v:+.1f}" for g, v in zip(GIROS, q)))


def ver(partidas):
    rng = np.random.default_rng()
    cerebro, comidas = entrenar(partidas, rng)
    print(f"Entrenada con {partidas} partidas. Comió {np.mean(comidas[-50:]):.1f} de media en las últimas 50.\n")
    j = Juego(rng)
    while j.vivo:
        j.mover(int(np.argmax(cerebro.Q[j.estado()])))
    tablero = [["·"] * LADO for _ in range(LADO)]
    for x, y in j.cuerpo[1:]:
        tablero[y][x] = "o"
    tablero[j.cuerpo[0][1]][j.cuerpo[0][0]] = "@"
    print("\n".join(" ".join(f) for f in tablero))
    como = {"pared": "contra la pared", "cuerpo": "contra sí misma", "hambre": "de hambre"}.get(j.muerte, j.muerte)
    print(f"\nHa comido {j.comidas} {'vez' if j.comidas == 1 else 'veces'} en {j.pasos} pasos y ha muerto {como}.")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ver", type=int, metavar="PARTIDAS", help="la entrena y enseña cómo acaba una partida")
    a = ap.parse_args()
    if a.ver is not None and a.ver < 1:
        ap.error("--ver necesita al menos una partida")
    ver(a.ver) if a.ver else examen()


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
