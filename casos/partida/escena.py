def marcar(pregunta, trozo):
    return re.sub("(?i)(" + "|".join(PREGUNTAS[pregunta]) + ")", r"[[\1]]", trozo)


def sintoma(opcion):
    trozos = trocear(NORMAS)
    trozo, bien = contesta(opcion, trozos), sum(esta(p, contesta(p, trozos)) for p in PREGUNTAS)
    return ver(f"Contesta bien {bien} de {len(PREGUNTAS)} preguntas.", charla(("Tú", opcion, "yo"), ("Buscador", f"«{trozo}»", "ia" if esta(opcion, trozo) else "mal")))


def pista_documento(opcion):
    return ver("Las cinco respuestas están en las normas, bien escritas y una sola vez.", texto("Las normas, enteras", ("", re.sub("(quince días|veintisiete grados|un euro|primer martes|acompañados por un adulto)", r"[[\1]]", NORMAS))))


def pista_buscador(opcion):
    filas = [(t, num(n)) for t, n in buscar(opcion, trocear(NORMAS))[:3]]
    return ver("El buscador pone primero el trozo que más palabras comparte con la pregunta. Hace lo que debe.", tabla(["Trozo", "Puntos"], filas, "Los tres trozos mejor puntuados", [0]))


def pista_trozos(opcion):
    return ver(f"Antes de buscar, las normas se cortan en trozos de {TAM} palabras.", texto("Los trozos que ve el buscador", *[(str(i + 1), t) for i, t in enumerate(trocear(NORMAS))]))


def pista_frases(opcion):
    frases = re.split(r"(?<=\.) ", NORMAS)
    return ver("Si se le da la frase entera, el mismo buscador contesta bien.",
               tabla(["Pregunta", "¿Bien?"], [(p, "sí" if esta(p, contesta(p, frases)) else "no") for p in PREGUNTAS], "Con frases enteras, copiadas a mano"))
