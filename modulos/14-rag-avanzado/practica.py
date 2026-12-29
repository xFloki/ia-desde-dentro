"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "mmr",
        "titulo": "Resultados que no se repiten",
        "enunciado": r'''
Si los tres mejores trozos dicen lo mismo, estás gastando sitio. MMR elige uno a uno el que más puntos tiene:

`equilibrio * relevancia - (1 - equilibrio) * parecido con el más parecido de los ya elegidos`

Escribe `mmr(relevancia, V, k, equilibrio)`, que devuelve las posiciones elegidas, en orden. `V` tiene un vector de longitud 1 por trozo.
''',
        "pista": r'''
`V @ V[elegidos].T` da el parecido de cada trozo con cada elegido, y `.max(axis=1)` se queda con el mayor. Para el primero no hay elegidos: ese parecido es 0.
''',
        "inicial": r'''
import numpy as np

def mmr(relevancia, V, k, equilibrio=0.5):
    elegidos = []
    while len(elegidos) < k:
        ...
        break
    return elegidos

relevancia = np.array([0.9, 0.89, 0.7])
V = np.array([[1.0, 0.0], [1.0, 0.0], [0.0, 1.0]])  # los dos primeros son iguales
print(mmr(relevancia, V, 2))
''',
        "solucion": r'''
import numpy as np

def mmr(relevancia, V, k, equilibrio=0.5):
    elegidos = []
    while len(elegidos) < k:
        repetido = (V @ V[elegidos].T).max(axis=1) if elegidos else np.zeros(len(V))
        puntos = equilibrio * relevancia - (1 - equilibrio) * repetido
        puntos[elegidos] = -np.inf
        elegidos.append(int(np.argmax(puntos)))
    return elegidos

relevancia = np.array([0.9, 0.89, 0.7])
V = np.array([[1.0, 0.0], [1.0, 0.0], [0.0, 1.0]])  # los dos primeros son iguales
print(mmr(relevancia, V, 2))
''',
        "pruebas": [
            ('Empieza por el más relevante',
             'igual(mmr(np.array([.2, .9, .3]), np.eye(3), 1), [1])'),
            ('Se salta un trozo repetido',
             'igual(mmr(np.array([.9, .89, .7]), np.array([[1., 0.], [1., 0.], [0., 1.]]), 2), [0, 2])'),
            ('Con equilibrio 1 solo cuenta la relevancia',
             'igual(mmr(np.array([.9, .89, .7]), np.array([[1., 0.], [1., 0.], [0., 1.]]), 2, 1.), [0, 1])'),
            ('No elige dos veces el mismo',
             'igual(sorted(mmr(np.array([.9, .1, .1]), np.eye(3), 3)), [0, 1, 2])'),
        ],
    },
    {
        "id": "maxsim",
        "titulo": "Compara palabra por palabra",
        "enunciado": r'''
Un solo vector por texto resume demasiado. ColBERT guarda uno por palabra: cada palabra de la pregunta busca su mejor pareja en el documento, y se suman esos máximos. Escribe `maxsim(Q, D)`, con una fila por palabra.
''',
        "pista": r'''
`Q @ D.T` da una tabla con una fila por palabra de la pregunta. Quédate con el máximo de cada fila y suma.
''',
        "inicial": r'''
import numpy as np

def maxsim(Q, D):
    ...

pregunta = np.array([[1.0, 0.0], [0.0, 1.0]])
completo = np.array([[1.0, 0.0], [0.0, 1.0], [0.6, 0.8]])
a_medias = np.array([[1.0, 0.0], [1.0, 0.0]])
print(maxsim(pregunta, completo), maxsim(pregunta, a_medias))
''',
        "solucion": r'''
import numpy as np

def maxsim(Q, D):
    return (Q @ D.T).max(axis=1).sum()

pregunta = np.array([[1.0, 0.0], [0.0, 1.0]])
completo = np.array([[1.0, 0.0], [0.0, 1.0], [0.6, 0.8]])
a_medias = np.array([[1.0, 0.0], [1.0, 0.0]])
print(maxsim(pregunta, completo), maxsim(pregunta, a_medias))
''',
        "pruebas": [
            ('Si cada palabra tiene su pareja exacta, suma 1 por palabra',
             'igual(maxsim(np.eye(2), np.array([[1., 0.], [0., 1.], [.6, .8]])), 2)'),
            ('Si falta una, se nota',
             'igual(maxsim(np.eye(2), np.array([[1., 0.], [1., 0.]])), 1)'),
            ('Manda la pregunta, no el documento',
             'igual(maxsim(np.array([[1., 0.]]), np.array([[.5, 0.], [.2, 0.], [.9, 0.]])), .9)'),
        ],
    },
]
