"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "metricas",
        "titulo": "Precisión y cobertura",
        "enunciado": r'''
Un detector de spam puede fallar de dos maneras. La **precisión** dice cuántos de los que marcó eran spam. La **cobertura** (*recall*), cuántos de los que eran spam marcó. Escribe `metricas(real, dicho)`, dos listas de `True` y `False`, que devuelve las dos. Si no marcó ninguno, la precisión es 0; si no había ninguno, la cobertura es 0.
''',
        "pista": r'''
Cuenta los aciertos: `sum(r and d for r, d in zip(real, dicho))`. La precisión divide entre los marcados y la cobertura entre los reales.
''',
        "inicial": r'''
def metricas(real, dicho):
    ...

real = [True, True, True, True, False, False]
dicho = [True, False, False, False, False, False]
print(metricas(real, dicho))
''',
        "solucion": r'''
def metricas(real, dicho):
    aciertos = sum(r and d for r, d in zip(real, dicho))
    precision = aciertos / sum(dicho) if sum(dicho) else 0
    cobertura = aciertos / sum(real) if sum(real) else 0
    return precision, cobertura

real = [True, True, True, True, False, False]
dicho = [True, False, False, False, False, False]
print(metricas(real, dicho))
''',
        "pruebas": [
            ('Marcar uno solo y acertar: precisión perfecta y cobertura pobre',
             'igual(metricas([True] * 4 + [False] * 2, [True] + [False] * 5), (1, .25))'),
            ('Marcarlo todo: cobertura perfecta y peor precisión',
             'igual(metricas([True, False, False, False], [True] * 4), (.25, 1))'),
            ('Si no marca nada, no divide entre cero',
             'igual(metricas([True, False], [False, False]), (0, 0))'),
            ('Si no había spam, tampoco',
             'igual(metricas([False, False], [True, False]), (0, 0))'),
        ],
    },
    {
        "id": "intervalo",
        "titulo": "¿Es mejor, o es suerte?",
        "enunciado": r'''
Un 80 % en 50 preguntas no es lo mismo que en 5.000. Para saber cuánto bailaría la nota, repite el examen sin repetirlo: sortea tus propios resultados con reposición muchas veces y mira entre qué valores cae la media. Escribe `intervalo(notas, rng, veces)`, que devuelve los percentiles 2,5 y 97,5 de esas medias.
''',
        "pista": r'''
`rng.choice(notas, len(notas))` hace un sorteo con reposición. `np.percentile(medias, [2.5, 97.5])` da los dos extremos.
''',
        "inicial": r'''
import numpy as np

def intervalo(notas, rng, veces=2000):
    ...

rng = np.random.default_rng(0)
for n in (50, 5000):
    notas = np.arange(n) % 5 != 0  # acierta 4 de cada 5
    print(n, intervalo(notas, rng))
''',
        "solucion": r'''
import numpy as np

def intervalo(notas, rng, veces=2000):
    medias = [rng.choice(notas, len(notas)).mean() for _ in range(veces)]
    return np.percentile(medias, [2.5, 97.5])

rng = np.random.default_rng(0)
for n in (50, 5000):
    notas = np.arange(n) % 5 != 0  # acierta 4 de cada 5
    print(n, intervalo(notas, rng))
''',
        "pruebas": [
            ('Con 50 preguntas, el 80 % va más o menos del 68 al 90 %',
             'a, b = intervalo(np.arange(50) % 5 != 0, np.random.default_rng(1)); assert .64 <= a <= .72 and .87 <= b <= .93'),
            ('Con más preguntas se estrecha',
             'r = np.random.default_rng(1); a, b = intervalo(np.arange(2000) % 5 != 0, r, 500); assert .02 < b - a < .05'),
            ('Si acierta todo, no hay duda',
             'igual(np.array(intervalo(np.ones(30), np.random.default_rng(0), 100)), np.array([1., 1.]))'),
        ],
    },
]
