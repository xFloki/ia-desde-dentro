"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "memoria",
        "titulo": "Cuánta memoria pide la caché",
        "enunciado": r'''
Al generar, el modelo guarda una clave y un valor por cada token, en cada capa y en cada cabeza. Escribe `memoria_gb(capas, cabezas, dim, tokens, bytes_por_numero)`, en miles de millones de bytes. La atención agrupada ahorra porque varias cabezas comparten las mismas claves y valores.
''',
        "pista": r'''
Son dos vectores, clave y valor, de `dim` números. Multiplica todo y divide entre `1e9`.
''',
        "inicial": r'''
def memoria_gb(capas, cabezas, dim, tokens, bytes_por_numero=2):
    ...

print("32 cabezas:", memoria_gb(32, 32, 128, 100_000))
print(" 8 cabezas:", memoria_gb(32, 8, 128, 100_000))
''',
        "solucion": r'''
def memoria_gb(capas, cabezas, dim, tokens, bytes_por_numero=2):
    numeros = 2 * capas * cabezas * dim * tokens
    return numeros * bytes_por_numero / 1e9

print("32 cabezas:", memoria_gb(32, 32, 128, 100_000))
print(" 8 cabezas:", memoria_gb(32, 8, 128, 100_000))
''',
        "pruebas": [
            ('Un caso que se puede hacer a mano',
             'igual(memoria_gb(1, 1, 1000, 1000, 1), 0.002)'),
            ('Con 32 capas, 32 cabezas de 128 y 100.000 tokens salen 52,4 GB',
             'igual(memoria_gb(32, 32, 128, 100_000), 52.4288)'),
            ('Con la cuarta parte de cabezas, la cuarta parte de memoria',
             'igual(memoria_gb(32, 8, 128, 100_000), 13.1072)'),
        ],
    },
    {
        "id": "expertos",
        "titulo": "Reparte entre expertos",
        "enunciado": r'''
En una mezcla de expertos, un portero puntúa a todos y solo trabajan los `k` mejores. Escribe `reparto(notas, k)`: el peso de cada experto, con 0 para los que descansan y la softmax de las notas entre los elegidos.
''',
        "pista": r'''
`np.argsort(-notas)[:k]` da los elegidos. Calcula la softmax solo con `notas[elegidos]` y colócala en su sitio.
''',
        "inicial": r'''
import numpy as np

def reparto(notas, k):
    pesos = np.zeros(len(notas))
    ...
    return pesos

print(reparto(np.array([1.0, 3.0, 0.5, 3.0]), 2))
''',
        "solucion": r'''
import numpy as np

def reparto(notas, k):
    pesos = np.zeros(len(notas))
    elegidos = np.argsort(-notas)[:k]
    e = np.exp(notas[elegidos] - notas[elegidos].max())
    pesos[elegidos] = e / e.sum()
    return pesos

print(reparto(np.array([1.0, 3.0, 0.5, 3.0]), 2))
''',
        "pruebas": [
            ('Dos empatados se reparten a medias',
             'igual(reparto(np.array([1., 3., .5, 3.]), 2), np.array([0., .5, 0., .5]))'),
            ('Con k = 1 trabaja solo el mejor',
             'igual(reparto(np.array([1., 2., 9.]), 1), np.array([0., 0., 1.]))'),
            ('Los pesos suman 1 y solo trabajan k',
             'p = reparto(np.array([.1, .9, .4, .3, .7]), 3); igual((p.sum(), int((p > 0).sum())), (1., 3))'),
        ],
    },
]
