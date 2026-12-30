"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "porcentajes",
        "titulo": "De notas a porcentajes",
        "enunciado": r'''
Escribe `porcentajes(notas)`, el softmax: recibe una lista de notas y devuelve números positivos que suman 1. Calcula la exponencial de cada nota y divide entre la suma de todas.
''',
        "pista": r'''
`np.exp(notas)` hace la exponencial de todas a la vez. Con notas enormes se sale de escala: resta antes la mayor, `notas - notas.max()`. El resultado no cambia, porque solo importan las diferencias.
''',
        "inicial": r'''
import numpy as np

def porcentajes(notas):
    ...

print(porcentajes(np.array([0.0, -0.9, 0.9])))
''',
        "solucion": r'''
import numpy as np

def porcentajes(notas):
    e = np.exp(notas - notas.max())
    return e / e.sum()

print(porcentajes(np.array([0.0, -0.9, 0.9])))
''',
        "pruebas": [
            ('Con notas iguales, a partes iguales',
             'igual(porcentajes(np.array([2., 2., 2., 2.])), np.full(4, 0.25))'),
            ('Una ventaja de log(3) es ganar por tres a uno',
             'igual(porcentajes(np.array([np.log(3.), 0.])), np.array([0.75, 0.25]))'),
            ('Aguanta notas enormes',
             'igual(porcentajes(np.array([1000., 1000., 0.])), np.array([0.5, 0.5, 0.]))'),
        ],
    },
    {
        "id": "confusiones",
        "titulo": "Con qué se confunde",
        "enunciado": r'''
Escribe `confusiones(real, dicho, n)`: una tabla de `n` × `n` donde la fila es lo que era, la columna lo que dijo, y en cada casilla pone cuántas veces pasó. Las opciones son números del 0 al `n - 1`.
''',
        "pista": r'''
Recorre las dos listas a la vez con `zip(real, dicho)` y suma 1 en `tabla[r, d]`. Ojo con el orden: primero lo que era.
''',
        "inicial": r'''
import numpy as np

def confusiones(real, dicho, n):
    tabla = np.zeros((n, n), int)
    # Suma 1 en la casilla que toca, por cada ejemplo.
    ...
    return tabla

print(confusiones([0, 0, 1, 2], [0, 1, 1, 0], 3))
''',
        "solucion": r'''
import numpy as np

def confusiones(real, dicho, n):
    tabla = np.zeros((n, n), int)
    for r, d in zip(real, dicho):
        tabla[r, d] += 1
    return tabla

print(confusiones([0, 0, 1, 2], [0, 1, 1, 0], 3))
''',
        "pruebas": [
            ('Si acierta todo, solo cuenta la diagonal',
             'igual(confusiones([0, 1, 1], [0, 1, 1], 2), np.array([[1, 0], [0, 2]]))'),
            ('La fila es lo que era y la columna lo que dijo',
             'igual(confusiones([0, 0, 2], [1, 1, 0], 3), np.array([[0, 2, 0], [0, 0, 0], [1, 0, 0]]))'),
        ],
    },
]
