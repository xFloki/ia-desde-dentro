"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "pares",
        "titulo": "El par más repetido",
        "enunciado": r'''
BPE empieza contando qué dos símbolos aparecen juntos más veces. Escribe `par_mas_comun(ids)`, que devuelve ese par como una tupla.
''',
        "pista": r'''
`zip(ids, ids[1:])` recorre todos los pares seguidos. `Counter(...).most_common(1)` da una lista con el más repetido y su cuenta.
''',
        "inicial": r'''
from collections import Counter

def par_mas_comun(ids):
    ...

print(par_mas_comun(list("cascada")))
''',
        "solucion": r'''
from collections import Counter

def par_mas_comun(ids):
    pares = Counter(zip(ids, ids[1:]))
    return pares.most_common(1)[0][0]

print(par_mas_comun(list("cascada")))
''',
        "pruebas": [
            ('En «cascada» gana «ca»',
             'igual(par_mas_comun(list("cascada")), ("c", "a"))'),
            ('También con números',
             'igual(par_mas_comun([1, 2, 3, 2, 3, 2, 3]), (2, 3))'),
            ('Cuenta los pares del final',
             'igual(par_mas_comun([5, 9, 1, 7, 9, 1]), (9, 1))'),
        ],
    },
    {
        "id": "fusionar",
        "titulo": "Junta el par",
        "enunciado": r'''
Una vez elegido el par, se cambia por un símbolo nuevo en todo el texto. Escribe `fusionar(ids, par, nuevo)`. Con la lista `[1, 2, 3, 1, 2]`, el par `(1, 2)` y el símbolo nuevo `9` queda `[9, 3, 9]`.
''',
        "pista": r'''
Un `for` no sirve, porque a veces hay que avanzar dos posiciones. Usa `while i < len(ids)` y suma 2 a `i` cuando encuentres el par.
''',
        "inicial": r'''
def fusionar(ids, par, nuevo):
    salida = []
    i = 0
    ...
    return salida

print(fusionar([1, 2, 3, 1, 2], (1, 2), 9))
''',
        "solucion": r'''
def fusionar(ids, par, nuevo):
    salida = []
    i = 0
    while i < len(ids):
        if i + 1 < len(ids) and (ids[i], ids[i + 1]) == par:
            salida.append(nuevo)
            i += 2
        else:
            salida.append(ids[i])
            i += 1
    return salida

print(fusionar([1, 2, 3, 1, 2], (1, 2), 9))
''',
        "pruebas": [
            ('Cambia todas las apariciones',
             'igual(fusionar([1, 2, 3, 1, 2], (1, 2), 9), [9, 3, 9])'),
            ('Si el par no está, no toca nada',
             'igual(fusionar([1, 3, 2], (1, 2), 9), [1, 3, 2])'),
            ('Tres iguales seguidos son un par y uno suelto',
             'igual(fusionar([7, 7, 7], (7, 7), 0), [0, 7])'),
            ('Una lista vacía sigue vacía',
             'igual(fusionar([], (1, 2), 9), [])'),
        ],
    },
]
