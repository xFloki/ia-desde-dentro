NOMBRES = {"buscar_tren": "Busca un tren", "buscar_hotel": "Busca un hotel"}


def sintoma(opcion):
    pasos, historial, acaba = trabajar()
    lineas = [(NOMBRES[h], r, "ia" if h not in [x for x, _ in pasos[:i]] else "mal") for i, (h, r) in enumerate(pasos)]
    fin = ("Agente", "Listo: ya tienes tren y hotel.", "ia") if acaba else ("Aviso", "Presupuesto agotado. No hay hotel.", "nota")
    gasto = num(len(pasos) * PRECIO, 2)
    return ver(f"Ha terminado en {len(pasos)} pasos y ha gastado {gasto} €." if acaba else f"Ha dado {len(pasos)} pasos, ha gastado {gasto} € y no ha acabado.", charla(("Raúl", historial[0]["texto"], "yo"), *lineas, fin))


def pista_herramienta(opcion):
    return ver("Funciona. Contesta lo mismo cada vez que se le pregunta.", tabla(["Intento", "Respuesta"], [[i + 1, SABE_HACER["buscar_tren"]()] for i in range(3)]))


def pista_historial(opcion):
    papeles = {"usuario": "Pide", "llamada": "Hace", "resultado": "Le contestan"}
    return ver("Está todo lo que ha hecho. No hay ni una respuesta.", texto("Su historial después de ocho pasos", *[(papeles[m["papel"]], m.get("texto") or NOMBRES[m["de"]]) for m in trabajar()[1]]))


def pista_pasos(opcion):
    global PASOS
    antes, filas = PASOS, []
    for PASOS in (8, 20, 100):
        pasos, _, acaba = trabajar()
        filas.append([PASOS, num(len(pasos) * PRECIO, 2) + " €", "sí" if acaba else "no"])
    PASOS = antes
    return ver("Con cien pasos tampoco acaba. Solo sale más caro.", tabla(["Pasos", "Gasto", "¿Acaba?"], filas))


def pista_decision(opcion):
    visto = [{"papel": "resultado", "de": "buscar_tren", "texto": SABE_HACER["buscar_tren"]()}]
    return ver("Cuando ve el tren apuntado, deja de buscarlo.", tabla(["Lo que tiene apuntado", "Lo que decide"], [["nada", NOMBRES[decidir([])]], ["el tren", NOMBRES[decidir(visto)]]]))
