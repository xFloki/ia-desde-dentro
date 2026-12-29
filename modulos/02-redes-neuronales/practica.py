"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "neurona",
        "titulo": "Una capa de neuronas",
        "enunciado": r'''
Una capa multiplica las entradas por sus pesos, suma el sesgo y pasa el resultado por una función que no sea una recta. Escribe `capa(X, W, b)` con ReLU: los negativos se quedan en 0.

`X` tiene una fila por ejemplo y `W` una columna por neurona.
''',
        "pista": r'''
El producto de matrices se escribe con `@`. Para la ReLU sirve `np.maximum(0, z)`.
''',
        "inicial": r'''
import numpy as np

def capa(X, W, b):
    ...

X = np.array([[1.0, 2.0], [3.0, -1.0]])
W = np.array([[1.0, -1.0, 0.5], [0.5, 1.0, 0.0]])
b = np.array([0.0, 0.0, 1.0])
print(capa(X, W, b))
''',
        "solucion": r'''
import numpy as np

def capa(X, W, b):
    return np.maximum(0, X @ W + b)

X = np.array([[1.0, 2.0], [3.0, -1.0]])
W = np.array([[1.0, -1.0, 0.5], [0.5, 1.0, 0.0]])
b = np.array([0.0, 0.0, 1.0])
print(capa(X, W, b))
''',
        "pruebas": [
            ('Devuelve una fila por ejemplo y una columna por neurona',
             'igual(np.shape(capa(np.ones((5, 2)), np.ones((2, 3)), np.zeros(3))), (5, 3))'),
            ('Los negativos se quedan en 0',
             'igual(capa(np.array([[1., 2.]]), np.array([[-1.], [-1.]]), np.array([0.])), np.array([[0.]]))'),
            ('Suma el sesgo antes de la ReLU',
             'igual(capa(np.array([[1.]]), np.array([[-3.]]), np.array([5.])), np.array([[2.]]))'),
        ],
    },
    {
        "id": "gradiente",
        "titulo": "Comprueba un gradiente",
        "enunciado": r'''
¿Cómo sabes que una derivada está bien? Mueves cada número un poquito y miras cuánto cambia el resultado. Escribe `gradiente(f, x)`, que hace eso con cada posición de `x`:

$$\frac{f(x + \epsilon) - f(x - \epsilon)}{2\epsilon}$$
''',
        "pista": r'''
Recorre las posiciones con `for i in range(len(x))`. Trabaja sobre `x.copy()`: si cambias `x`, las siguientes cuentas salen mal.
''',
        "inicial": r'''
import numpy as np

def gradiente(f, x, eps=1e-5):
    g = np.zeros_like(x)
    for i in range(len(x)):
        ...
    return g

# La derivada de la suma de cuadrados es 2x.
print(gradiente(lambda v: np.sum(v ** 2), np.array([1.0, -2.0, 3.0])))
''',
        "solucion": r'''
import numpy as np

def gradiente(f, x, eps=1e-5):
    g = np.zeros_like(x)
    for i in range(len(x)):
        mas, menos = x.copy(), x.copy()
        mas[i] += eps
        menos[i] -= eps
        g[i] = (f(mas) - f(menos)) / (2 * eps)
    return g

# La derivada de la suma de cuadrados es 2x.
print(gradiente(lambda v: np.sum(v ** 2), np.array([1.0, -2.0, 3.0])))
''',
        "pruebas": [
            ('La derivada de la suma de cuadrados es 2x',
             'igual(gradiente(lambda v: np.sum(v ** 2), np.array([1., -2., 3.])), np.array([2., -4., 6.]), 1e-4)'),
            ('La del seno es el coseno',
             'x = np.array([0., 1., 2.]); igual(gradiente(lambda v: np.sum(np.sin(v)), x), np.cos(x), 1e-4)'),
            ('No cambia la x que recibe',
             'x = np.array([1., 2.]); gradiente(lambda v: np.sum(v), x); igual(x, np.array([1., 2.]))'),
        ],
    },
]
