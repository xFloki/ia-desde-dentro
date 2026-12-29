"""Sin etiquetas: agrupar, resumir en pocos números y encontrar lo raro."""

import csv
import sys
from collections import Counter
from pathlib import Path

import numpy as np

PROYECTO = Path(__file__).resolve().parents[2] / "proyectos" / "clasificador-de-mensajes"


def distancias(A, B) -> np.ndarray:
    return np.sqrt(np.maximum((A**2).sum(1)[:, None] + (B**2).sum(1) - 2 * A @ B.T, 0))


# --- k-medias ---------------------------------------------------------------------------------------
def k_medias(X, k, rng, repartidos=True, vueltas=100):
    """Cada punto con su centro más cercano, cada centro a la media de los suyos, y otra vez."""
    C = X[rng.integers(len(X), size=1)]
    while len(C) < k:  # k-means++: el siguiente centro, lejos de los que ya hay
        lejos = distancias(X, C).min(1) ** 2 if repartidos else np.ones(len(X))
        C = np.vstack([C, X[rng.choice(len(X), p=lejos / lejos.sum())]])
    for _ in range(vueltas):
        grupo = distancias(X, C).argmin(1)
        nuevo = np.array([X[grupo == j].mean(0) if (grupo == j).any() else C[j] for j in range(k)])
        if np.allclose(nuevo, C):
            break
        C = nuevo
    return grupo, float((distancias(X, C).min(1) ** 2).sum())


def mejor_de(X, k, rng, veces=10):
    return min((k_medias(X, k, rng) for _ in range(veces)), key=lambda r: r[1])[0]


def silueta(X, grupo) -> float:
    """De −1 a 1: ¿está cada punto más cerca de los suyos que del grupo vecino?"""
    D, nombres = distancias(X, X), np.unique(grupo)
    if len(nombres) < 2:
        return 0.0
    media = np.array([D[:, grupo == g].sum(1) / np.maximum((grupo == g).sum() - (grupo == g), 1) for g in nombres]).T
    mia = grupo[:, None] == nombres
    a, b = media[mia], np.where(mia, np.inf, media).min(1)
    return float(((b - a) / np.maximum(a, b)).mean())


def densidad(X, radio, minimo=5) -> np.ndarray:
    """DBSCAN: un grupo es una zona donde los puntos están apretados. Lo que queda suelto es −1."""
    cerca, grupo = distancias(X, X) <= radio, np.full(len(X), -1)
    denso, g = cerca.sum(1) >= minimo, 0
    for i in range(len(X)):
        if denso[i] and grupo[i] == -1:
            pendientes = [i]
            while pendientes:
                j = pendientes.pop()
                if grupo[j] == -1:
                    grupo[j] = g
                    if denso[j]:
                        pendientes += np.flatnonzero(cerca[j] & (grupo == -1)).tolist()
            g += 1
    return grupo


def coinciden(grupo, real) -> float:
    """Poniendo a cada grupo el nombre que más se repite en él, ¿cuántos quedan bien puestos?"""
    return sum(Counter(real[grupo == g]).most_common(1)[0][1] for g in np.unique(grupo)) / len(real)


# --- reducir ----------------------------------------------------------------------------------------------
class PCA:
    """Los ejes por los que más varían los datos, de más a menos."""

    def __init__(self, X, k):
        self.media = X.mean(0)
        _, s, V = np.linalg.svd(X - self.media, full_matrices=False)
        self.ejes, self.parte = V[:k], s**2 / (s**2).sum()

    def reducir(self, X):
        return (X - self.media) @ self.ejes.T

    def volver(self, Z):
        return Z @ self.ejes + self.media


def tsne(X, rng, vecinos=15, pasos=400):
    """Un mapa en dos dimensiones que solo intenta conservar quién es vecino de quién."""
    n, D = len(X), distancias(X, X) ** 2
    P = np.zeros((n, n))
    for i in range(n):  # a cada punto, un ancho de campana que le dé unos `vecinos`
        bajo, alto, b, d = 0.0, np.inf, 1.0, np.delete(D[i], i)
        for _ in range(40):
            p = np.exp(-(d - d.min()) * b)
            p /= p.sum()
            if (p * -np.log(p + 1e-12)).sum() > np.log(vecinos):
                bajo, b = b, b * 2 if alto == np.inf else (b + alto) / 2
            else:
                alto, b = b, (b + bajo) / 2
        P[i, np.arange(n) != i] = p
    P = np.maximum((P + P.T) / (2 * n), 1e-12)
    Y, V = rng.normal(0, 1e-2, (n, 2)), np.zeros((n, 2))
    for t in range(pasos):
        K = 1 / (1 + distancias(Y, Y) ** 2)
        np.fill_diagonal(K, 0)
        F = (P * (4 if t < 100 else 1) - K / K.sum()) * K
        V = (0.5 if t < 100 else 0.8) * V - 50 * 4 * (F.sum(1)[:, None] * Y - F @ Y)
        Y = Y + V
    return Y


# --- lo raro ----------------------------------------------------------------------------------------------------
def pagos(rng, n=2000, raros=20):
    """Seis medidas de cada compra que van muy ligadas. En las raras cada una es normal, pero no casan entre sí."""
    base = rng.normal(size=(n, 2)) @ rng.normal(size=(2, 6))
    X = base + rng.normal(0, 0.25, (n, 6))
    es = np.zeros(n, bool)
    es[rng.choice(n, raros, replace=False)] = True
    for c in range(6):
        X[es, c] = rng.permutation(X[~es, c])[:raros]
    return X, es


def main():
    rng = np.random.default_rng(0)

    print("1) Cuatro nubes bien separadas. ¿Las encuentra? 200 intentos\n")
    nubes = np.vstack([rng.normal(c, 0.6, (60, 2)) for c in ((0, 0), (6, 0), (0, 6), (6, 6))])
    for nombre, repartidos in (("centros al azar", False), ("centros repartidos (k-means++)", True)):
        r = np.array([k_medias(nubes, 4, rng, repartidos)[1] for _ in range(200)])
        print(f"   {nombre:<32}{(r < 1.05 * r.min()).mean():>5.0%} de las veces")

    print("\n2) 180 mensajes de clientes, convertidos en vectores. Nadie dice que hay cinco temas\n")
    with open(PROYECTO / "mensajes.csv", encoding="utf-8", newline="") as f:
        filas = list(csv.DictReader(f))
    z = np.load(PROYECTO / "mensajes-e5.npz")
    vector = dict(zip(z["textos"], z["vectores"].astype(float)))
    X, real = np.array([vector[f["texto"]] for f in filas]), np.array([f["etiqueta"] for f in filas])
    X = X - X.mean(0)
    X /= np.linalg.norm(X, axis=1, keepdims=True)
    print(f"   Repartiendo al azar en cinco grupos coincidiría el {np.mean([coinciden(rng.integers(0, 5, 180), real) for _ in range(50)]):.0%}\n")
    for k in range(2, 9):
        g = mejor_de(X, k, rng)
        print(f"   k = {k}   silueta {silueta(X, g):.3f}   coincide con los temas {coinciden(g, real):.0%}")
    g = mejor_de(X, 5, rng)
    print()
    for j in range(5):
        cuenta = Counter(real[g == j]).most_common(2)
        print(f"   grupo {j + 1}: {(g == j).sum():>3} mensajes, sobre todo " + " y ".join(f"{c} ({n})" for c, n in cuenta))

    print("\n3) ¿Cuántos números hacen falta?\n")
    pca = PCA(X, 100)
    for k in (2, 10, 30, 100):
        Z = pca.reducir(X)[:, :k]
        print(f"   {k:>3} de {X.shape[1]}   conservan el {pca.parte[:k].sum():>4.0%} de la variación. "
              f"Agrupando con ellos, coincide el {coinciden(mejor_de(Z, 5, rng), real):.0%}")

    print("\n4) En un mapa siempre parece haber grupos: 200 puntos de puro azar en 30 dimensiones\n")
    azar = rng.normal(size=(200, 30))
    for nombre, M in (("en su sitio", azar), ("PCA, 2 números", PCA(azar, 2).reducir(azar)),
                      ("t-SNE, 5 vecinos", tsne(azar, rng, 5)), ("t-SNE, 30 vecinos", tsne(azar, rng, 30))):
        print(f"   {nombre:<20}silueta con 8 grupos {silueta(M, mejor_de(M, 8, rng)):.2f}")

    print("\n5) Dos lunas entrelazadas\n")
    t = rng.uniform(0, np.pi, 300)
    arriba = np.arange(300) < 150
    lunas = np.where(arriba[:, None], np.c_[np.cos(t), np.sin(t)], np.c_[1 - np.cos(t), 0.5 - np.sin(t)]) + rng.normal(0, 0.06, (300, 2))
    print(f"   k-medias acierta el {coinciden(mejor_de(lunas, 2, rng), arriba):.0%}")
    for radio in (0.1, 0.2, 0.5):
        g = densidad(lunas, radio)
        print(f"   por densidad, radio {radio}: {g.max() + 1} grupos, {(g == -1).sum()} sueltos, acierta el {coinciden(g, arriba):.0%}")

    print("\n6) Encontrar 20 pagos raros entre 2.000. De los 20 más sospechosos, ¿cuántos lo son?\n")
    X, es = pagos(rng)
    normal = (X - X.mean(0)) / X.std(0)
    pca = PCA(normal, 2)
    formas = {"el valor más extremo": np.abs(normal).max(1), "lejos de la media": np.linalg.norm(normal, axis=1),
              "lo que PCA no sabe reconstruir": np.linalg.norm(normal - pca.volver(pca.reducir(normal)), axis=1)}
    for nombre, nota in formas.items():
        print(f"   {nombre:<34}{es[np.argsort(-nota)[:20]].sum():>3} de 20")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
