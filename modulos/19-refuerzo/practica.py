"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "q-learning",
        "titulo": "Aprende de un paso",
        "enunciado": r'''
Q-learning guarda en una tabla cuánto espera ganar con cada acción en cada sitio. Tras cada paso, acerca esa cifra a lo que ha visto:

$$\text{objetivo} = \text{premio} + \text{descuento} \cdot \max Q[\text{siguiente}]$$

Escribe `aprender(Q, s, a, premio, siguiente, fin, lr, descuento)`, que cambia `Q[s, a]` una fracción `lr` de lo que le falta. Si `fin` es verdadero, no hay siguiente y el objetivo es solo el premio.
''',
        "pista": r'''
`Q[s, a] += lr * (objetivo - Q[s, a])`. Para el futuro, `Q[siguiente].max()`.
''',
        "inicial": r'''
import numpy as np

def aprender(Q, s, a, premio, siguiente, fin, lr=0.5, descuento=0.9):
    ...

# Un pasillo de tres casillas. El premio está al final, a la derecha (acción 1).
Q = np.zeros((3, 2))
for _ in range(20):
    aprender(Q, 0, 1, 0, 1, False)
    aprender(Q, 1, 1, 1, 2, True)
print(Q)
''',
        "solucion": r'''
import numpy as np

def aprender(Q, s, a, premio, siguiente, fin, lr=0.5, descuento=0.9):
    objetivo = premio if fin else premio + descuento * Q[siguiente].max()
    Q[s, a] += lr * (objetivo - Q[s, a])

# Un pasillo de tres casillas. El premio está al final, a la derecha (acción 1).
Q = np.zeros((3, 2))
for _ in range(20):
    aprender(Q, 0, 1, 0, 1, False)
    aprender(Q, 1, 1, 1, 2, True)
print(Q)
''',
        "pruebas": [
            ('Avanza una fracción hacia el premio',
             'Q = np.zeros((2, 2)); aprender(Q, 0, 1, 1., 1, True); igual(Q, np.array([[0., .5], [0., 0.]]))'),
            ('Cuenta lo que se puede ganar después',
             'Q = np.array([[0., 0.], [2., 10.]]); aprender(Q, 0, 0, 1., 1, False, lr=1., descuento=.5); igual(Q[0, 0], 6)'),
            ('Al terminar no hay futuro',
             'Q = np.array([[0., 0.], [2., 10.]]); aprender(Q, 0, 0, 1., 1, True, lr=1.); igual(Q[0, 0], 1)'),
            ('El premio llega hacia atrás',
             'Q = np.zeros((3, 2)); [(aprender(Q, 0, 1, 0, 1, False), aprender(Q, 1, 1, 1, 2, True)) for _ in range(60)]; igual((Q[0, 1], Q[1, 1]), (.9, 1.), 1e-3)'),
        ],
    },
    {
        "id": "explorar",
        "titulo": "Explorar o ir a lo seguro",
        "enunciado": r'''
Si siempre vas a tu restaurante favorito, nunca encuentras otro mejor. Escribe `elegir(valores, explorar, rng)`: con probabilidad `explorar` devuelve una acción al azar, y si no, la de más valor. `rng` es un generador de NumPy.
''',
        "pista": r'''
`rng.random()` da un número entre 0 y 1, y `rng.integers(n)` uno entero entre 0 y n − 1.
''',
        "inicial": r'''
import numpy as np

def elegir(valores, explorar, rng):
    ...

rng = np.random.default_rng(0)
print([elegir(np.array([1.0, 5.0, 2.0]), 0.3, rng) for _ in range(12)])
''',
        "solucion": r'''
import numpy as np

def elegir(valores, explorar, rng):
    if rng.random() < explorar:
        return int(rng.integers(len(valores)))
    return int(np.argmax(valores))

rng = np.random.default_rng(0)
print([elegir(np.array([1.0, 5.0, 2.0]), 0.3, rng) for _ in range(12)])
''',
        "pruebas": [
            ('Sin explorar, siempre la mejor',
             'r = np.random.default_rng(1); igual({int(elegir(np.array([1., 5., 2.]), 0, r)) for _ in range(50)}, {1})'),
            ('Explorando siempre, salen todas',
             'r = np.random.default_rng(1); igual({int(elegir(np.array([1., 5., 2.]), 1, r)) for _ in range(200)}, {0, 1, 2})'),
            ('Con 0,5 la mejor sale unas dos de cada tres veces',
             'r = np.random.default_rng(2); m = np.mean([elegir(np.array([1., 5., 2.]), .5, r) == 1 for _ in range(4000)]); assert .62 < m < .71'),
        ],
    },
]
