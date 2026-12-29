"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "coseno",
        "titulo": "Mide el parecido",
        "enunciado": r'''
Dos vectores se parecen si apuntan hacia el mismo sitio, midan lo que midan. Eso es la similitud coseno: el producto escalar dividido entre las dos longitudes. Escribe `coseno(a, b)`.
''',
        "pista": r'''
`a @ b` es el producto escalar y `np.linalg.norm(a)` es la longitud de `a`.
''',
        "inicial": r'''
import numpy as np

def coseno(a, b):
    ...

print(coseno(np.array([1.0, 2.0]), np.array([10.0, 20.0])))
''',
        "solucion": r'''
import numpy as np

def coseno(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

print(coseno(np.array([1.0, 2.0]), np.array([10.0, 20.0])))
''',
        "pruebas": [
            ('Un vector diez veces más largo da 1',
             'igual(coseno(np.array([1., 2.]), np.array([10., 20.])), 1)'),
            ('Dos vectores en ángulo recto dan 0',
             'igual(coseno(np.array([1., 0.]), np.array([0., 3.])), 0)'),
            ('Dos opuestos dan −1',
             'igual(coseno(np.array([1., 1.]), np.array([-2., -2.])), -1)'),
        ],
    },
    {
        "id": "vecinos",
        "titulo": "Busca las palabras vecinas",
        "enunciado": r'''
Con el parecido ya puedes buscar. Escribe `vecinos(palabra, vectores, k)`, que devuelve las `k` palabras más parecidas, de más a menos, sin contar la propia palabra. `vectores` es un diccionario: a cada palabra le toca su vector.
''',
        "pista": r'''
`sorted(lista, key=..., reverse=True)` ordena de mayor a menor. La `key` puede ser `lambda p: coseno(vectores[palabra], vectores[p])`.
''',
        "inicial": r'''
import numpy as np

def coseno(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

def vecinos(palabra, vectores, k=2):
    ...

# Tres números por palabra: cuánto tiene de animal, de casa y de comida.
vectores = {
    "gato": np.array([0.9, 0.4, 0.0]),
    "perro": np.array([0.9, 0.5, 0.1]),
    "lobo": np.array([1.0, 0.0, 0.1]),
    "mesa": np.array([0.0, 0.9, 0.3]),
    "pan": np.array([0.1, 0.2, 0.9]),
}
print(vecinos("gato", vectores))
''',
        "solucion": r'''
import numpy as np

def coseno(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

def vecinos(palabra, vectores, k=2):
    otras = [p for p in vectores if p != palabra]
    otras.sort(key=lambda p: coseno(vectores[palabra], vectores[p]), reverse=True)
    return otras[:k]

# Tres números por palabra: cuánto tiene de animal, de casa y de comida.
vectores = {
    "gato": np.array([0.9, 0.4, 0.0]),
    "perro": np.array([0.9, 0.5, 0.1]),
    "lobo": np.array([1.0, 0.0, 0.1]),
    "mesa": np.array([0.0, 0.9, 0.3]),
    "pan": np.array([0.1, 0.2, 0.9]),
}
print(vecinos("gato", vectores))
''',
        "pruebas": [
            ('Los vecinos salen de más a menos parecido',
             'v = {"a": np.array([1., 0.]), "b": np.array([0., 1.]), "c": np.array([1., .1]), "d": np.array([1., 1.])}; igual(vecinos("a", v, 3), ["c", "d", "b"])'),
            ('Devuelve solo k',
             'v = {"a": np.array([1., 0.]), "b": np.array([0., 1.]), "c": np.array([1., .1])}; igual(vecinos("a", v, 1), ["c"])'),
            ('La propia palabra no cuenta',
             'v = {"a": np.array([1., 0.]), "b": np.array([2., 0.])}; igual(vecinos("a", v, 5), ["b"])'),
        ],
    },
]
