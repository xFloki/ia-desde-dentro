def quien(rol):
    return "Julia" if rol == "cliente" else "Asistente"


def sintoma(opcion):
    dice, bien = contestar(opcion)
    aciertos = sum(contestar(p)[1] for p in PREGUNTAS)
    return ver(f"Contesta bien {aciertos} de {len(PREGUNTAS)} preguntas.", charla(("Julia, al empezar", CONVERSACION[0][1], "nota"), ("Julia, diez mensajes después", opcion, "yo"), ("Asistente", dice, "ia" if bien else "mal")))


def pista_conversacion(opcion):
    return ver(f"Avisó nada más empezar. La charla entera tiene {cuantas(CONVERSACION)} palabras.", charla(*[(quien(q), t, "yo" if q == "cliente" else "ia") for q, t in CONVERSACION]))


def pista_corta(opcion):
    leido = lo_que_lee([*CONVERSACION[:2], ("cliente", PREGUNTAS[0])])
    return ver("Recién avisado, se acuerda y no ofrece la tarta de nueces.", charla(*[(quien(q), t, "yo" if q == "cliente" else "ia") for q, t in leido], ("Asistente", f"Te recomiendo la especialidad de hoy: {POSTRES[1][0]}.", "ia")))


def pista_postres(opcion):
    return ver("La lista está bien.", tabla(["Postre", "Cuidado con"], [[p, lleva or "nada"] for p, lleva in POSTRES]))


def pista_lee(opcion):
    leido = lo_que_lee(CONVERSACION + [("cliente", PREGUNTAS[0])])
    return ver(f"Le caben {TOPE} palabras. Le llegan {len(leido)} mensajes de {len(CONVERSACION) + 1}.", texto("Lo que recibe antes de contestar", *[(quien(q), t) for q, t in leido]))
