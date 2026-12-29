"""Buscar entre millones de vectores sin mirarlos todos: exacta, IVF, HNSW y cuantización."""

import heapq
import sys
import time

import numpy as np


def normalizar(X):
    return X / np.linalg.norm(X, axis=-1, keepdims=True)


def datos(n=6000, d=48, grupos=60, consultas=100, semilla=0):
    """Vectores agrupados por temas, como los embeddings reales."""
    rng = np.random.default_rng(semilla)
    centros = rng.normal(size=(grupos, d))
    X = centros[rng.integers(0, grupos, n + consultas)] + 0.6 * rng.normal(size=(n + consultas, d))
    X = normalizar(X).astype(np.float32)
    return X[:n], X[n:]


def exacta(X, q, k):
    return np.argsort(-(X @ q))[:k]


class IVF:
    """Reparte los vectores en celdas (k-means) y solo visita las más cercanas."""

    def __init__(self, X, celdas=80, vueltas=8, semilla=0):
        rng = np.random.default_rng(semilla)
        self.X, self.C = X, X[rng.choice(len(X), celdas, replace=False)].copy()
        for _ in range(vueltas):
            celda = (X @ self.C.T).argmax(1)
            for c in range(celdas):
                if (celda == c).any():
                    self.C[c] = normalizar(X[celda == c].mean(0))
        celda = (X @ self.C.T).argmax(1)
        self.listas = [np.flatnonzero(celda == c) for c in range(celdas)]

    def buscar(self, q, k, sondas=4):
        cerca = np.argsort(-(self.C @ q))[:sondas]
        ids = np.concatenate([self.listas[c] for c in cerca])
        mejores = ids[np.argsort(-(self.X[ids] @ q))[:k]]
        return mejores, len(ids) + len(self.C)


class HNSW:
    """Grafo navegable por capas: arriba autopistas, abajo calles.

    Se entra por la capa más alta, se salta al vecino más parecido hasta no poder
    mejorar y se baja un nivel. Versión simplificada del artículo de 2016.
    """

    def __init__(self, X, M=12, ef=60, semilla=0):
        self.X, self.M, self.ef = X, M, ef
        rng = np.random.default_rng(semilla)
        self.nivel = (-np.log(rng.random(len(X))) / np.log(M)).astype(int)
        self.capas = [dict() for _ in range(self.nivel.max() + 1)]
        self.entrada = None
        self.visitas = 0
        for i in range(len(X)):
            self._insertar(i)

    def _buscar_capa(self, q, entradas, ef, capa):
        """Búsqueda voraz que mantiene los `ef` mejores candidatos."""
        vecinos = self.capas[capa]
        vistos = set(entradas)
        s = [(float(self.X[e] @ q), e) for e in entradas]
        self.visitas += len(s)
        frontera = [(-v, e) for v, e in s]
        heapq.heapify(frontera)
        mejores = list(s)
        heapq.heapify(mejores)  # el peor de los mejores queda arriba
        while frontera:
            v, nodo = heapq.heappop(frontera)
            if len(mejores) >= ef and -v < mejores[0][0]:
                break
            nuevos = [j for j in vecinos[nodo] if j not in vistos]
            if not nuevos:
                continue
            vistos.update(nuevos)
            self.visitas += len(nuevos)
            for j, sj in zip(nuevos, (self.X[nuevos] @ q).tolist()):
                if len(mejores) < ef or sj > mejores[0][0]:
                    heapq.heappush(frontera, (-sj, j))
                    heapq.heappush(mejores, (sj, j))
                    if len(mejores) > ef:
                        heapq.heappop(mejores)
        return [j for _, j in sorted(mejores, reverse=True)]

    def _insertar(self, i):
        nivel = self.nivel[i]
        for c in range(nivel + 1):
            self.capas[c][i] = []
        if self.entrada is None:
            self.entrada = i
            return
        q, actual, tope = self.X[i], [self.entrada], self.nivel[self.entrada]
        for c in range(tope, nivel, -1):
            actual = self._buscar_capa(q, actual, 1, c)
        for c in range(min(tope, nivel), -1, -1):
            actual = self._buscar_capa(q, actual, self.ef, c)
            self.capas[c][i] = self._diversos(i, actual)
            for j in self.capas[c][i]:
                self.capas[c][j].append(i)
                limite = self.M * 2 if c == 0 else self.M
                if len(self.capas[c][j]) > limite:
                    lista = self.capas[c][j]
                    orden = np.argsort(-(self.X[lista] @ self.X[j]))
                    self.capas[c][j] = self._diversos(j, [lista[o] for o in orden], limite)
        if nivel > tope:
            self.entrada = i

    def _diversos(self, i, candidatos, m=None):
        """Evita que todos los vecinos apunten al mismo sitio; si no, el grafo se parte."""
        m = m or self.M
        elegidos = []
        for j in candidatos:
            if len(elegidos) == m:
                break
            if not elegidos or (self.X[elegidos] @ self.X[j]).max() < self.X[i] @ self.X[j]:
                elegidos.append(j)
        for j in candidatos:  # completar huecos con los más cercanos
            if len(elegidos) == m:
                break
            if j not in elegidos:
                elegidos.append(j)
        return elegidos

    def buscar(self, q, k, ef=40):
        self.visitas = 0
        actual = [self.entrada]
        for c in range(self.nivel[self.entrada], 0, -1):
            actual = self._buscar_capa(q, actual, 1, c)
        return np.array(self._buscar_capa(q, actual, max(ef, k), 0)[:k]), self.visitas


def cuantizar_int8(X):
    escala = np.abs(X).max() / 127
    return np.round(X / escala).astype(np.int8), escala


def binarizar(X):
    """Un bit por dimensión: solo importa el signo."""
    return np.packbits(X > 0, axis=1)


def buscar_binario(B, X, q, k, candidatos=100):
    """Filtra con distancia de Hamming y reordena los finalistas con los vectores originales."""
    distancia = np.bitwise_count(B ^ binarizar(q[None])).sum(1)
    ids = np.argsort(distancia, kind="stable")[:candidatos]
    return ids[np.argsort(-(X[ids] @ q))[:k]]


def recall(encontrados, reales) -> float:
    return float(np.mean([len(set(a) & set(b)) / len(b) for a, b in zip(encontrados, reales)]))


def main():
    X, Q = datos()
    k = 10
    reales = [exacta(X, q, k) for q in Q]
    print(f"{len(X)} vectores de {X.shape[1]} dimensiones, k={k}\n")
    print(f"{'índice':<24}{'recall':>8}{'comparaciones':>16}")
    print(f"{'exacta':<24}{1:>8.0%}{len(X):>16}")

    ivf = IVF(X)
    for sondas in (1, 4, 12):
        r = [ivf.buscar(q, k, sondas) for q in Q]
        print(f"{f'IVF, {sondas} sondas':<24}{recall([a for a, _ in r], reales):>8.0%}"
              f"{np.mean([v for _, v in r]):>16.0f}")

    t = time.time()
    hnsw = HNSW(X)
    t = time.time() - t
    for ef in (10, 40, 120):
        r = [hnsw.buscar(q, k, ef) for q in Q]
        print(f"{f'HNSW, ef={ef}':<24}{recall([a for a, _ in r], reales):>8.0%}"
              f"{np.mean([v for _, v in r]):>16.0f}")
    print(f"(construir el grafo en Python: {t:.0f} s)")

    X8, _ = cuantizar_int8(X)
    B = binarizar(X)
    r8 = [exacta(X8.astype(np.float32), q, k) for q in Q]
    print(f"\n{'compresión':<24}{'recall':>8}{'KB':>16}")
    print(f"{'float32':<24}{1:>8.0%}{X.nbytes / 1024:>16.0f}")
    print(f"{'int8':<24}{recall(r8, reales):>8.0%}{X8.nbytes / 1024:>16.0f}")
    for c in (10, 100, 400):
        rb = [buscar_binario(B, X, q, k, c) for q in Q]
        print(f"{f'binario, reordena {c}':<24}{recall(rb, reales):>8.0%}{B.nbytes / 1024:>16.0f}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
