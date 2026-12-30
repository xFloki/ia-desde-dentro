def sintoma(opcion):
    sabe = entrenar()
    dice, hay = contar_erres(sabe, opcion), opcion.count("r")
    return ver(f"{'Bien' if dice == hay else 'Mal'}: hay {hay}. Del examen acierta {sum(contar_erres(sabe, p) == p.count('r') for p in EXAMEN)} palabras de {len(EXAMEN)}.",
               charla(("Tú", f"¿Cuántas erres tiene «{opcion}»?", "yo"), ("IA", f"Tiene {dice}.", "ia" if dice == hay else "mal")))


def pista_examen(opcion):
    sabe = entrenar()
    bien = sum(contar_erres(sabe, p) == p.count("r") for p in PALABRAS)
    return ver(f"Con las palabras que ya conocía acierta {bien} de {len(PALABRAS)}. Con las nuevas falla.",
               tabla(["Palabra nueva", "Dice", "Hay"], [[p, contar_erres(sabe, p), p.count("r")] for p in EXAMEN]))


def pista_ve(opcion):
    return ver("Cada trozo le llega como un número de una lista. Por dentro no lo ve.", texto("Así recibe las palabras", *[("", " · ".join(trocear(p))) for p in EXAMEN]))


def pista_sabe(opcion):
    sabe = entrenar()
    trozos = sorted({t for p in EXAMEN for t in trocear(p)}, key=lambda t: (t in sabe, -t.count("r"), t))[:9]
    return ver("De los trozos que ha visto poco o nunca no tiene ni idea.", tabla(["Trozo", "Erres que cree que lleva"], [[t, num(sabe[t], 1) if t in sabe else "nunca lo ha visto"] for t in trozos]))


def pista_sumar(opcion):
    sabe = entrenar()
    prueba = ["cantar", "mirar", "crear", "cerrar"]
    return ver("Con palabras que conoce, suma sin problema aunque las erres estén en trozos distintos.", tabla(["Palabra", "Trozos", "Dice", "Hay"], [[p, " · ".join(trocear(p)), contar_erres(sabe, p), p.count("r")] for p in prueba]))
