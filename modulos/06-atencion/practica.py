"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "softmax",
        "titulo": "De notas a porcentajes",
        "enunciado": r'''
La softmax convierte unas notas cualesquiera en probabilidades: todas positivas y que suman 1. Escribe `softmax(z)` para que trabaje sobre la última dimensión y aguante notas de 1.000 sin desbordarse.
''',
        "pista": r'''
Resta el máximo antes de la exponencial: el resultado es el mismo y nada se desborda. Con `axis=-1, keepdims=True` funciona con vectores y con matrices.
''',
        "inicial": r'''
import numpy as np

def softmax(z):
    ...

print(softmax(np.array([1.0, 2.0, 3.0])))
print(softmax(np.array([1000.0, 1001.0])))
''',
        "solucion": r'''
import numpy as np

def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

print(softmax(np.array([1.0, 2.0, 3.0])))
print(softmax(np.array([1000.0, 1001.0])))
''',
        "pruebas": [
            ('Notas iguales dan probabilidades iguales',
             'igual(softmax(np.zeros(4)), np.full(4, .25))'),
            ('Un punto más multiplica la probabilidad por e',
             'p = softmax(np.array([1., 2.])); igual(p[1] / p[0], np.e)'),
            ('Aguanta notas de 1.000',
             'igual(softmax(np.array([1000., 1000.])), np.array([.5, .5]))'),
            ('En una matriz, cada fila suma 1',
             'igual(softmax(np.array([[1., 5., 2.], [0., 0., 9.]])).sum(axis=-1), np.ones(2))'),
        ],
    },
    {
        "id": "atencion",
        "titulo": "La atención, en cuatro líneas",
        "enunciado": r'''
Escribe `atencion(Q, K, V)`. Cada consulta compara con todas las claves, convierte los parecidos en pesos y mezcla los valores con ellos:

$$\text{softmax}\!\left(\frac{QK^\top}{\sqrt{d}}\right)V$$

Con `causal=True`, una palabra no puede mirar a las que vienen después. La función `softmax` ya está hecha.
''',
        "pista": r'''
`np.triu(np.ones((n, n)), 1)` marca con unos las casillas por encima de la diagonal, que son el futuro. Pon ahí un número muy negativo, como `-1e9`, antes de la softmax.
''',
        "inicial": r'''
import numpy as np

def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def atencion(Q, K, V, causal=False):
    ...

X = np.eye(3) * 4
print(atencion(X, X, np.array([[10.0], [20.0], [30.0]])))
''',
        "solucion": r'''
import numpy as np

def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def atencion(Q, K, V, causal=False):
    notas = Q @ K.T / np.sqrt(K.shape[-1])
    if causal:
        futuro = np.triu(np.ones(notas.shape), 1) == 1
        notas = np.where(futuro, -1e9, notas)
    return softmax(notas) @ V

X = np.eye(3) * 4
print(atencion(X, X, np.array([[10.0], [20.0], [30.0]])))
''',
        "pruebas": [
            ('Si todo se parece igual, sale la media de los valores',
             'igual(atencion(np.zeros((1, 2)), np.ones((2, 2)), np.array([[2.], [4.]])), np.array([[3.]]))'),
            ('Divide entre la raíz de d',
             'q = np.array([[1., 0., 0., 0.]]); k = np.array([[2., 0., 0., 0.], [0., 0., 0., 0.]]); igual(atencion(q, k, np.array([[1.], [0.]])), np.array([[np.e / (1 + np.e)]]))'),
            ('Con la máscara, la primera palabra solo se ve a sí misma',
             'X = np.ones((3, 2)); igual(atencion(X, X, np.array([[1.], [2.], [3.]]), causal=True), np.array([[1.], [1.5], [2.]]))'),
            ('Sin la máscara, ve todas',
             'X = np.ones((3, 2)); igual(atencion(X, X, np.array([[1.], [2.], [3.]])), np.array([[2.], [2.], [2.]]))'),
        ],
    },
]
