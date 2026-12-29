"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "apagar",
        "titulo": "¿Qué pieza importa?",
        "enunciado": r'''
Para saber qué hace una pieza de una red, apágala y mira cuánto empeora. Escribe `importancia(medir, piezas)`. `medir(encendidas)` recibe la lista de piezas encendidas y devuelve el acierto. Devuelve un diccionario con lo que baja el acierto al apagar cada una, dejando las demás como estaban.
''',
        "pista": r'''
Mide primero con todas. Luego, para cada pieza, mide con `[p for p in piezas if p != pieza]` y resta.
''',
        "inicial": r'''
def importancia(medir, piezas):
    ...

# Una red de mentira: la cabeza 2 hace casi todo el trabajo.
aporta = {"cabeza 1": 0.05, "cabeza 2": 0.60, "cabeza 3": 0.0}

def medir(encendidas):
    return 0.3 + sum(aporta[p] for p in encendidas)

print(importancia(medir, list(aporta)))
''',
        "solucion": r'''
def importancia(medir, piezas):
    entera = medir(piezas)
    return {pieza: entera - medir([p for p in piezas if p != pieza]) for pieza in piezas}

# Una red de mentira: la cabeza 2 hace casi todo el trabajo.
aporta = {"cabeza 1": 0.05, "cabeza 2": 0.60, "cabeza 3": 0.0}

def medir(encendidas):
    return 0.3 + sum(aporta[p] for p in encendidas)

print(importancia(medir, list(aporta)))
''',
        "pruebas": [
            ('Mide cuánto baja al apagar cada una',
             'igual(importancia(lambda e: .1 + .5 * ("a" in e) + .2 * ("b" in e), ["a", "b"]), {"a": .5, "b": .2})'),
            ('Apaga de una en una',
             'v = []; importancia(lambda e: v.append(len(e)) or 0, ["a", "b", "c"]); igual(sorted(v), [2, 2, 2, 3])'),
            ('Si dos hacen lo mismo, ninguna parece importante',
             'igual(importancia(lambda e: .9 if e else .1, ["a", "b"]), {"a": 0., "b": 0.})'),
        ],
    },
    {
        "id": "induccion",
        "titulo": "Copia lo que ya has visto",
        "enunciado": r'''
Las cabezas de inducción hacen un truco sencillo: buscan la última vez que salió la letra actual y copian la que vino después. Escribe `inducir(texto)`, que predice así la letra siguiente. Si la última letra no había salido antes, devuelve `None`.
''',
        "pista": r'''
La letra actual es `texto[-1]`. `texto[:-1].rfind(letra)` busca su última aparición sin contar la actual, y devuelve −1 si no hay ninguna.
''',
        "inicial": r'''
def inducir(texto):
    ...

print(inducir("El gato come. El ga"))
''',
        "solucion": r'''
def inducir(texto):
    antes = texto[:-1].rfind(texto[-1])
    return None if antes < 0 else texto[antes + 1]

print(inducir("El gato come. El ga"))
''',
        "pruebas": [
            ('Copia lo que vino después',
             'igual(inducir("abcab"), "c")'),
            ('Usa la aparición más reciente',
             'igual(inducir("axayaza"), "z")'),
            ('Si no la ha visto, no inventa',
             'igual(inducir("abc"), None)'),
            ('Dos iguales seguidas',
             'igual(inducir("bb"), "b")'),
        ],
    },
]
