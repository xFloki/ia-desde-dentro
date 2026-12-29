"""Árboles, bosques y potenciación: lo primero que hay que probar con una tabla."""

import sys
import time

import numpy as np

from minia import MLP, Adam, Tensor

COLUMNAS = ("visitas al mes", "meses de alta", "edad", "distancia", "cuota", "clases en grupo", "día de alta", "número de taquilla")


def gimnasio(rng, n):
    """¿Quién seguirá abonado dentro de un año? Las dos últimas columnas no tienen nada que ver."""
    visitas, meses = rng.gamma(2, 3, n), rng.gamma(1.5, 10, n)
    edad, distancia = rng.uniform(16, 75, n), rng.gamma(2, 2, n)
    cuota, clases = rng.choice([25, 35, 50], n), rng.random(n) < 0.35
    ganas = np.where(visitas > 4, 1.2, -1.4) + np.where(meses > 12, 0.9, -0.3)  # hay escalones,
    ganas += np.where((edad < 26) & (cuota > 30), -1.6, 0) + np.where(clases & (visitas > 2), 1.2, 0)  # y mezclas
    ganas -= 0.25 * np.maximum(distancia - 4, 0)
    X = np.stack([visitas, meses, edad, distancia, cuota, clases, rng.integers(1, 32, n), rng.integers(1, 400, n)], 1)
    return X, (rng.random(n) < 1 / (1 + np.exp(-1.6 * ganas))).astype(float)


# --- un árbol -----------------------------------------------------------------------------------------
class Arbol:
    """Pregunta, parte en dos y repite. Cada hoja contesta la media de los casos que le tocaron."""

    def __init__(self, profundo=4, minimo=5, columnas=None, rng=None):
        self.profundo, self.minimo, self.columnas, self.rng = profundo, minimo, columnas, rng

    def ajustar(self, X, y, valor_hoja=np.mean):
        self.valor_hoja, self.mejora = valor_hoja, np.zeros(X.shape[1])
        self.raiz = self._crecer(X, y, np.arange(len(y)), self.profundo)
        return self

    def _mejor_corte(self, X, y):
        """Prueba todos los cortes de todas las columnas. Gana el que deja dos grupos más parecidos por dentro."""
        n, mejor = len(y), (1e-9, None, None)
        columnas = np.arange(X.shape[1])
        if self.columnas:
            columnas = self.rng.choice(columnas, self.columnas, replace=False)
        for c in columnas:
            orden = np.argsort(X[:, c], kind="stable")
            v, suma = X[orden, c], np.cumsum(y[orden])
            k = np.arange(1, n)  # cuántos van a la izquierda
            # Cuánto baja el error cuadrático al cortar. Con sumas acumuladas sale de una pasada.
            gana = suma[:-1] ** 2 / k + (suma[-1] - suma[:-1]) ** 2 / (n - k) - suma[-1] ** 2 / n
            gana[(v[1:] == v[:-1]) | (k < self.minimo) | (n - k < self.minimo)] = 0
            i = int(gana.argmax())
            if gana[i] > mejor[0]:
                mejor = (gana[i], c, (v[i] + v[i + 1]) / 2)
        return mejor

    def _crecer(self, X, y, quien, queda):
        if queda == 0 or len(quien) < 2 * self.minimo:
            return self.valor_hoja(y[quien]), len(quien)
        gana, c, corte = self._mejor_corte(X[quien], y[quien])
        if c is None:
            return self.valor_hoja(y[quien]), len(quien)
        self.mejora[c] += gana
        izq = X[quien, c] <= corte
        return c, corte, self._crecer(X, y, quien[izq], queda - 1), self._crecer(X, y, quien[~izq], queda - 1)

    def predecir(self, X) -> np.ndarray:
        salida = np.zeros(len(X))

        def bajar(nodo, quien):
            if len(nodo) == 2:
                salida[quien] = nodo[0]
                return
            c, corte, izq, der = nodo
            si = X[quien, c] <= corte
            bajar(izq, quien[si])
            bajar(der, quien[~si])

        bajar(self.raiz, np.arange(len(X)))
        return salida

    def texto(self, nombres, nodo=None, sangria="") -> str:
        nodo = nodo or self.raiz
        if len(nodo) == 2:
            return f"→ sigue el {nodo[0]:.0%} ({nodo[1]} personas)"
        c, corte, *ramas = nodo
        return f"¿{nombres[c]} ≤ {corte:.1f}?" + "".join(
            f"\n{sangria}   {si}  {self.texto(nombres, rama, sangria + '       ')}" for si, rama in zip(("sí", "no"), ramas))


# --- muchos árboles ------------------------------------------------------------------------------------------
class Bosque:
    """Cada árbol ve una muestra distinta y elige entre unas pocas columnas. Se promedian."""

    def __init__(self, cuantos=100, profundo=12, columnas=3, semilla=0):
        self.cuantos, self.profundo, self.columnas, self.rng = cuantos, profundo, columnas, np.random.default_rng(semilla)

    def ajustar(self, X, y):
        self.arboles = []
        for _ in range(self.cuantos):
            i = self.rng.integers(0, len(y), len(y))  # con repetición: a cada uno le falta un tercio de los casos
            self.arboles.append(Arbol(self.profundo, 3, self.columnas, self.rng).ajustar(X[i], y[i]))
        return self

    def predecir(self, X):
        return np.mean([a.predecir(X) for a in self.arboles], 0)


class Potenciacion:
    """Árboles en fila: cada uno aprende el error que dejaron los anteriores, y corrige solo un poco."""

    def __init__(self, cuantos=150, profundo=3, ritmo=0.1):
        self.cuantos, self.profundo, self.ritmo = cuantos, profundo, ritmo

    def ajustar(self, X, y, X_vigila=None, y_vigila=None):
        self.base = np.log(y.mean() / (1 - y.mean()))
        self.arboles, self.curva, F = [], [], np.full(len(y), self.base)
        G = None if X_vigila is None else np.full(len(y_vigila), self.base)
        for _ in range(self.cuantos):
            p = 1 / (1 + np.exp(-F))
            a = Arbol(self.profundo, 10).ajustar(X, y - p)  # lo que falta por explicar es el gradiente
            F += 4 * self.ritmo * a.predecir(X)  # 4 compensa la pendiente máxima de la sigmoide
            self.arboles.append(a)
            if G is not None:
                G += 4 * self.ritmo * a.predecir(X_vigila)
                self.curva.append((perdida(1 / (1 + np.exp(-F)), y), perdida(1 / (1 + np.exp(-G)), y_vigila)))
        return self

    def predecir(self, X):
        return 1 / (1 + np.exp(-self.base - 4 * self.ritmo * sum(a.predecir(X) for a in self.arboles)))


# --- los rivales --------------------------------------------------------------------------------------------------
class Red:
    """La red del módulo 2. Con capas=() es una regresión logística."""

    def __init__(self, capas=(32, 32), pasos=600):
        self.capas, self.pasos = capas, pasos

    def ajustar(self, X, y):
        rng = np.random.default_rng(0)
        self.m, self.s = X.mean(0), X.std(0)
        self.red = MLP([X.shape[1], *self.capas, 1], rng)
        opt, Z = Adam(self.red.parametros(), lr=5e-3, decaimiento=2e-2), ((X - self.m) / self.s).astype(np.float32)
        for _ in range(self.pasos):
            i = rng.integers(0, len(y), 64)
            p, t = self.red(Tensor(Z[i])).sigmoide(), y[i, None].astype(np.float32)
            (-((p * t + (1 - p) * (1 - t) + 1e-7).log().mean())).backward()
            opt.paso()
        return self

    def predecir(self, X):
        return self.red(Tensor(((X - self.m) / self.s).astype(np.float32))).sigmoide().datos[:, 0]


def perdida(p, y):
    p = np.clip(p, 1e-6, 1 - 1e-6)
    return float(-(y * np.log(p) + (1 - y) * np.log(1 - p)).mean())


def acierto(p, y):
    return float(((p > 0.5) == y).mean())


def permutar(modelo, X, y, rng):
    """¿Cuánto se pierde al barajar una columna? Si no se pierde nada, no la usa."""
    base, salida = perdida(modelo.predecir(X), y), []
    for c in range(X.shape[1]):
        Z = X.copy()
        Z[:, c] = rng.permutation(Z[:, c])
        salida.append(perdida(modelo.predecir(Z), y) - base)
    return np.array(salida)


def main():
    rng = np.random.default_rng(0)
    X, y = gimnasio(rng, 1000)
    Xp, yp = gimnasio(rng, 5000)
    print(f"1.000 abonados de un gimnasio inventado; sigue el {y.mean():.0%}. Se examina con otros 5.000.\n")
    print(Arbol(2).ajustar(X, y).texto(COLUMNAS), "\n")

    modelos = {"regresión logística": Red(()), "árbol de 3 preguntas": Arbol(3), "árbol sin límite": Arbol(30, 1),
               "bosque de 100 árboles": Bosque(), "potenciación, 60 árboles": Potenciacion(60), "red neuronal 32-32": Red()}
    print(f"{'':<28}{'entrenamiento':>14}{'examen':>9}{'pérdida':>10}{'segundos':>10}")
    for nombre, m in modelos.items():
        t = time.time()
        m.ajustar(X, y)
        p = m.predecir(Xp)
        print(f"{nombre:<28}{acierto(m.predecir(X), y):>14.1%}{acierto(p, yp):>9.1%}{perdida(p, yp):>10.3f}{time.time() - t:>10.1f}")

    print("\nPotenciación: más árboles no siempre es mejor (pérdida)")
    curva = Potenciacion(300).ajustar(X, y, Xp, yp).curva
    for k in (10, 30, 60, 100, 300):
        print(f"   {k:>3} árboles   entrenamiento {curva[k - 1][0]:.3f}   examen {curva[k - 1][1]:.3f}")

    print("\n¿Qué columnas importan? Dos formas de preguntarlo al árbol sin límite y una al bosque")
    dentro = modelos["árbol sin límite"].mejora
    fuera = permutar(modelos["bosque de 100 árboles"], Xp, yp, rng)
    print(f"{'':<22}{'lo que dice el árbol':>22}{'al barajarla, bosque':>24}")
    for c in np.argsort(-fuera):
        print(f"{COLUMNAS[c]:<22}{dentro[c] / dentro.sum():>22.0%}{fuera[c]:>+24.3f}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
