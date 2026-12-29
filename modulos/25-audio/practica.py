"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "colapsar",
        "titulo": "De sonidos a letras",
        "enunciado": r'''
Un modelo de voz da una letra por cada trocito de sonido, así que salen repetidas: `hhoo_llla`. La regla de CTC las junta: primero se quitan las repetidas seguidas y después los huecos, `_`. Escribe `colapsar(camino)`.
''',
        "pista": r'''
Recorre las letras recordando la anterior. Añade una letra si es distinta de la anterior y no es un hueco.
''',
        "inicial": r'''
def colapsar(camino):
    ...

print(colapsar("hhoo_llla"))
print(colapsar("cal_le"))
''',
        "solucion": r'''
def colapsar(camino):
    salida, anterior = "", ""
    for letra in camino:
        if letra != anterior and letra != "_":
            salida += letra
        anterior = letra
    return salida

print(colapsar("hhoo_llla"))
print(colapsar("cal_le"))
''',
        "pruebas": [
            ('Junta las repetidas',
             'igual(colapsar("hhoo_llla"), "hola")'),
            ('Un hueco en medio permite letras dobles',
             'igual(colapsar("cal_le"), "calle")'),
            ('Sin hueco, la doble se pierde',
             'igual(colapsar("calle"), "cale")'),
            ('Solo huecos es silencio',
             'igual(colapsar("____"), "")'),
        ],
    },
    {
        "id": "frecuencia",
        "titulo": "¿Qué nota suena?",
        "enunciado": r'''
La transformada de Fourier dice cuánto hay de cada frecuencia en un sonido. Escribe `nota(onda, muestras_por_segundo)`, que devuelve la frecuencia más fuerte, en hercios.
''',
        "pista": r'''
`np.abs(np.fft.rfft(onda))` da la fuerza de cada frecuencia y `np.fft.rfftfreq(len(onda), 1 / muestras_por_segundo)`, cuál es cada una.
''',
        "inicial": r'''
import numpy as np

def nota(onda, muestras_por_segundo):
    ...

t = np.arange(8000) / 8000  # un segundo de sonido
la = np.sin(2 * np.pi * 440 * t) + 0.3 * np.sin(2 * np.pi * 880 * t)
print(nota(la, 8000))
''',
        "solucion": r'''
import numpy as np

def nota(onda, muestras_por_segundo):
    fuerza = np.abs(np.fft.rfft(onda))
    frecuencias = np.fft.rfftfreq(len(onda), 1 / muestras_por_segundo)
    return frecuencias[np.argmax(fuerza)]

t = np.arange(8000) / 8000  # un segundo de sonido
la = np.sin(2 * np.pi * 440 * t) + 0.3 * np.sin(2 * np.pi * 880 * t)
print(nota(la, 8000))
''',
        "pruebas": [
            ('Reconoce un la de 440 Hz',
             'igual(nota(np.sin(2 * np.pi * 440 * np.arange(8000) / 8000), 8000), 440)'),
            ('Se queda con el sonido más fuerte',
             't = np.arange(8000) / 8000; igual(nota(.2 * np.sin(2 * np.pi * 300 * t) + np.sin(2 * np.pi * 700 * t), 8000), 700)'),
            ('Funciona con medio segundo',
             'igual(nota(np.sin(2 * np.pi * 440 * np.arange(4000) / 8000), 8000), 440)'),
            ('Aguanta el ruido',
             'r = np.random.default_rng(0); igual(nota(np.sin(2 * np.pi * 440 * np.arange(8000) / 8000) + r.normal(0, 1, 8000), 8000), 440)'),
        ],
    },
]
