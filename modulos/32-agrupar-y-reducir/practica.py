"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "k-medias",
        "titulo": "Agrupa sin etiquetas",
        "enunciado": r'''
k-medias repite dos pasos: cada punto se va con el centro más cercano, y cada centro se mueve a la media de sus puntos. Escribe `vuelta(X, centros)`, que hace los dos pasos una vez y devuelve el grupo de cada punto y los centros nuevos. Si un centro se queda sin puntos, no se mueve.
''',
        "pista": r'''
`X[:, None] - centros` da la diferencia de cada punto con cada centro. Eleva al cuadrado, suma en el último eje y usa `argmin(axis=1)`.
''',
        "inicial": r'''
import numpy as np

def vuelta(X, centros):
    nuevos = centros.copy()
    ...

X = np.array([[0.0, 0.0], [0.0, 2.0], [10.0, 0.0], [10.0, 2.0]])
print(vuelta(X, np.array([[1.0, 1.0], [8.0, 1.0]])))
''',
        "solucion": r'''
import numpy as np

def vuelta(X, centros):
    nuevos = centros.copy()
    distancias = ((X[:, None] - centros) ** 2).sum(axis=-1)
    grupo = distancias.argmin(axis=1)
    for k in range(len(centros)):
        if np.any(grupo == k):
            nuevos[k] = X[grupo == k].mean(axis=0)
    return grupo, nuevos

X = np.array([[0.0, 0.0], [0.0, 2.0], [10.0, 0.0], [10.0, 2.0]])
print(vuelta(X, np.array([[1.0, 1.0], [8.0, 1.0]])))
''',
        "pruebas": [
            ('Cada punto va con su centro más cercano',
             'igual(np.asarray(vuelta(np.array([[0., 0.], [9., 9.], [1., 0.]]), np.array([[0., 0.], [10., 10.]]))[0]), np.array([0, 1, 0]))'),
            ('Los centros se mueven a la media',
             'igual(vuelta(np.array([[0., 0.], [0., 2.], [10., 0.], [10., 2.]]), np.array([[1., 1.], [8., 1.]]))[1], np.array([[0., 1.], [10., 1.]]))'),
            ('Un centro sin puntos no se mueve',
             'igual(vuelta(np.array([[0., 0.], [1., 0.]]), np.array([[0., 0.], [99., 99.]]))[1][1], np.array([99., 99.]))'),
        ],
    },
    {
        "id": "pca",
        "titulo": "Aplasta sin perder mucho",
        "enunciado": r'''
PCA encuentra la dirección en la que los datos más se estiran y tira las demás. Escribe `aplastar(X, k)`: resta la media de cada columna, calcula las direcciones con la SVD y devuelve los datos proyectados sobre las `k` primeras y qué parte de la variación conservan, entre 0 y 1.
''',
        "pista": r'''
Con `U, S, Vt = np.linalg.svd(centrados, full_matrices=False)`, las direcciones son las filas de `Vt` y lo que varía cada una es `S ** 2`.
''',
        "inicial": r'''
import numpy as np

def aplastar(X, k):
    ...

rng = np.random.default_rng(0)
t = rng.normal(size=200)
X = np.stack([t, 2 * t, -t], axis=1) + rng.normal(scale=0.1, size=(200, 3))
print("conserva:", (aplastar(X, 1) or (None, None))[1])
''',
        "solucion": r'''
import numpy as np

def aplastar(X, k):
    centrados = X - X.mean(axis=0)
    U, S, Vt = np.linalg.svd(centrados, full_matrices=False)
    return centrados @ Vt[:k].T, (S[:k] ** 2).sum() / (S ** 2).sum()

rng = np.random.default_rng(0)
t = rng.normal(size=200)
X = np.stack([t, 2 * t, -t], axis=1) + rng.normal(scale=0.1, size=(200, 3))
print("conserva:", (aplastar(X, 1) or (None, None))[1])
''',
        "pruebas": [
            ('Devuelve k columnas',
             'igual(np.shape(aplastar(np.random.default_rng(0).normal(size=(20, 5)), 2)[0]), (20, 2))'),
            ('Si los datos están en una línea, con una dirección basta',
             't = np.arange(10.); igual(aplastar(np.stack([t, 3 * t + 5], 1), 1)[1], 1)'),
            ('Con todas las direcciones no se pierde nada',
             'igual(aplastar(np.random.default_rng(0).normal(size=(20, 3)), 3)[1], 1)'),
            ('Resta la media antes de empezar',
             'Z = aplastar(np.random.default_rng(0).normal(size=(50, 3)) + 100, 2)[0]; igual(Z.mean(axis=0), np.zeros(2))'),
        ],
    },
]
