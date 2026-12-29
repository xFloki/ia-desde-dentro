"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "pasos",
        "titulo": "Sumar de golpe o paso a paso",
        "enunciado": r'''
Sumar dos números largos de golpe es difícil; cifra a cifra, llevándote una, es siempre lo mismo. Escribe `suma(a, b)` para dos textos de la misma longitud. Devuelve el resultado como texto y la lista de pasos, de derecha a izquierda. Cada paso es una tupla: cifra de `a`, cifra de `b`, la que llevabas, cifra que escribes y la que te llevas.
''',
        "pista": r'''
Recorre las cifras con `zip(reversed(a), reversed(b))`. `divmod(total, 10)` da de una vez la que te llevas y la que escribes. Si al final queda una llevada, va delante.
''',
        "inicial": r'''
def suma(a, b):
    llevo, cifras, pasos = 0, "", []
    ...
    return cifras, pasos

resultado, pasos = suma("478", "356")
for x, y, antes, cifra, llevo in pasos:
    print(f"{x} + {y} + {antes} → escribo {cifra}, me llevo {llevo}")
print(resultado)
''',
        "solucion": r'''
def suma(a, b):
    llevo, cifras, pasos = 0, "", []
    for x, y in zip(reversed(a), reversed(b)):
        antes = llevo
        llevo, cifra = divmod(int(x) + int(y) + antes, 10)
        cifras = str(cifra) + cifras
        pasos.append((int(x), int(y), antes, cifra, llevo))
    if llevo:
        cifras = str(llevo) + cifras
    return cifras, pasos

resultado, pasos = suma("478", "356")
for x, y, antes, cifra, llevo in pasos:
    print(f"{x} + {y} + {antes} → escribo {cifra}, me llevo {llevo}")
print(resultado)
''',
        "pruebas": [
            ('Suma sin llevadas',
             'igual(suma("12", "34")[0], "46")'),
            ('Arrastra las llevadas',
             'igual(suma("478", "356")[0], "834")'),
            ('La última llevada va delante',
             'igual(suma("99", "01")[0], "100")'),
            ('Los pasos cuentan lo que ha hecho',
             'igual(suma("478", "356")[1], [(8, 6, 0, 4, 1), (7, 5, 1, 3, 1), (4, 3, 1, 8, 0)])'),
            ('Con 30 cifras funciona igual',
             'igual(suma("9" * 30, "0" * 29 + "1")[0], "1" + "0" * 30)'),
        ],
    },
    {
        "id": "votar",
        "titulo": "Pregunta varias veces",
        "enunciado": r'''
Un modelo que acierta el 60 % de las veces mejora si le preguntas varias y te quedas con la respuesta más repetida. Escribe `votar(respuestas)`, la más repetida, y `acierto(p, n, rng, veces)`, que simula `veces` votaciones: en cada una hay `n` respuestas que son `"bien"` con probabilidad `p` y `"mal"` si no. Devuelve qué parte de las votaciones gana `"bien"`.
''',
        "pista": r'''
`Counter(respuestas).most_common(1)[0][0]` da la más repetida. Para una respuesta: `"bien" if rng.random() < p else "mal"`.
''',
        "inicial": r'''
from collections import Counter

import numpy as np

def votar(respuestas):
    ...

def acierto(p, n, rng, veces=2000):
    ...

rng = np.random.default_rng(0)
for n in (1, 5, 25):
    print(n, "respuestas:", acierto(0.6, n, rng))
''',
        "solucion": r'''
from collections import Counter

import numpy as np

def votar(respuestas):
    return Counter(respuestas).most_common(1)[0][0]

def acierto(p, n, rng, veces=2000):
    ganadas = 0
    for _ in range(veces):
        respuestas = ["bien" if rng.random() < p else "mal" for _ in range(n)]
        ganadas += votar(respuestas) == "bien"
    return ganadas / veces

rng = np.random.default_rng(0)
for n in (1, 5, 25):
    print(n, "respuestas:", acierto(0.6, n, rng))
''',
        "pruebas": [
            ('Gana la más repetida',
             'igual(votar(["a", "b", "b", "c"]), "b")'),
            ('Con una sola respuesta, acierta lo que acierta el modelo',
             'assert abs(acierto(.6, 1, np.random.default_rng(1), 4000) - .6) < .04'),
            ('Con 25 pasa del 80 %',
             'assert acierto(.6, 25, np.random.default_rng(1), 1500) > .8'),
            ('Si el modelo falla más que acierta, votar lo empeora',
             'assert acierto(.4, 25, np.random.default_rng(1), 1500) < .2'),
        ],
    },
]
