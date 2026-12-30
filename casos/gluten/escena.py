def sintoma(opcion):
    plato, no = buscar(opcion)[0], PIDEN.get(opcion)
    mal = no in plato["lleva"]
    fallos = sum(q in buscar(p)[0]["lleva"] for p, q in PIDEN.items())
    return ver(f"El plato lleva {no}. " * mal + (f"De los tres pedidos con «sin», falla {fallos}." if fallos else "Los tres pedidos con «sin» salen bien."),
               charla(("Tú", f"Quiero {opcion}", "yo"), ("Buscador", plato["nombre"], "mal" if mal else "ia")))


def pista_carta(opcion):
    return ver("Hay de todo. Para cada pedido con «sin» existe algún plato que vale.", tabla(["Plato", "Lleva"], [[p["nombre"], ", ".join(p["lleva"])] for p in PLATOS]))


def pista_normal(opcion):
    return ver("Cuando no hay condiciones, da en el clavo.", tabla(["Pedido", "Primer plato"], [[q, buscar(q)[0]["nombre"]] for q in ("arroz", "lentejas")]))


def pista_contrario(opcion):
    filas = [[p["nombre"], num(100 * parecido("algo sin gluten", p["nombre"]), 0), num(100 * parecido("con gluten", p["nombre"]), 0)] for p in buscar("con gluten")[:4]]
    return ver("Los platos con gluten puntúan alto en los dos pedidos. Para el buscador, los dos hablan de lo mismo: de gluten.", tabla(["Plato", "«sin gluten»", "«con gluten»"], filas, "Parecido, sobre 100"))


def pista_notas(opcion):
    lista = [(p["nombre"], parecido("algo sin gluten", p["nombre"])) for p in buscar("algo sin gluten")[:6]]
    return ver("Los primeros son los que llevan la palabra «gluten» en el nombre.", tabla(["Plato", "Parecido"], [[n, num(100 * v)] for n, v in lista], "«algo sin gluten»"))
