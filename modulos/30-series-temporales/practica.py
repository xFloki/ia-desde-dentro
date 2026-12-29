"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "semana",
        "titulo": "Gana a lo más tonto",
        "enunciado": r'''
Antes de entrenar nada, mide lo más sencillo: predecir que cada día se venderá lo mismo que ese día de la semana pasada. Escribe `como_la_semana_pasada(pasado, dias)`, que predice los `dias` siguientes, y `error(real, dicho)`, la media de las diferencias en valor absoluto. Tiene que servir también para más de siete días.
''',
        "pista": r'''
El día `i` del futuro repite `pasado[-7 + i % 7]`.
''',
        "inicial": r'''
import numpy as np

def como_la_semana_pasada(pasado, dias):
    ...

def error(real, dicho):
    ...

pasado = np.array([5, 5, 6, 6, 9, 20, 18, 5, 6, 6, 7, 9, 22, 19])
print(como_la_semana_pasada(pasado, 9))
''',
        "solucion": r'''
import numpy as np

def como_la_semana_pasada(pasado, dias):
    return np.array([pasado[-7 + i % 7] for i in range(dias)])

def error(real, dicho):
    return np.mean(np.abs(np.asarray(real) - np.asarray(dicho)))

pasado = np.array([5, 5, 6, 6, 9, 20, 18, 5, 6, 6, 7, 9, 22, 19])
print(como_la_semana_pasada(pasado, 9))
''',
        "pruebas": [
            ('Repite la última semana',
             'igual(np.asarray(como_la_semana_pasada(np.arange(14), 7)), np.arange(7, 14))'),
            ('Más allá de siete días, vuelve a empezar',
             'igual(np.asarray(como_la_semana_pasada(np.arange(7), 9)), np.array([0, 1, 2, 3, 4, 5, 6, 0, 1]))'),
            ('Pasarse y quedarse corto cuentan igual',
             'igual(error(np.array([10., 10.]), np.array([7., 13.])), 3)'),
        ],
    },
    {
        "id": "cortes",
        "titulo": "Examina sin hacer trampa",
        "enunciado": r'''
Barajar los días y examinar con algunos es trampa: el modelo ve el futuro. Lo honesto es cortar en un día, entrenar con lo de antes y examinar con lo de después, varias veces. Escribe `cortes(n, cuantos, dias)`: para una serie de `n` días, devuelve los `cuantos` últimos exámenes, del más antiguo al más reciente. Cada uno es `(fin_del_entreno, fin_del_examen)`, dura `dias` días y no se pisa con los demás.
''',
        "pista": r'''
El último examen acaba en `n`. El anterior, en `n - dias`. Recorre `range(cuantos, 0, -1)` para que salgan en orden.
''',
        "inicial": r'''
def cortes(n, cuantos=3, dias=7):
    ...

for entreno, examen in cortes(100) or []:
    print(f"entrena con los días 0 a {entreno - 1} y examina con los días {entreno} a {examen - 1}")
''',
        "solucion": r'''
def cortes(n, cuantos=3, dias=7):
    return [(n - k * dias, n - (k - 1) * dias) for k in range(cuantos, 0, -1)]

for entreno, examen in cortes(100) or []:
    print(f"entrena con los días 0 a {entreno - 1} y examina con los días {entreno} a {examen - 1}")
''',
        "pruebas": [
            ('El último examen llega al final',
             'igual(cortes(100, 1, 7), [(93, 100)])'),
            ('Van en orden y sin pisarse',
             'igual(cortes(100, 3, 7), [(79, 86), (86, 93), (93, 100)])'),
            ('Respeta los días de cada examen',
             'igual(cortes(50, 2, 10), [(30, 40), (40, 50)])'),
        ],
    },
]
