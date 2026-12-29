"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "lora",
        "titulo": "Un ajuste que cabe en nada",
        "enunciado": r'''
LoRA deja quieta la matriz grande `W` y entrena dos pequeñas, `A` y `B`. El resultado es el de siempre más una corrección: `x @ W + (x @ A @ B) * escala`. Escribe dos funciones:

- `con_lora(x, W, A, B, escala)`: la salida corregida.
- `parametros(entrada, salida, rango)`: cuántos números se entrenan.
''',
        "pista": r'''
`A` mide entrada × rango y `B` mide rango × salida. Los parámetros son la suma de las casillas de las dos.
''',
        "inicial": r'''
import numpy as np

def con_lora(x, W, A, B, escala=1.0):
    ...

def parametros(entrada, salida, rango):
    ...

print("matriz entera:", 4096 * 4096)
print("LoRA de rango 8:", parametros(4096, 4096, 8))
''',
        "solucion": r'''
import numpy as np

def con_lora(x, W, A, B, escala=1.0):
    return x @ W + (x @ A @ B) * escala

def parametros(entrada, salida, rango):
    return entrada * rango + rango * salida

print("matriz entera:", 4096 * 4096)
print("LoRA de rango 8:", parametros(4096, 4096, 8))
''',
        "pruebas": [
            ('Con B a ceros, nada cambia',
             'x = np.array([[1., 2.]]); W = np.array([[1., 0.], [0., 3.]]); igual(con_lora(x, W, np.ones((2, 1)), np.zeros((1, 2))), x @ W)'),
            ('Suma la corrección con su escala',
             'igual(con_lora(np.array([[1., 2.]]), np.zeros((2, 1)), np.array([[1.], [1.]]), np.array([[10.]]), 0.5), np.array([[15.]]))'),
            ('Con rango 8, una matriz de 4096 × 4096 se queda en 65.536 números',
             'igual(parametros(4096, 4096, 8), 65536)'),
            ('Funciona si la matriz no es cuadrada',
             'igual(parametros(100, 10, 2), 220)'),
        ],
    },
    {
        "id": "dpo",
        "titulo": "Aprende de una comparación",
        "enunciado": r'''
DPO aprende de pares: a la gente le gustó más una respuesta que otra. Mide cuánto ha subido el modelo la buena respecto al original, y cuánto la mala. La pérdida es

$$-\log \sigma\big(\beta\,(\text{subida de la buena} - \text{subida de la mala})\big)$$

donde $\sigma(z) = 1 / (1 + e^{-z})$. Recibes logaritmos de probabilidades, así que una subida es una resta.
''',
        "pista": r'''
La subida de la buena es `buena - buena_ref`. Junta las dos en `z`, multiplica por `beta` y aplica la sigmoide.
''',
        "inicial": r'''
import numpy as np

def perdida_dpo(buena, mala, buena_ref, mala_ref, beta=1.0):
    ...

print("sin cambios:       ", perdida_dpo(-2.0, -2.0, -2.0, -2.0))
print("sube la buena:     ", perdida_dpo(-1.0, -3.0, -2.0, -2.0))
print("sube la que no era:", perdida_dpo(-3.0, -1.0, -2.0, -2.0))
''',
        "solucion": r'''
import numpy as np

def perdida_dpo(buena, mala, buena_ref, mala_ref, beta=1.0):
    z = beta * ((buena - buena_ref) - (mala - mala_ref))
    return -np.log(1 / (1 + np.exp(-z)))

print("sin cambios:       ", perdida_dpo(-2.0, -2.0, -2.0, -2.0))
print("sube la buena:     ", perdida_dpo(-1.0, -3.0, -2.0, -2.0))
print("sube la que no era:", perdida_dpo(-3.0, -1.0, -2.0, -2.0))
''',
        "pruebas": [
            ('Sin cambios, la pérdida es log(2)',
             'igual(perdida_dpo(-2., -5., -2., -5.), np.log(2))'),
            ('Subir la buena la reduce',
             'igual(perdida_dpo(-1., -3., -2., -2.), np.log(1 + np.exp(-2)))'),
            ('Solo importa el cambio respecto al original',
             'igual(perdida_dpo(-1., -9., -1., -9.), np.log(2))'),
            ('Beta multiplica la diferencia',
             'igual(perdida_dpo(-1., -3., -2., -2., beta=.5), np.log(1 + np.exp(-1)))'),
        ],
    },
]
