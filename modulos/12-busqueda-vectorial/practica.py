"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "vecinos",
        "titulo": "Encuentra los más cercanos",
        "enunciado": r'''
La búsqueda exacta compara la consulta con todo. Escribe `buscar(X, q, k)`: los números de fila de los `k` vectores de `X` que más se parecen a `q`, de más a menos. Todos miden ya 1, así que el producto escalar es el parecido.
''',
        "pista": r'''
`X @ q` calcula todos los parecidos de golpe. `np.argsort` ordena de menor a mayor, así que cámbiales el signo.
''',
        "inicial": r'''
import numpy as np

def buscar(X, q, k):
    ...

X = np.array([[1.0, 0.0], [0.0, 1.0], [0.8, 0.6], [-1.0, 0.0]])
print(buscar(X, np.array([1.0, 0.0]), 2))
''',
        "solucion": r'''
import numpy as np

def buscar(X, q, k):
    return np.argsort(-(X @ q))[:k]

X = np.array([[1.0, 0.0], [0.0, 1.0], [0.8, 0.6], [-1.0, 0.0]])
print(buscar(X, np.array([1.0, 0.0]), 2))
''',
        "pruebas": [
            ('El primero es el más parecido',
             'X = np.array([[1., 0.], [0., 1.], [.8, .6], [-1., 0.]]); igual(list(buscar(X, np.array([1., 0.]), 2)), [0, 2])'),
            ('El opuesto queda el último',
             'X = np.array([[1., 0.], [0., 1.], [.8, .6], [-1., 0.]]); igual(list(buscar(X, np.array([1., 0.]), 4)), [0, 2, 1, 3])'),
            ('Devuelve k resultados',
             'igual(len(buscar(np.eye(6), np.ones(6), 3)), 3)'),
        ],
    },
    {
        "id": "recall",
        "titulo": "Cuánto se pierde un índice",
        "enunciado": r'''
Un índice rápido no mira todo, así que a veces se deja alguno. El *recall* dice qué parte de los vecinos de verdad ha encontrado. Escribe `recall(encontrados, reales)`. Cada uno es una lista con una lista de números por consulta; el resultado es la media de todas.
''',
        "pista": r'''
`set(a) & set(b)` da los que están en los dos. El orden no importa.
''',
        "inicial": r'''
import numpy as np

def recall(encontrados, reales):
    ...

print(recall([[1, 2, 3], [4, 5, 6]], [[3, 2, 1], [4, 5, 9]]))
''',
        "solucion": r'''
import numpy as np

def recall(encontrados, reales):
    partes = [len(set(e) & set(r)) / len(r) for e, r in zip(encontrados, reales)]
    return np.mean(partes)

print(recall([[1, 2, 3], [4, 5, 6]], [[3, 2, 1], [4, 5, 9]]))
''',
        "pruebas": [
            ('Encontrarlos todos en otro orden da 1',
             'igual(recall([[1, 2, 3]], [[3, 1, 2]]), 1)'),
            ('No encontrar ninguno da 0',
             'igual(recall([[1, 2]], [[8, 9]]), 0)'),
            ('Es la media de las consultas',
             'igual(recall([[1, 2], [3, 4]], [[1, 2], [3, 9]]), .75)'),
            ('Divide entre los que había que encontrar',
             'igual(recall([[1]], [[1, 2, 3, 4]]), .25)'),
        ],
    },
]
