"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "temperatura",
        "titulo": "La temperatura",
        "enunciado": r'''
La temperatura divide las notas del modelo antes de la softmax. Baja, el modelo va a lo seguro; alta, se atreve con cosas raras. Escribe `probabilidades(notas, temperatura)`.
''',
        "pista": r'''
Primero `z = notas / temperatura`. Después, la softmax de siempre, restando el máximo.
''',
        "inicial": r'''
import numpy as np

def probabilidades(notas, temperatura=1.0):
    ...

notas = np.array([3.0, 2.0, 0.0])
for t in (0.2, 1.0, 5.0):
    print(t, probabilidades(notas, t))
''',
        "solucion": r'''
import numpy as np

def probabilidades(notas, temperatura=1.0):
    z = notas / temperatura
    e = np.exp(z - z.max())
    return e / e.sum()

notas = np.array([3.0, 2.0, 0.0])
for t in (0.2, 1.0, 5.0):
    print(t, probabilidades(notas, t))
''',
        "pruebas": [
            ('Con temperatura 1 es la softmax normal',
             'p = probabilidades(np.array([0., np.log(3)]), 1.); igual(p, np.array([.25, .75]))'),
            ('Con temperatura 0,5 las diferencias se doblan',
             'p = probabilidades(np.array([0., np.log(3)]), .5); igual(p, np.array([.1, .9]))'),
            ('Siempre suma 1',
             'igual(probabilidades(np.array([5., -2., 1.]), 3.).sum(), 1)'),
        ],
    },
    {
        "id": "top-p",
        "titulo": "Quédate con lo probable",
        "enunciado": r'''
Con *top-p* solo se sortea entre las opciones más probables: las justas para que sus probabilidades sumen al menos `p`. Las demás se ponen a 0 y lo que queda se reparte para que vuelva a sumar 1. Escribe `top_p(probs, p)`.
''',
        "pista": r'''
`orden = np.argsort(-probs)` da las posiciones de más a menos probable. Una opción entra si lo acumulado **antes** de ella no llegaba todavía a `p`.
''',
        "inicial": r'''
import numpy as np

def top_p(probs, p):
    ...

print(top_p(np.array([0.1, 0.5, 0.3, 0.1]), 0.7))
''',
        "solucion": r'''
import numpy as np

def top_p(probs, p):
    orden = np.argsort(-probs)
    antes = np.cumsum(probs[orden]) - probs[orden]
    dentro = orden[antes < p]
    salida = np.zeros_like(probs)
    salida[dentro] = probs[dentro]
    return salida / salida.sum()

print(top_p(np.array([0.1, 0.5, 0.3, 0.1]), 0.7))
''',
        "pruebas": [
            ('Con 0,7 entran las dos primeras',
             'igual(top_p(np.array([.1, .5, .3, .1]), .7), np.array([0., .625, .375, 0.]))'),
            ('Siempre queda al menos una',
             'igual(top_p(np.array([.2, .8]), .1), np.array([0., 1.]))'),
            ('Con p = 1 entran todas',
             'igual(top_p(np.array([.2, .5, .3]), 1.), np.array([.2, .5, .3]))'),
        ],
    },
]
