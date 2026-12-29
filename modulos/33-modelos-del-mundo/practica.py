"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "imaginar",
        "titulo": "Prueba antes de actuar",
        "enunciado": r'''
Un modelo del mundo permite ensayar en la cabeza. Escribe `imaginar(modelo, premio, s, plan)`: parte del estado `s`, aplica las acciones del plan una a una con `modelo(s, a)`, que da el estado siguiente, y suma `premio(s)` de cada estado al que llega. Después, `mejor_plan(modelo, premio, s, planes)` devuelve el plan que más premio suma.
''',
        "pista": r'''
`max(planes, key=...)` se queda con el mejor. No cuentes el premio del estado de partida: ahí ya estabas.
''',
        "inicial": r'''
def imaginar(modelo, premio, s, plan):
    ...

def mejor_plan(modelo, premio, s, planes):
    ...

# Un punto en una línea que quiere llegar al 3.
modelo = lambda s, a: s + a
premio = lambda s: -abs(s - 3)
print(imaginar(modelo, premio, 0, [1, 1, 1]))
''',
        "solucion": r'''
def imaginar(modelo, premio, s, plan):
    total = 0
    for a in plan:
        s = modelo(s, a)
        total += premio(s)
    return total

def mejor_plan(modelo, premio, s, planes):
    return max(planes, key=lambda plan: imaginar(modelo, premio, s, plan))

# Un punto en una línea que quiere llegar al 3.
modelo = lambda s, a: s + a
premio = lambda s: -abs(s - 3)
print(imaginar(modelo, premio, 0, [1, 1, 1]))
''',
        "pruebas": [
            ('Suma el premio de cada estado al que llega',
             'igual(imaginar(lambda s, a: s + a, lambda s: s, 0, [1, 1, 1]), 6)'),
            ('Un plan vacío no suma nada',
             'igual(imaginar(lambda s, a: s + a, lambda s: 100, 0, []), 0)'),
            ('Elige el plan que lleva al 3',
             'igual(mejor_plan(lambda s, a: s + a, lambda s: -abs(s - 3), 0, [[1, 1, 1], [3, 0, 0], [-1, 0, 0]]), [3, 0, 0])'),
        ],
    },
    {
        "id": "deriva",
        "titulo": "Los errores se acumulan",
        "enunciado": r'''
El modelo se equivoca un poco en cada paso, y cada paso parte del error anterior. Escribe `deriva(real, modelo, s, acciones)`: avanza a la vez el mundo de verdad y el imaginado, cada uno desde su propio estado, y devuelve la lista de distancias entre los dos tras cada acción.
''',
        "pista": r'''
Lleva dos variables, `verdad` y `sueno`, que empiezan las dos en `s`. No corrijas la imaginada con la real: esa es la gracia.
''',
        "inicial": r'''
def deriva(real, modelo, s, acciones):
    ...

real = lambda s, a: 1.10 * s + a
modelo = lambda s, a: 1.12 * s + a  # casi igual
print(deriva(real, modelo, 1.0, [0.5] * 8))
''',
        "solucion": r'''
def deriva(real, modelo, s, acciones):
    verdad = sueno = s
    distancias = []
    for a in acciones:
        verdad, sueno = real(verdad, a), modelo(sueno, a)
        distancias.append(abs(verdad - sueno))
    return distancias

real = lambda s, a: 1.10 * s + a
modelo = lambda s, a: 1.12 * s + a  # casi igual
print(deriva(real, modelo, 1.0, [0.5] * 8))
''',
        "pruebas": [
            ('Un modelo perfecto no se desvía',
             'igual(deriva(lambda s, a: s + a, lambda s, a: s + a, 0., [1, 2, 3]), [0., 0., 0.])'),
            ('Un error de 1 por paso se acumula',
             'igual(deriva(lambda s, a: s + a, lambda s, a: s + a + 1, 0., [5, 5, 5]), [1., 2., 3.])'),
            ('Si el mundo multiplica, el error crece más deprisa',
             'igual(deriva(lambda s, a: 2 * s, lambda s, a: 2 * s + 1, 1., [0, 0, 0]), [1., 3., 7.])'),
        ],
    },
]
