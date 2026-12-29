"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "factores",
        "titulo": "Adivina la nota",
        "enunciado": r'''
La factorización da a cada persona y a cada película unos pocos números. La nota prevista es la media general, más la manía de la persona, más la fama de la película, más el producto escalar de sus números. Escribe `paso(nota, media, bu, bi, p, q, lr)`: calcula el fallo, `nota - prevista`, y devuelve los nuevos `bu, bi, p, q`.

- `bu` y `bi` suben `lr * fallo`.
- `p` sube `lr * fallo * q`, y `q` sube `lr * fallo * p`.
''',
        "pista": r'''
Usa los valores viejos en las cuatro cuentas: si guardas ya la `p` nueva, la `q` sale mal. Devolverlo todo en una sola línea lo evita.
''',
        "inicial": r'''
import numpy as np

def paso(nota, media, bu, bi, p, q, lr=0.1):
    ...
    return bu, bi, p, q

bu, bi, p, q = 0.0, 0.0, np.array([0.1, 0.2]), np.array([0.3, 0.1])
for _ in range(30):
    bu, bi, p, q = paso(5, 3, bu, bi, p, q)
print("nota prevista:", 3 + bu + bi + p @ q)
''',
        "solucion": r'''
import numpy as np

def paso(nota, media, bu, bi, p, q, lr=0.1):
    fallo = nota - (media + bu + bi + p @ q)
    return bu + lr * fallo, bi + lr * fallo, p + lr * fallo * q, q + lr * fallo * p

bu, bi, p, q = 0.0, 0.0, np.array([0.1, 0.2]), np.array([0.3, 0.1])
for _ in range(30):
    bu, bi, p, q = paso(5, 3, bu, bi, p, q)
print("nota prevista:", 3 + bu + bi + p @ q)
''',
        "pruebas": [
            ('Si acierta, no cambia nada',
             'bu, bi, p, q = paso(4, 3, .5, .5, np.zeros(2), np.zeros(2)); igual((bu, bi), (.5, .5)); igual(p, np.zeros(2))'),
            ('Las manías suben con el fallo',
             'igual(paso(5, 3, 0., 0., np.zeros(2), np.zeros(2))[:2], (.2, .2))'),
            ('Usa los valores viejos para p y para q',
             'bu, bi, p, q = paso(5, 3, 0., 0., np.array([1.]), np.array([1.])); igual((p[0], q[0]), (1.1, 1.1)); p, q = paso(3, 0, 0., 0., np.array([1.]), np.array([2.]), 1.)[2:]; igual((p[0], q[0]), (3., 3.))'),
            ('Tras 60 pasos acierta la nota',
             'e = (0., 0., np.array([.1, .2]), np.array([.3, .1])); [e := paso(5, 3, *e) for _ in range(60)]; igual(3 + e[0] + e[1] + e[2] @ e[3], 5, 1e-3)'),
        ],
    },
    {
        "id": "variada",
        "titulo": "Una lista con variedad",
        "enunciado": r'''
Un recomendador que solo repite lo que ya te gusta acaba aburriendo. Escribe `lista(notas, genero, k, por_genero)`: las `k` películas con más nota, de más a menos, sin poner más de `por_genero` de un mismo género. `notas` y `genero` son diccionarios con el título como clave.
''',
        "pista": r'''
Recorre los títulos ordenados por nota y lleva la cuenta de cuántas has puesto de cada género.
''',
        "inicial": r'''
def lista(notas, genero, k=3, por_genero=1):
    ...

notas = {"Alien": 9.5, "Aliens": 9.3, "Predator": 9.0, "Amelie": 8.1, "Up": 7.9}
genero = {"Alien": "terror", "Aliens": "terror", "Predator": "terror", "Amelie": "romance", "Up": "animación"}
print(lista(notas, genero))
''',
        "solucion": r'''
def lista(notas, genero, k=3, por_genero=1):
    elegidas, cuantas = [], {}
    for titulo in sorted(notas, key=notas.get, reverse=True):
        g = genero[titulo]
        if len(elegidas) < k and cuantas.get(g, 0) < por_genero:
            elegidas.append(titulo)
            cuantas[g] = cuantas.get(g, 0) + 1
    return elegidas

notas = {"Alien": 9.5, "Aliens": 9.3, "Predator": 9.0, "Amelie": 8.1, "Up": 7.9}
genero = {"Alien": "terror", "Aliens": "terror", "Predator": "terror", "Amelie": "romance", "Up": "animación"}
print(lista(notas, genero))
''',
        "pruebas": [
            ('Una por género',
             'igual(lista({"a": 9, "b": 8, "c": 7}, {"a": "x", "b": "x", "c": "y"}, 2, 1), ["a", "c"])'),
            ('Con dos por género entran dos',
             'igual(lista({"a": 9, "b": 8, "c": 7}, {"a": "x", "b": "x", "c": "y"}, 2, 2), ["a", "b"])'),
            ('No pasa de k',
             'igual(lista({"a": 1, "b": 2, "c": 3}, {"a": "x", "b": "y", "c": "z"}, 2, 1), ["c", "b"])'),
        ],
    },
]
