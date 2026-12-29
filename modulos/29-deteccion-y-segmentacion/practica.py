"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "iou",
        "titulo": "¿Cuánto se pisan dos cajas?",
        "enunciado": r'''
Para saber si un detector ha acertado se compara su caja con la buena: el área que comparten dividida entre el área que ocupan entre las dos. Escribe `iou(a, b)`. Una caja es `(x0, y0, x1, y1)`.
''',
        "pista": r'''
La zona común empieza en el mayor de los principios y acaba en el menor de los finales. Si sale un lado negativo, no se tocan: usa `max(0, …)`. La unión es la suma de las áreas menos lo común.
''',
        "inicial": r'''
def iou(a, b):
    ...

print(iou((0, 0, 10, 10), (5, 0, 15, 10)))
''',
        "solucion": r'''
def iou(a, b):
    ancho = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    alto = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    comun = ancho * alto
    area = lambda c: (c[2] - c[0]) * (c[3] - c[1])
    return comun / (area(a) + area(b) - comun)

print(iou((0, 0, 10, 10), (5, 0, 15, 10)))
''',
        "pruebas": [
            ('La misma caja da 1',
             'igual(iou((1, 2, 5, 9), (1, 2, 5, 9)), 1)'),
            ('A medias da un tercio',
             'igual(iou((0, 0, 10, 10), (5, 0, 15, 10)), 1 / 3)'),
            ('Si no se tocan, 0',
             'igual(iou((0, 0, 1, 1), (5, 5, 6, 6)), 0)'),
            ('Una dentro de otra',
             'igual(iou((0, 0, 10, 10), (0, 0, 5, 5)), .25)'),
        ],
    },
    {
        "id": "sin-repetir",
        "titulo": "Una caja por objeto",
        "enunciado": r'''
Un detector suele señalar el mismo objeto varias veces. Escribe `sin_repetir(cajas, puntos, tope)`: mira las cajas de más a menos puntos y quédate con una solo si no pisa más de `tope` a ninguna de las guardadas. Devuelve las posiciones guardadas, en ese orden. La función `iou` ya está hecha.
''',
        "pista": r'''
`sorted(range(len(cajas)), key=lambda i: -puntos[i])` da las posiciones de más a menos puntos.
''',
        "inicial": r'''
def iou(a, b):
    ancho = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    alto = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    comun = ancho * alto
    return comun / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - comun)

def sin_repetir(cajas, puntos, tope=0.5):
    ...

cajas = [(0, 0, 10, 10), (1, 0, 11, 10), (30, 30, 40, 40)]
print(sin_repetir(cajas, [0.8, 0.9, 0.7]))
''',
        "solucion": r'''
def iou(a, b):
    ancho = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    alto = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    comun = ancho * alto
    return comun / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - comun)

def sin_repetir(cajas, puntos, tope=0.5):
    guardadas = []
    for i in sorted(range(len(cajas)), key=lambda i: -puntos[i]):
        if all(iou(cajas[i], cajas[j]) <= tope for j in guardadas):
            guardadas.append(i)
    return guardadas

cajas = [(0, 0, 10, 10), (1, 0, 11, 10), (30, 30, 40, 40)]
print(sin_repetir(cajas, [0.8, 0.9, 0.7]))
''',
        "pruebas": [
            ('De dos casi iguales se queda la de más puntos',
             'igual(sin_repetir([(0, 0, 10, 10), (1, 0, 11, 10), (30, 30, 40, 40)], [.8, .9, .7]), [1, 2])'),
            ('Con un tope alto las deja todas',
             'igual(sin_repetir([(0, 0, 10, 10), (1, 0, 11, 10)], [.8, .9], .95), [1, 0])'),
            ('Si no se tocan, no quita ninguna',
             'igual(sorted(sin_repetir([(0, 0, 1, 1), (5, 5, 6, 6)], [.1, .2])), [0, 1])'),
        ],
    },
]
