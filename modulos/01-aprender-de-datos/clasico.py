"""Aprendizaje clásico: árboles, boosting, k-medias y PCA. En tablas aún es la primera opción."""

import sys

import numpy as np

from minia import MLP, Adam, Tensor


class Arbol:
    """Árbol de regresión: parte los datos por la pregunta que más reduce el error."""

    def __init__(self, profundidad=3, minimo=5):
        self.profundidad, self.minimo = profundidad, minimo

    def ajustar(self, X, y):
        self.raiz = self._crecer(X, y, self.profundidad)
        return self

    def _crecer(self, X, y, quedan):
        hoja = float(y.mean())
        if quedan == 0 or len(y) < 2 * self.minimo:
            return hoja
        mejor = (((y - hoja) ** 2).sum() - 1e-9, None, None)
        n = np.arange(1, len(y))
        for c in range(X.shape[1]):
            orden = np.argsort(X[:, c], kind="stable")
            x, v = X[orden, c], y[orden]
            suma, cuad = v.cumsum()[:-1], (v**2).cumsum()[:-1]
            error = (cuad - suma**2 / n) + ((v**2).sum() - cuad - (v.sum() - suma) ** 2 / (len(y) - n))
            error[(x[1:] == x[:-1]) | (n < self.minimo) | (len(y) - n < self.minimo)] = np.inf
            i = int(error.argmin())
            if error[i] < mejor[0]:
                mejor = (error[i], c, (x[i] + x[i + 1]) / 2)
        _, c, umbral = mejor
        if c is None:
            return hoja
        izq = X[:, c] <= umbral
        return (c, umbral, self._crecer(X[izq], y[izq], quedan - 1),
                self._crecer(X[~izq], y[~izq], quedan - 1))

    def predecir(self, X):
        def bajar(nodo, filas):
            if not isinstance(nodo, tuple):
                salida[filas] = nodo
                return
            c, umbral, izq, der = nodo
            lado = X[filas, c] <= umbral
            bajar(izq, filas[lado])
            bajar(der, filas[~lado])

        salida = np.zeros(len(X))
        bajar(self.raiz, np.arange(len(X)))
        return salida

    def explicar(self, nombres, nodo=None, sangria="   "):
        nodo = self.raiz if nodo is None else nodo
        if not isinstance(nodo, tuple):
            return f"{sangria}-> {nodo:.1f}\n"
        c, umbral, izq, der = nodo
        return (f"{sangria}¿{nombres[c]} <= {umbral:.2f}?\n" + self.explicar(nombres, izq, sangria + "   ")
                + f"{sangria}si no:\n" + self.explicar(nombres, der, sangria + "   "))


class Boosting:
    """Cada árbol nuevo aprende el error que dejan los anteriores."""

    def __init__(self, arboles=120, lr=0.1, profundidad=3):
        self.n, self.lr, self.profundidad = arboles, lr, profundidad

    def ajustar(self, X, y):
        self.base, self.arboles = y.mean(), []
        p = np.full(len(y), self.base)
        for _ in range(self.n):
            a = Arbol(self.profundidad).ajustar(X, y - p)
            p += self.lr * a.predecir(X)
            self.arboles.append(a)
        return self

    def predecir(self, X):
        return self.base + self.lr * sum(a.predecir(X) for a in self.arboles)


def alquileres(n, rng, inutiles=0):
    """Tabla con saltos y reglas, como tantas del mundo real, y columnas que no aportan nada."""
    m2, planta, centro = rng.uniform(25, 140, n), rng.integers(0, 8, n), rng.uniform(0, 12, n)
    ascensor = rng.integers(0, 2, n)
    y = 300 + 6 * m2 + 350 * (centro < 3) - 60 * planta * (1 - ascensor) + rng.normal(0, 60, n)
    X = np.column_stack([m2, planta, centro, ascensor, rng.normal(size=(n, inutiles))])
    return X, y


def red(X, y, rng, pasos=1500):
    media, desv = X.mean(0), X.std(0)
    my, sy = y.mean(), y.std()
    m = MLP([X.shape[1], 64, 64, 1], rng, "relu")
    opt = Adam(m.parametros(), lr=2e-3, decaimiento=0.01)
    Xn, yn = (X - media) / desv, ((y - my) / sy)[:, None]
    for _ in range(pasos):
        i = rng.integers(0, len(y), 128)
        ((m(Tensor(Xn[i])) - yn[i]) ** 2).mean().backward()
        opt.paso()
    return lambda Z: m(Tensor((Z - media) / desv)).datos[:, 0] * sy + my


def k_medias(X, k, rng, vueltas=20):
    C = X[rng.choice(len(X), k, replace=False)]
    for _ in range(vueltas):
        grupo = ((X[:, None] - C) ** 2).sum(-1).argmin(1)
        C = np.array([X[grupo == j].mean(0) if (grupo == j).any() else C[j] for j in range(k)])
    return grupo, C


def pca(X, k):
    """Las k direcciones en las que los datos más varían."""
    _, S, V = np.linalg.svd(X - X.mean(0), full_matrices=False)
    return (X - X.mean(0)) @ V[:k].T, float((S[:k] ** 2).sum() / (S**2).sum())


def main():
    rng = np.random.default_rng(0)
    X, y = alquileres(600, rng)
    print("1) Un árbol se puede leer entero")
    print(Arbol(2).ajustar(X, y).explicar(["m²", "planta", "km al centro", "ascensor"]))

    print("2) Predecir alquileres: error medio en euros (el ruido inevitable es de unos 48)")
    print(f"   {'columnas inútiles':>18}{'un árbol':>10}{'boosting':>10}{'red neuronal':>14}")
    for inutiles in (0, 10, 40):
        X, y = alquileres(600, rng, inutiles)
        Xp, yp = alquileres(2000, rng, inutiles)
        modelos = Arbol(5).ajustar(X, y).predecir, Boosting().ajustar(X, y).predecir, red(X, y, rng)
        a, b, c = (np.abs(f(Xp) - yp).mean() for f in modelos)
        print(f"   {inutiles:>18}{a:>10.0f}{b:>10.0f}{c:>14.0f}")

    print("\n3) Sin etiquetas: tres grupos escondidos en 20 dimensiones")
    centros = rng.normal(0, 2, (3, 20))
    real = rng.integers(0, 3, 400)
    Z = centros[real] + rng.normal(size=(400, 20))
    grupo, _ = k_medias(Z, 3, rng)
    pureza = sum(np.bincount(real[grupo == g]).max() for g in np.unique(grupo)) / len(real)
    _, varianza = pca(Z, 2)
    print(f"   k-medias acierta el grupo del {pureza:.0%} de los puntos")
    print(f"   PCA: 2 de las 20 dimensiones conservan el {varianza:.0%} de la variación")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
