"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "trocear",
        "titulo": "Parte el documento en trozos",
        "enunciado": r'''
Antes de buscar hay que partir los documentos. Escribe `trocear(texto, tamano, solape)`, que devuelve trozos de `tamano` palabras. Cada trozo repite las últimas `solape` palabras del anterior, para no cortar una idea por la mitad. Para en cuanto un trozo llegue al final del texto.
''',
        "pista": r'''
Entre el principio de un trozo y el del siguiente hay `tamano - solape` palabras. `" ".join(lista)` vuelve a juntar las palabras.
''',
        "inicial": r'''
def trocear(texto, tamano=5, solape=2):
    palabras = texto.split()
    ...

texto = "el plazo para devolver un pedido es de treinta días desde la entrega"
for trozo in trocear(texto) or []:
    print("-", trozo)
''',
        "solucion": r'''
def trocear(texto, tamano=5, solape=2):
    palabras = texto.split()
    trozos, inicio = [], 0
    while True:
        trozos.append(" ".join(palabras[inicio:inicio + tamano]))
        if inicio + tamano >= len(palabras):
            return trozos
        inicio += tamano - solape

texto = "el plazo para devolver un pedido es de treinta días desde la entrega"
for trozo in trocear(texto) or []:
    print("-", trozo)
''',
        "pruebas": [
            ('Sin solape, parte y ya está',
             'igual(trocear("a b c d", 2, 0), ["a b", "c d"])'),
            ('Con solape, repite el final del anterior',
             'igual(trocear("a b c d e", 3, 1), ["a b c", "c d e"])'),
            ('El último trozo puede ser más corto',
             'igual(trocear("a b c d e", 2, 0), ["a b", "c d", "e"])'),
            ('Un texto corto es un solo trozo',
             'igual(trocear("a b", 5, 2), ["a b"])'),
        ],
    },
    {
        "id": "fusion",
        "titulo": "Une dos buscadores",
        "enunciado": r'''
Un buscador por palabras y otro por significado dan listas distintas. La fusión RRF las une mirando solo el puesto: cada documento suma `1 / (k + puesto)` por cada lista en la que sale, contando desde 1. Escribe `fusion(listas, k)`, que devuelve los documentos de más a menos puntos.
''',
        "pista": r'''
`enumerate(lista, 1)` da los puestos empezando por 1. Acumula en un diccionario con `puntos.get(doc, 0)`.
''',
        "inicial": r'''
def fusion(listas, k=60):
    ...

por_palabras = ["envíos", "devoluciones", "pagos"]
por_significado = ["devoluciones", "garantía", "envíos"]
print(fusion([por_palabras, por_significado]))
''',
        "solucion": r'''
def fusion(listas, k=60):
    puntos = {}
    for lista in listas:
        for puesto, doc in enumerate(lista, 1):
            puntos[doc] = puntos.get(doc, 0) + 1 / (k + puesto)
    return sorted(puntos, key=puntos.get, reverse=True)

por_palabras = ["envíos", "devoluciones", "pagos"]
por_significado = ["devoluciones", "garantía", "envíos"]
print(fusion([por_palabras, por_significado]))
''',
        "pruebas": [
            ('Salir en las dos listas gana a ser primero en una',
             'igual(fusion([["a", "b"], ["c", "b"]])[0], "b")'),
            ('Con una sola lista, el orden no cambia',
             'igual(fusion([["x", "y", "z"]]), ["x", "y", "z"])'),
            ('No repite documentos',
             'igual(sorted(fusion([["a", "b"], ["b", "a", "c"]])), ["a", "b", "c"])'),
            ('Con una k pequeña pesa más el primer puesto',
             'igual(fusion([["a", "z", "y", "b"], ["c", "w", "v", "b"]], k=0)[0] in ("a", "c"), True)'),
        ],
    },
]
