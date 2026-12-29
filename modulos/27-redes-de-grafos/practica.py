"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "mensajes",
        "titulo": "Pregunta a los vecinos",
        "enunciado": r'''
En una red de grafos, cada nodo mezcla sus datos con los de sus vecinos. Escribe `mezclar(A, X)`: el nuevo dato de cada nodo es la media del suyo y los de sus vecinos. `A[i, j]` vale 1 si `i` y `j` están unidos, y `X` tiene una fila por nodo.
''',
        "pista": r'''
Suma la identidad para que cada nodo se cuente a sí mismo: `M = A + np.eye(len(A))`. Divide cada fila entre su suma y multiplica por `X`.
''',
        "inicial": r'''
import numpy as np

def mezclar(A, X):
    ...

# Tres nodos en fila: 0 — 1 — 2
A = np.array([[0, 1, 0], [1, 0, 1], [0, 1, 0]])
X = np.array([[9.0], [0.0], [0.0]])
print(mezclar(A, X))
''',
        "solucion": r'''
import numpy as np

def mezclar(A, X):
    M = A + np.eye(len(A))
    return M @ X / M.sum(axis=1, keepdims=True)

# Tres nodos en fila: 0 — 1 — 2
A = np.array([[0, 1, 0], [1, 0, 1], [0, 1, 0]])
X = np.array([[9.0], [0.0], [0.0]])
print(mezclar(A, X))
''',
        "pruebas": [
            ('En la fila de tres, el dato llega al vecino',
             'igual(mezclar(np.array([[0, 1, 0], [1, 0, 1], [0, 1, 0]]), np.array([[9.], [0.], [0.]])), np.array([[4.5], [3.], [0.]]))'),
            ('Un nodo suelto se queda como está',
             'igual(mezclar(np.zeros((2, 2)), np.array([[1., 2.], [3., 4.]])), np.array([[1., 2.], [3., 4.]]))'),
            ('Si todos dicen lo mismo, nada cambia',
             'igual(mezclar(np.ones((4, 4)) - np.eye(4), np.full((4, 2), 7.)), np.full((4, 2), 7.))'),
        ],
    },
    {
        "id": "contagio",
        "titulo": "Etiquetas que se contagian",
        "enunciado": r'''
Conoces el tema de unos pocos artículos y quieres adivinar el resto por sus citas. Escribe `contagiar(A, conocidas, temas, vueltas)`. `conocidas` va de nodo a tema. Empieza con una tabla de ceros, nodos × temas, con un 1 donde ya lo sabes. En cada vuelta, cada nodo se queda con la media de sus vecinos y después se vuelven a poner las conocidas. Devuelve el tema más votado de cada nodo.
''',
        "pista": r'''
La media de los vecinos es `A @ F / A.sum(axis=1, keepdims=True)`. Para reponer una conocida, pon su fila a 0 y su tema a 1.
''',
        "inicial": r'''
import numpy as np

def contagiar(A, conocidas, temas, vueltas=20):
    F = np.zeros((len(A), temas))
    ...
    return F.argmax(axis=1)

# Seis nodos en fila. Solo se sabe el tema de los dos extremos.
A = np.zeros((6, 6))
for i in range(5):
    A[i, i + 1] = A[i + 1, i] = 1
print(contagiar(A, {0: 0, 5: 1}, 2))
''',
        "solucion": r'''
import numpy as np

def contagiar(A, conocidas, temas, vueltas=20):
    F = np.zeros((len(A), temas))
    for vuelta in range(vueltas + 1):
        if vuelta:
            F = A @ F / A.sum(axis=1, keepdims=True)
        for nodo, tema in conocidas.items():
            F[nodo] = 0
            F[nodo, tema] = 1
    return F.argmax(axis=1)

# Seis nodos en fila. Solo se sabe el tema de los dos extremos.
A = np.zeros((6, 6))
for i in range(5):
    A[i, i + 1] = A[i + 1, i] = 1
print(contagiar(A, {0: 0, 5: 1}, 2))
''',
        "pruebas": [
            ('Cada mitad de la fila se queda con el tema de su extremo',
             'A = np.eye(6, k=1) + np.eye(6, k=-1); igual(np.asarray(contagiar(A, {0: 0, 5: 1}, 2)), np.array([0, 0, 0, 1, 1, 1]))'),
            ('Las conocidas no cambian aunque estén rodeadas',
             'A = np.ones((5, 5)) - np.eye(5); igual(np.asarray(contagiar(A, {0: 1, 1: 0, 2: 0, 3: 0}, 2))[0], 1)'),
            ('Funciona con tres temas',
             'A = np.eye(6, k=3) + np.eye(6, k=-3); igual(np.asarray(contagiar(A, {0: 2, 1: 1, 2: 0}, 3)), np.array([2, 1, 0, 2, 1, 0]))'),
        ],
    },
]
