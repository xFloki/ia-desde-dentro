"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "potencia",
        "titulo": "La ley de escala",
        "enunciado": r'''
Al crecer un modelo, su error baja siguiendo una potencia: `error = a * tamaño ** b`, con `b` negativo. Si tomas logaritmos, eso es una recta. Escribe `ajustar(tamanos, errores)`, que devuelve `a` y `b`.
''',
        "pista": r'''
`np.polyfit(np.log(tamanos), np.log(errores), 1)` devuelve la pendiente, que es `b`, y la altura, que es el logaritmo de `a`.
''',
        "inicial": r'''
import numpy as np

def ajustar(tamanos, errores):
    ...

tamanos = np.array([1e6, 1e7, 1e8])
errores = np.array([4.0, 3.2, 2.56])
print(ajustar(tamanos, errores))
''',
        "solucion": r'''
import numpy as np

def ajustar(tamanos, errores):
    b, log_a = np.polyfit(np.log(tamanos), np.log(errores), 1)
    return np.exp(log_a), b

tamanos = np.array([1e6, 1e7, 1e8])
errores = np.array([4.0, 3.2, 2.56])
print(ajustar(tamanos, errores))
''',
        "pruebas": [
            ('Recupera a = 5 y b = −0,3',
             'x = np.array([1., 10., 100., 1000.]); igual(tuple(ajustar(x, 5 * x ** -.3)), (5, -.3), 1e-4)'),
            ('Sirve para predecir un tamaño que no has probado',
             'x = np.array([10., 100., 1000.]); a, b = ajustar(x, 2 * x ** -.5); igual(a * 1e6 ** b, .002, 1e-4)'),
            ('Si el error no baja, b es 0',
             'igual(ajustar(np.array([1., 10., 100.]), np.array([3., 3., 3.]))[1], 0)'),
        ],
    },
    {
        "id": "duplicados",
        "titulo": "Quita los textos repetidos",
        "enunciado": r'''
Internet está lleno de copias con cambios pequeños. Para detectarlas, compara los fragmentos de `n` letras seguidas. Escribe:

- `fragmentos(texto, n)`: el conjunto de todos sus trozos de `n` letras.
- `parecido(a, b, n)`: cuántos fragmentos comparten, dividido entre cuántos hay distintos contando los dos textos.
- `limpiar(textos, tope)`: la lista sin los que se parecen `tope` o más a uno ya guardado.
''',
        "pista": r'''
Con conjuntos, `a & b` son los comunes y `a | b` son todos. En `limpiar`, añade un texto solo si `all(parecido(t, g) < tope for g in guardados)`.
''',
        "inicial": r'''
def fragmentos(texto, n=5):
    ...

def parecido(a, b, n=5):
    ...

def limpiar(textos, tope=0.6):
    ...

print(limpiar([
    "El gato duerme en el sofá toda la tarde",
    "El gato duerme en el sofá toda la tarde.",
    "Mañana lloverá en el norte",
]))
''',
        "solucion": r'''
def fragmentos(texto, n=5):
    return {texto[i:i + n] for i in range(len(texto) - n + 1)}

def parecido(a, b, n=5):
    a, b = fragmentos(a, n), fragmentos(b, n)
    return len(a & b) / max(1, len(a | b))

def limpiar(textos, tope=0.6):
    guardados = []
    for t in textos:
        if all(parecido(t, g) < tope for g in guardados):
            guardados.append(t)
    return guardados

print(limpiar([
    "El gato duerme en el sofá toda la tarde",
    "El gato duerme en el sofá toda la tarde.",
    "Mañana lloverá en el norte",
]))
''',
        "pruebas": [
            ('Saca los fragmentos',
             'igual(fragmentos("abcab", 2), {"ab", "bc", "ca"})'),
            ('Dos textos iguales dan 1 y dos distintos, 0',
             'igual((parecido("hola mundo", "hola mundo"), parecido("aaaaaa", "bbbbbb")), (1, 0))'),
            ('Comparte dos de cuatro',
             'igual(parecido("abcd", "bcde", 2), .5)'),
            ('Guarda la primera copia y quita la segunda',
             'igual(limpiar(["una frase bastante larga", "otra cosa distinta", "una frase bastante larga!"]), ["una frase bastante larga", "otra cosa distinta"])'),
        ],
    },
]
