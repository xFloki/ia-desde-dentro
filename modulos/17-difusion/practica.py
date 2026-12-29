"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "ensuciar",
        "titulo": "Ensucia una imagen",
        "enunciado": r'''
La difusión aprende a limpiar, así que primero hay que ensuciar. Con `limpio` entre 0 y 1, que dice cuánto queda del original, la mezcla es

$$x_t = \sqrt{\text{limpio}}\; x_0 + \sqrt{1 - \text{limpio}}\; \text{ruido}$$

Escribe `ensuciar(x0, limpio, ruido)` y la vuelta, `limpiar(xt, limpio, ruido)`, que recupera `x0` si sabes qué ruido se puso. Eso es lo que la red aprende a adivinar.
''',
        "pista": r'''
Para la vuelta, despeja `x0` de la fórmula: resta el ruido con su peso y divide entre la raíz de `limpio`.
''',
        "inicial": r'''
import numpy as np

def ensuciar(x0, limpio, ruido):
    ...

def limpiar(xt, limpio, ruido):
    ...

x0 = np.array([1.0, -1.0, 0.5])
ruido = np.array([0.3, -1.2, 0.8])
xt = ensuciar(x0, 0.5, ruido)
print("sucio: ", xt)
print("limpio:", limpiar(xt, 0.5, ruido))
''',
        "solucion": r'''
import numpy as np

def ensuciar(x0, limpio, ruido):
    return np.sqrt(limpio) * x0 + np.sqrt(1 - limpio) * ruido

def limpiar(xt, limpio, ruido):
    return (xt - np.sqrt(1 - limpio) * ruido) / np.sqrt(limpio)

x0 = np.array([1.0, -1.0, 0.5])
ruido = np.array([0.3, -1.2, 0.8])
xt = ensuciar(x0, 0.5, ruido)
print("sucio: ", xt)
print("limpio:", limpiar(xt, 0.5, ruido))
''',
        "pruebas": [
            ('Con limpio = 1 no cambia nada',
             'igual(ensuciar(np.array([1., 2.]), 1., np.array([9., 9.])), np.array([1., 2.]))'),
            ('Con limpio = 0 solo queda ruido',
             'igual(ensuciar(np.array([1., 2.]), 0., np.array([9., 8.])), np.array([9., 8.]))'),
            ('Usa las raíces, no los valores',
             'igual(ensuciar(np.array([1.]), .64, np.array([1.])), np.array([1.4]))'),
            ('Limpiar deshace lo que hace ensuciar',
             'igual(limpiar(.6 * np.array([2., 3.]) + .8 * np.array([1., -1.]), .36, np.array([1., -1.])), np.array([2., 3.]))'),
        ],
    },
    {
        "id": "guia",
        "titulo": "Haz caso a lo que te piden",
        "enunciado": r'''
Para que el dibujo siga la petición se calcula dos veces: con ella y sin ella. La diferencia dice hacia dónde tira la petición, y la guía exagera ese tirón: `sin + guia * (con - sin)`.

Escribe `generar(velocidad, x, guia, pasos)`. `velocidad(x, t, clase)` dice hacia dónde moverse; con `clase=None` no hay petición y con `clase=1` sí. Empieza en `t = 0` y da `pasos` pasos iguales hasta `t = 1`, sumando la velocidad por el tamaño del paso.
''',
        "pista": r'''
El tamaño del paso es `1 / pasos` y en el paso `i` el tiempo es `i / pasos`.
''',
        "inicial": r'''
def generar(velocidad, x, guia=1.0, pasos=10):
    ...
    return x

# Sin petición, los puntos van hacia la derecha a velocidad 1. Con ella, a velocidad 2.
def velocidad(x, t, clase):
    return 1.0 if clase is None else 2.0

for guia in (0, 1, 3):
    print(guia, generar(velocidad, 0.0, guia))
''',
        "solucion": r'''
def generar(velocidad, x, guia=1.0, pasos=10):
    for i in range(pasos):
        t = i / pasos
        sin = velocidad(x, t, None)
        con = velocidad(x, t, 1)
        x = x + (sin + guia * (con - sin)) / pasos
    return x

# Sin petición, los puntos van hacia la derecha a velocidad 1. Con ella, a velocidad 2.
def velocidad(x, t, clase):
    return 1.0 if clase is None else 2.0

for guia in (0, 1, 3):
    print(guia, generar(velocidad, 0.0, guia))
''',
        "pruebas": [
            ('Con guía 0 no hace caso a la petición',
             'igual(generar(lambda x, t, c: 1. if c is None else 2., 0., 0), 1.)'),
            ('Con guía 3 exagera',
             'igual(generar(lambda x, t, c: 1. if c is None else 2., 0., 3), 4.)'),
            ('Pasa el tiempo correcto en cada paso',
             'v = []; generar(lambda x, t, c: v.append(t) or 0., 0., 1, 4); igual(sorted(set(v)), [0, .25, .5, .75])'),
            ('La velocidad depende de dónde va el punto',
             'igual(generar(lambda x, t, c: x, 1., 1, 2), 2.25)'),
        ],
    },
]
