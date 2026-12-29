"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "zero-shot",
        "titulo": "Clasifica sin entrenar",
        "enunciado": r'''
CLIP pone imágenes y frases en el mismo espacio. Para clasificar una foto basta con ver qué frase le queda más cerca. Escribe `clasificar(imagen, textos, nombres)`, que devuelve el nombre de la frase más parecida por similitud coseno. `textos` tiene un vector por fila.
''',
        "pista": r'''
Divide cada fila entre su longitud: `np.linalg.norm(textos, axis=1, keepdims=True)`. Después, `np.argmax`.
''',
        "inicial": r'''
import numpy as np

def clasificar(imagen, textos, nombres):
    ...

nombres = ["un gato", "un coche"]
textos = np.array([[0.9, 0.1], [2.0, 9.0]])
print(clasificar(np.array([1.0, 0.2]), textos, nombres))
''',
        "solucion": r'''
import numpy as np

def clasificar(imagen, textos, nombres):
    unidad = textos / np.linalg.norm(textos, axis=1, keepdims=True)
    return nombres[np.argmax(unidad @ imagen)]

nombres = ["un gato", "un coche"]
textos = np.array([[0.9, 0.1], [2.0, 9.0]])
print(clasificar(np.array([1.0, 0.2]), textos, nombres))
''',
        "pruebas": [
            ('Elige la frase que apunta igual',
             'igual(clasificar(np.array([0., 1.]), np.eye(2), ["a", "b"]), "b")'),
            ('No se deja engañar por un vector largo',
             'igual(clasificar(np.array([1., .2]), np.array([[.9, .1], [2., 9.]]), ["gato", "coche"]), "gato")'),
            ('Funciona con más clases',
             'igual(clasificar(np.array([-1., 0.]), np.array([[1., 0.], [0., 1.], [-3., 1.]]), ["a", "b", "c"]), "c")'),
        ],
    },
    {
        "id": "parches",
        "titulo": "De imagen a palabras",
        "enunciado": r'''
Un transformer lee listas, no cuadrículas. Por eso la imagen se corta en cuadrados, los parches, y cada uno se estira en una fila de números. Escribe `a_parches(imagen, p)` para una imagen de alto × ancho y parches de `p` × `p`, de izquierda a derecha y de arriba abajo.
''',
        "pista": r'''
Con dos bucles que avancen de `p` en `p`, `imagen[i:i + p, j:j + p].ravel()` es un parche estirado.
''',
        "inicial": r'''
import numpy as np

def a_parches(imagen, p):
    ...

print(a_parches(np.arange(16).reshape(4, 4), 2))
''',
        "solucion": r'''
import numpy as np

def a_parches(imagen, p):
    alto, ancho = imagen.shape
    return np.array([imagen[i:i + p, j:j + p].ravel()
                     for i in range(0, alto, p) for j in range(0, ancho, p)])

print(a_parches(np.arange(16).reshape(4, 4), 2))
''',
        "pruebas": [
            ('Una imagen de 4 × 4 da cuatro parches de 2 × 2',
             'igual(np.shape(a_parches(np.zeros((4, 4)), 2)), (4, 4))'),
            ('El primero es la esquina de arriba a la izquierda',
             'igual(a_parches(np.arange(16).reshape(4, 4), 2)[0], np.array([0, 1, 4, 5]))'),
            ('El segundo es el de su derecha',
             'igual(a_parches(np.arange(16).reshape(4, 4), 2)[1], np.array([2, 3, 6, 7]))'),
            ('La imagen puede no ser cuadrada',
             'igual(np.shape(a_parches(np.zeros((6, 9)), 3)), (6, 9))'),
        ],
    },
]
