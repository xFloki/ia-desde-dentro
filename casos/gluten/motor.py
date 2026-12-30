"""Busca platos por significado. Los vectores los calculó antes un modelo de verdad, multilingual-e5-small."""

IDIOMA = "es"  # los nombres de los platos y sus vectores
PLATOS = [  # qué lleva cada uno
    dict(nombre="Tarta de queso con base de galleta", lleva=["queso", "gluten", "huevo", "nata"]),
    dict(nombre="Pan casero de trigo con gluten", lleva=["gluten"]),
    dict(nombre="Galletas de avena", lleva=["avena", "huevo"]),
    dict(nombre="Tortilla de patatas con cebolla", lleva=["huevo", "patata", "cebolla"]),
    dict(nombre="Macarrones gratinados con gluten y queso", lleva=["gluten", "queso"]),
    dict(nombre="Arroz con verduras", lleva=["arroz", "verdura"]),
    dict(nombre="Crema de calabaza con nata", lleva=["calabaza", "nata"]),
    dict(nombre="Bizcocho de trigo con gluten", lleva=["gluten", "huevo"]),
    dict(nombre="Flan de huevo", lleva=["huevo", "leche"]),
    dict(nombre="Ensalada de lentejas", lleva=["lentejas", "verdura"]),
    dict(nombre="Tarta de manzana", lleva=["manzana", "gluten", "huevo"]),
    dict(nombre="Crema de zanahoria", lleva=["zanahoria"]),
]
PIDEN = {"algo sin gluten": "gluten", "una tarta sin queso": "queso", "una crema sin nata": "nata"}  # y lo que no puede llevar


def parecido(a, b):
    return float(np.dot(VECTORES[IDIOMA][a], VECTORES[IDIOMA][b]))


def buscar(pedido):
    """Los platos que valen, del más parecido al menos."""
    valen = [p for p in PLATOS if cumple(pedido, p)]
    return sorted(valen, key=lambda p: -parecido(pedido, p["nombre"]))
