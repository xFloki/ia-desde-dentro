"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "error",
        "titulo": "El error de una recta",
        "enunciado": r'''
Una recta predice con `w * x + b`. Escribe `error(w, b, x, y)`: la media de las diferencias al cuadrado entre lo que predice y el valor real `y`.
''',
        "pista": r'''
Resta con las matrices enteras, sin bucle: `(w * x + b - y)`. Luego eleva al cuadrado con `** 2` y usa `np.mean`.
''',
        "inicial": r'''
import numpy as np

def error(w, b, x, y):
    ...

x = np.array([1.0, 2.0, 3.0])
y = np.array([2.0, 4.0, 6.0])
print(error(1, 0, x, y))
''',
        "solucion": r'''
import numpy as np

def error(w, b, x, y):
    prediccion = w * x + b
    return np.mean((prediccion - y) ** 2)

x = np.array([1.0, 2.0, 3.0])
y = np.array([2.0, 4.0, 6.0])
print(error(1, 0, x, y))
''',
        "pruebas": [
            ('Una recta que acierta todo tiene error 0',
             'igual(error(2, 0, np.array([1., 2., 3.]), np.array([2., 4., 6.])), 0)'),
            ('Fallar por 1, 2 y 3 da 14/3',
             'igual(error(1, 0, np.array([1., 2., 3.]), np.array([2., 4., 6.])), 14 / 3)'),
            ('Tiene en cuenta b',
             'igual(error(0, 5, np.array([1., 2.]), np.array([3., 9.])), 10)'),
        ],
    },
    {
        "id": "entrenar",
        "titulo": "Bajar por el gradiente",
        "enunciado": r'''
Ahora haz que la recta aprenda. En cada paso, mueve `w` y `b` un poco en contra de su gradiente, con la tasa de aprendizaje `lr`:

- gradiente de `w`: la media de `2 * fallo * x`
- gradiente de `b`: la media de `2 * fallo`

donde `fallo` es la predicción menos el valor real. Devuelve `w` y `b`.
''',
        "pista": r'''
Calcula los dos gradientes antes de cambiar nada. Si cambias `w` y luego usas el `w` nuevo para el gradiente de `b`, ya no es el mismo paso.
''',
        "inicial": r'''
import numpy as np

def entrenar(x, y, lr=0.1, pasos=500):
    w, b = 0.0, 0.0
    for _ in range(pasos):
        fallo = w * x + b - y
        # Calcula los dos gradientes y da el paso.
        ...
    return w, b

x = np.linspace(-1, 1, 20)
y = 3 * x + 2
print(entrenar(x, y))
''',
        "solucion": r'''
import numpy as np

def entrenar(x, y, lr=0.1, pasos=500):
    w, b = 0.0, 0.0
    for _ in range(pasos):
        fallo = w * x + b - y
        grad_w = np.mean(2 * fallo * x)
        grad_b = np.mean(2 * fallo)
        w -= lr * grad_w
        b -= lr * grad_b
    return w, b

x = np.linspace(-1, 1, 20)
y = 3 * x + 2
print(entrenar(x, y))
''',
        "pruebas": [
            ('Un solo paso va en la dirección correcta y mide lo que toca',
             'igual(entrenar(np.array([1., 2.]), np.array([2., 4.]), lr=0.1, pasos=1), (1.0, 0.6))'),
            ('Encuentra la recta 3x + 2',
             'x = np.linspace(-1, 1, 20); igual(entrenar(x, 3 * x + 2), (3, 2), 1e-3)'),
            ('También con pendiente negativa',
             'x = np.linspace(-1, 1, 20); igual(entrenar(x, -4 * x + 1), (-4, 1), 1e-3)'),
        ],
    },
]
