"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "ejemplos",
        "titulo": "Fabrica los ejemplos de un GPT",
        "enunciado": r'''
Un GPT aprende a adivinar la letra que sigue. De un texto salen los ejemplos solos: la entrada es un trozo y la respuesta es el mismo trozo corrido una posición. Escribe `ejemplo(ids, inicio, contexto)`, que devuelve la entrada y la respuesta.
''',
        "pista": r'''
La respuesta es `ids[inicio + 1 : inicio + 1 + contexto]`. Las dos miden lo mismo.
''',
        "inicial": r'''
def ejemplo(ids, inicio, contexto):
    ...

entrada, respuesta = ejemplo("en un lugar", 0, 5) or ("", "")
for i in range(len(entrada)):
    print(repr(entrada[:i + 1]), "→", repr(respuesta[i]))
''',
        "solucion": r'''
def ejemplo(ids, inicio, contexto):
    entrada = ids[inicio:inicio + contexto]
    respuesta = ids[inicio + 1:inicio + 1 + contexto]
    return entrada, respuesta

entrada, respuesta = ejemplo("en un lugar", 0, 5) or ("", "")
for i in range(len(entrada)):
    print(repr(entrada[:i + 1]), "→", repr(respuesta[i]))
''',
        "pruebas": [
            ('La respuesta va una posición por delante',
             'igual(ejemplo([1, 2, 3, 4, 5], 0, 3), ([1, 2, 3], [2, 3, 4]))'),
            ('Puede empezar en cualquier sitio',
             'igual(ejemplo([1, 2, 3, 4, 5], 2, 2), ([3, 4], [4, 5]))'),
            ('Funciona con texto',
             'igual(ejemplo("hola", 0, 3), ("hol", "ola"))'),
        ],
    },
    {
        "id": "perdida",
        "titulo": "Cuánto se sorprende el modelo",
        "enunciado": r'''
La pérdida de un modelo de lenguaje es su sorpresa: menos el logaritmo de la probabilidad que le dio a la letra que venía de verdad. Escribe `perdida(P, reales)`, la media de esa sorpresa. `P` tiene una fila de probabilidades por posición y `reales` dice qué columna era la buena.
''',
        "pista": r'''
`P[np.arange(len(reales)), reales]` saca de cada fila la probabilidad de la letra correcta, sin bucle.
''',
        "inicial": r'''
import numpy as np

def perdida(P, reales):
    ...

P = np.array([[0.7, 0.2, 0.1], [0.1, 0.1, 0.8]])
print(perdida(P, np.array([0, 2])))
''',
        "solucion": r'''
import numpy as np

def perdida(P, reales):
    acertadas = P[np.arange(len(reales)), reales]
    return -np.mean(np.log(acertadas))

P = np.array([[0.7, 0.2, 0.1], [0.1, 0.1, 0.8]])
print(perdida(P, np.array([0, 2])))
''',
        "pruebas": [
            ('Si acierta seguro, no hay sorpresa',
             'igual(perdida(np.eye(3) + 1e-12, np.array([0, 1, 2])), 0)'),
            ('Si duda entre 50 letras por igual, sale log(50)',
             'igual(perdida(np.full((4, 50), .02), np.array([3, 0, 49, 7])), np.log(50))'),
            ('Es la media de todas las posiciones',
             'igual(perdida(np.array([[.5, .5], [.25, .75]]), np.array([0, 0])), -(np.log(.5) + np.log(.25)) / 2)'),
        ],
    },
]
