"""Recomendar: rellenar los huecos de una tabla enorme sin caer en la propia trampa."""

import sys

import numpy as np

GENTE, PELIS, GUSTOS = 500, 300, 6


def mundo(rng):
    """Gustos inventados: la nota es (persona · película), más lo exigente que es una y lo buena que es la otra."""
    P, Q = rng.normal(0, 1, (GENTE, GUSTOS)), rng.normal(0, 1, (PELIS, GUSTOS))
    exigente, buena = rng.normal(0, 0.4, (GENTE, 1)), rng.normal(0, 0.4, PELIS)
    nota = np.clip(3.4 + exigente + buena + 0.35 * P @ Q.T, 1, 5)
    fama = np.exp(buena / 0.4 + 0.8 * rng.normal(size=PELIS))  # lo bueno suele ser más famoso, pero no siempre
    return nota, fama / fama.sum(), Q


def historial(nota, fama, rng, vistas=30):
    """Qué ha visto cada cual. No es al azar: pesa la fama y lo que uno ya intuye que le va a gustar."""
    visto = np.zeros(nota.shape, bool)
    for u in range(len(nota)):
        p = fama * np.exp(0.8 * (nota[u] - nota[u].mean()))
        visto[u, rng.choice(PELIS, vistas, replace=False, p=p / p.sum())] = True
    return visto, np.clip(np.round(nota + rng.normal(0, 0.4, nota.shape)), 1, 5)


class Factores:
    """nota ≈ media + manía de la persona + fama de la película + persona · película"""

    def __init__(self, k=8, freno=0.08, pasos=30, ritmo=0.02):
        self.k, self.freno, self.pasos, self.ritmo = k, freno, pasos, ritmo

    def ajustar(self, notas, visto, rng):
        u, i = np.nonzero(visto)
        r = notas[u, i]
        self.media, lote = r.mean(), 64
        self.bu, self.bi = np.zeros(notas.shape[0]), np.zeros(notas.shape[1])
        self.P, self.Q = (rng.normal(0, 0.1, (n, self.k)) for n in notas.shape)
        for _ in range(self.pasos):
            orden = rng.permutation(len(r))
            for x in (orden[a:a + lote] for a in range(0, len(r), lote)):
                a, b = u[x], i[x]
                p, q = self.P[a], self.Q[b]
                error = r[x] - (self.media + self.bu[a] + self.bi[b] + (p * q).sum(1))
                # Cada nota conocida tira un poco de sus dos vectores.
                np.add.at(self.P, a, self.ritmo * (error[:, None] * q - self.freno * p))
                np.add.at(self.Q, b, self.ritmo * (error[:, None] * p - self.freno * q))
                np.add.at(self.bu, a, self.ritmo * (error - self.freno * self.bu[a]))
                np.add.at(self.bi, b, self.ritmo * (error - self.freno * self.bi[b]))
        return self

    def predecir(self) -> np.ndarray:
        return self.media + self.bu[:, None] + self.bi + self.P @ self.Q.T


def parecidas(notas, visto, k=20):
    """«Quien vio esto también vio»: películas que la misma gente puntuó igual. Sin entrenar nada."""
    media = (notas * visto).sum(1, keepdims=True) / visto.sum(1, keepdims=True)
    N = np.where(visto, notas - media, 0)
    largo = np.linalg.norm(N, axis=0) + 1e-9
    S = N.T @ N / np.outer(largo, largo)
    np.fill_diagonal(S, 0)
    S[np.abs(S) < np.sort(np.abs(S), 0)[-k]] = 0  # solo las k más parecidas a cada una
    return media + N @ S / (visto @ np.abs(S) + 1)


def medir(puntos, notas, prueba, visto, nota):
    """Error al adivinar notas, aciertos en una lista de diez y parte del catálogo que llega a enseñarse."""
    error = np.sqrt(((puntos - notas)[prueba] ** 2).mean())
    lista = np.argsort(np.where(visto, np.inf, -puntos), 1)[:, :10]
    mejores = np.argsort(np.where(visto, np.inf, -nota), 1)[:, :30]  # lo sabemos porque el mundo es inventado
    aciertos = np.mean([len(set(a) & set(b)) for a, b in zip(lista, mejores)])
    return error, aciertos, len(np.unique(lista)) / notas.shape[1]


def bucle(explorar, rondas=15, semilla=0):
    """El sistema aprende solo de lo que él mismo decidió enseñar."""
    rng = np.random.default_rng(semilla)
    nota, fama, _ = mundo(rng)
    visto, notas = historial(nota, fama, rng, 10)
    gente, gusto = np.arange(GENTE)[:, None], []
    for _ in range(rondas):
        p = Factores(pasos=8).ajustar(notas, visto, rng).predecir()
        mejores = np.argsort(np.where(visto, np.inf, -p), 1)[:, :5]
        azar = np.argsort(np.where(visto, 2, rng.random(p.shape)), 1)[:, :5]
        elegidas = np.where(rng.random(mejores.shape) < explorar, azar, mejores)
        gusto.append(nota[gente, elegidas].mean())
        visto[gente, elegidas] = True
    veces = np.sort(visto.sum(0))[::-1]
    return np.mean(gusto), veces[:30].sum() / veces.sum(), (veces < 20).mean()


def main():
    rng = np.random.default_rng(0)
    nota, fama, rasgos = mundo(rng)
    visto, notas = historial(nota, fama, rng)
    prueba = visto & (rng.random(visto.shape) < 0.2)
    entreno = visto & ~prueba
    print(f"{GENTE} personas y {PELIS} películas. Se conoce el {entreno.mean():.0%} de la tabla.\n")

    cuenta = entreno.sum(0)
    mejor8 = Factores(8).ajustar(notas, entreno, rng)
    modelos = {
        "diez al azar": 3 + rng.random(notas.shape),
        "las más vistas": 3 + cuenta / 300 + 0 * notas,
        "las de mejor nota media": (notas[entreno].mean() * 5 + (notas * entreno).sum(0)) / (5 + cuenta) + 0 * notas,
        "películas parecidas": parecidas(notas, entreno),
        "factores, 2 números": Factores(2).ajustar(notas, entreno, rng).predecir(),
        "factores, 8 números": mejor8.predecir(),
        "factores, 64 números": Factores(64).ajustar(notas, entreno, rng).predecir(),
        "factores, 64 números, sin freno": Factores(64, freno=0).ajustar(notas, entreno, rng).predecir(),
    }
    print(f"{'':<34}{'error en la nota':>17}{'aciertos de 10':>16}{'catálogo usado':>16}")
    for nombre, p in modelos.items():
        error, aciertos, usado = medir(p, notas, prueba, visto, nota)
        print(f"{nombre:<34}{'—' if nombre in ('diez al azar', 'las más vistas') else f'{error:.2f}':>17}{aciertos:>16.1f}{usado:>16.0%}")

    print("\nPelículas recién llegadas, sin una sola nota")
    viejas, nuevas = np.arange(PELIS - 40), np.arange(PELIS - 40, PELIS)
    m = Factores(8).ajustar(notas[:, viejas], entreno[:, viejas], rng)
    ficha = np.hstack([rasgos + rng.normal(0, 0.5, rasgos.shape), np.ones((PELIS, 1))])  # género, reparto...
    # Con las viejas se aprende a pasar de la ficha al vector; a las nuevas se les calcula.
    W = np.linalg.lstsq(ficha[viejas], np.hstack([m.Q, m.bi[:, None]]), rcond=None)[0]
    V = ficha[nuevas] @ W
    p = m.P @ V[:, :-1].T + V[:, -1]
    top = nota[np.arange(GENTE)[:, None], nuevas[np.argsort(-p, 1)[:, :5]]].mean()
    print(f"   cinco al azar gustan {nota[:, nuevas].mean():.2f} de 5; las cinco elegidas por su ficha, {top:.2f}")

    print("\nQuince rondas aprendiendo de lo que él mismo enseñó")
    print(f"{'explora':>10}{'gusto medio':>14}{'se llevan las 30 más vistas':>30}{'casi nadie ha visto':>22}")
    for e in (0, 0.1, 0.3):
        g, c, sin = np.mean([bucle(e, semilla=s) for s in range(3)], 0)
        print(f"{e:>10.0%}{g:>14.2f}{c:>30.0%}{sin:>21.0%}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
