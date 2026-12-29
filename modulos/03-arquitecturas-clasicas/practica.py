"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "convolucion",
        "titulo": "Pasa un filtro por una imagen",
        "enunciado": r'''
Una convolución coloca un filtro pequeño en cada sitio de la imagen, multiplica casilla a casilla y suma. Escribe `convolucion(imagen, filtro)` sin rellenar los bordes: con una imagen de 5 × 5 y un filtro de 3 × 3 salen 3 × 3 números.
''',
        "pista": r'''
El trozo que toca en la fila `i` y la columna `j` es `imagen[i:i + alto, j:j + ancho]`. Multiplícalo por el filtro con `*`, no con `@`, y suma.
''',
        "inicial": r'''
import numpy as np

def convolucion(imagen, filtro):
    alto, ancho = filtro.shape
    filas, columnas = imagen.shape
    salida = np.zeros((filas - alto + 1, columnas - ancho + 1))
    ...
    return salida

# Media imagen oscura y media clara: el filtro encuentra el borde.
imagen = np.zeros((5, 6))
imagen[:, 3:] = 1
borde = np.array([[-1, 0, 1]] * 3)
print(convolucion(imagen, borde))
''',
        "solucion": r'''
import numpy as np

def convolucion(imagen, filtro):
    alto, ancho = filtro.shape
    filas, columnas = imagen.shape
    salida = np.zeros((filas - alto + 1, columnas - ancho + 1))
    for i in range(salida.shape[0]):
        for j in range(salida.shape[1]):
            salida[i, j] = np.sum(imagen[i:i + alto, j:j + ancho] * filtro)
    return salida

# Media imagen oscura y media clara: el filtro encuentra el borde.
imagen = np.zeros((5, 6))
imagen[:, 3:] = 1
borde = np.array([[-1, 0, 1]] * 3)
print(convolucion(imagen, borde))
''',
        "pruebas": [
            ('Encuentra un borde vertical',
             'im = np.zeros((3, 4)); im[:, 2:] = 1; igual(convolucion(im, np.array([[-1, 0, 1]] * 3)), np.array([[3., 3.]]))'),
            ('Un filtro de 1 × 1 con un 2 duplica la imagen',
             'im = np.arange(6.).reshape(2, 3); igual(convolucion(im, np.array([[2.]])), 2 * im)'),
            ('Funciona con filtros que no son cuadrados',
             'igual(convolucion(np.arange(12.).reshape(3, 4), np.ones((2, 1))), np.array([[4., 6., 8., 10.], [12., 14., 16., 18.]]))'),
        ],
    },
    {
        "id": "recurrente",
        "titulo": "Una red con memoria",
        "enunciado": r'''
Una red recurrente lee la secuencia paso a paso y guarda un resumen, el estado `h`. En cada paso lo mezcla con la entrada nueva:

$$h = \tanh(x_t W + h U)$$

Escribe `leer(X, W, U)`, que empieza con `h` a ceros y devuelve el estado final.
''',
        "pista": r'''
`X` tiene una fila por paso, así que `for x in X` te da las entradas en orden. El tamaño del estado es el número de filas de `U`.
''',
        "inicial": r'''
import numpy as np

def leer(X, W, U):
    h = np.zeros(U.shape[0])
    ...
    return h

W, U = np.array([[1.0]]), np.array([[0.9]])
print("el 1 al principio:", leer(np.array([[1.0], [0.0], [0.0]]), W, U))
print("el 1 al final:    ", leer(np.array([[0.0], [0.0], [1.0]]), W, U))
''',
        "solucion": r'''
import numpy as np

def leer(X, W, U):
    h = np.zeros(U.shape[0])
    for x in X:
        h = np.tanh(x @ W + h @ U)
    return h

W, U = np.array([[1.0]]), np.array([[0.9]])
print("el 1 al principio:", leer(np.array([[1.0], [0.0], [0.0]]), W, U))
print("el 1 al final:    ", leer(np.array([[0.0], [0.0], [1.0]]), W, U))
''',
        "pruebas": [
            ('Con un solo paso, es la tangente de la entrada por los pesos',
             'igual(leer(np.array([[1., 2.]]), np.array([[.5, 0.], [0., .5]]), np.zeros((2, 2))), np.tanh(np.array([.5, 1.])))'),
            ('El estado pasa de un paso al siguiente',
             'igual(leer(np.array([[1.], [0.]]), np.array([[1.]]), np.array([[.9]])), np.tanh(np.array([.9 * np.tanh(1.)])))'),
            ('El orden importa',
             'a = leer(np.array([[1.], [0.]]), np.array([[1.]]), np.array([[.5]])); b = leer(np.array([[0.], [1.]]), np.array([[1.]]), np.array([[.5]])); assert not np.allclose(a, b)'),
        ],
    },
]
