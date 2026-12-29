"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "corte",
        "titulo": "La mejor pregunta",
        "enunciado": r'''
Un árbol busca la pregunta que mejor separa. Para una columna de números `x` y una respuesta `y` de ceros y unos, prueba a cortar por cada valor: `x <= corte` a un lado y el resto al otro. La mezcla de un lado es `2 * p * (1 - p)`, con `p` la parte de unos. Escribe `mejor_corte(x, y)`, que devuelve el corte con menos mezcla media, contando cada lado según cuántos tiene.
''',
        "pista": r'''
Los cortes posibles son `np.unique(x)[:-1]`: con el mayor no quedaría nadie al otro lado. Si `izq = x <= corte`, entonces `y[izq]` y `y[~izq]` son los dos lados.
''',
        "inicial": r'''
import numpy as np

def mezcla(y):
    p = np.mean(y)
    return 2 * p * (1 - p)

def mejor_corte(x, y):
    ...

visitas = np.array([1, 2, 3, 8, 9, 12])
sigue = np.array([0, 0, 0, 1, 1, 1])
print(mejor_corte(visitas, sigue))
''',
        "solucion": r'''
import numpy as np

def mezcla(y):
    p = np.mean(y)
    return 2 * p * (1 - p)

def mejor_corte(x, y):
    def nota(corte):
        izq = x <= corte
        return np.mean(izq) * mezcla(y[izq]) + np.mean(~izq) * mezcla(y[~izq])
    return min(np.unique(x)[:-1], key=nota)

visitas = np.array([1, 2, 3, 8, 9, 12])
sigue = np.array([0, 0, 0, 1, 1, 1])
print(mejor_corte(visitas, sigue))
''',
        "pruebas": [
            ('Encuentra el corte que separa del todo',
             'igual(int(mejor_corte(np.array([1, 2, 3, 8, 9, 12]), np.array([0, 0, 0, 1, 1, 1]))), 3)'),
            ('Los datos pueden venir desordenados',
             'igual(int(mejor_corte(np.array([9, 1, 8, 2]), np.array([1, 0, 1, 0]))), 2)'),
            ('Pesa cada lado por su tamaño',
             'igual(int(mejor_corte(np.arange(10), np.array([1, 0, 0, 0, 0, 1, 1, 1, 1, 1]))), 4)'),
        ],
    },
    {
        "id": "permutar",
        "titulo": "¿Qué columna importa?",
        "enunciado": r'''
Para saber si un modelo usa una columna, barájala: si el acierto baja, la usaba. Escribe `importancia(predecir, X, y, rng)`, que devuelve cuánto baja el acierto al barajar cada columna. `predecir(X)` da una respuesta por fila.
''',
        "pista": r'''
Trabaja sobre `X.copy()` y baraja con `rng.permutation(X[:, j])`. El acierto es `np.mean(predecir(X) == y)`.
''',
        "inicial": r'''
import numpy as np

def importancia(predecir, X, y, rng):
    ...

rng = np.random.default_rng(0)
X = rng.normal(size=(500, 3))
y = X[:, 1] > 0  # solo importa la columna del medio
print(importancia(lambda X: X[:, 1] > 0, X, y, rng))
''',
        "solucion": r'''
import numpy as np

def importancia(predecir, X, y, rng):
    entero = np.mean(predecir(X) == y)
    bajadas = []
    for j in range(X.shape[1]):
        barajada = X.copy()
        barajada[:, j] = rng.permutation(X[:, j])
        bajadas.append(entero - np.mean(predecir(barajada) == y))
    return np.array(bajadas)

rng = np.random.default_rng(0)
X = rng.normal(size=(500, 3))
y = X[:, 1] > 0  # solo importa la columna del medio
print(importancia(lambda X: X[:, 1] > 0, X, y, rng))
''',
        "pruebas": [
            ('Una columna que el modelo no mira vale 0',
             'r = np.random.default_rng(1); X = r.normal(size=(400, 3)); d = importancia(lambda X: X[:, 1] > 0, X, X[:, 1] > 0, r); igual((d[0], d[2]), (0., 0.))'),
            ('La que usa baja el acierto a la mitad',
             'r = np.random.default_rng(1); X = r.normal(size=(2000, 2)); d = importancia(lambda X: X[:, 1] > 0, X, X[:, 1] > 0, r); assert .42 < d[1] < .58'),
            ('No estropea los datos',
             'r = np.random.default_rng(1); X = r.normal(size=(50, 2)); antes = X.copy(); importancia(lambda X: X[:, 0] > 0, X, X[:, 0] > 0, r); igual(X, antes)'),
        ],
    },
]
