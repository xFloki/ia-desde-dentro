CASO = {
    "modulo": "12-busqueda-vectorial",
    "dificultad": 2,
    "sintoma": {"opciones": ["algo sin gluten", "una tarta sin queso", "una crema sin nata", "arroz"]},
    "pistas": [
        {"id": "carta", "nombre": "Leer la carta", "que": "Comprueba si hay platos que valgan."},
        {"id": "normal", "nombre": "Pedir sin condiciones", "que": "Mira si acierta cuando nadie dice «sin»."},
        {"id": "contrario", "nombre": "Pedir lo contrario", "que": "Compara «sin gluten» con «con gluten»."},
        {"id": "notas", "nombre": "Ver los parecidos", "que": "Los puntos de cada plato, de más a menos."},
    ],
    "sospechosos": [
        {"id": "carta", "texto": "En la carta no hay nada que valga", "no": "Hay varios platos sin gluten: arroz, lentejas, tortilla…"},
        {"id": "condicion", "texto": "Mide de qué se habla, no si se cumple la condición", "no": ""},
        {"id": "modelo", "texto": "El modelo de los vectores no sabe español", "no": "Lo entiende: si pides arroz, trae arroz, y si pides lentejas, lentejas."},
        {"id": "orden", "texto": "Ordena los platos al revés", "no": "El primero es el que más puntos tiene, como debe ser."},
    ],
    "culpable": "condicion",
    "inicial": '''
def cumple(pedido, plato):
    # ¿Se puede servir este plato con ese pedido?
    # plato["lleva"] es la lista de lo que lleva.
    return True
''',
    "solucion": '''
def cumple(pedido, plato):
    # Lo que va detrás de «sin» no puede estar en el plato.
    palabras = pedido.split()
    for i in range(len(palabras) - 1):
        if palabras[i] == "sin" and palabras[i + 1] in plato["lleva"]:
            return False
    return True
''',
    "pista": "Separa el pedido con `pedido.split()`. Cuando encuentres `\"sin\"`, la palabra siguiente es lo que no puede estar en `plato[\"lleva\"]`.",
    "pruebas": [
        ("Ningún «sin» trae lo que no debe", "assert all(q not in p['lleva'] for pide, q in PIDEN.items() for p in buscar(pide))"),
        ("Si no hay condición, no quita nada", "igual(len(buscar('arroz')), len(PLATOS))"),
        ("Solo quita los platos que no valen", "igual(len(buscar('una crema sin nata')), len(PLATOS) - 2)"),
    ],
}
