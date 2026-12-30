def sintoma(opcion):
    n = notas(opcion)
    falla = sum(notas(p)["larga"] > notas(p)["corta"] for p in PREGUNTAS)
    letrero = lambda cual: ("Gana, con " if n[cual] == max(n.values()) else "Pierde, con ") + num(n[cual]) + " puntos"  # noqa: E731
    mal = n["larga"] > n["corta"]
    return ver(f"Da el premio a la que no contesta en {falla} de {len(PREGUNTAS)} preguntas." if falla else "En las tres preguntas gana la que contesta.",
               charla(("Pregunta", opcion, "yo"), (letrero("corta"), PREGUNTAS[opcion]["corta"], "nota" if mal else "ia"), (letrero("larga"), PREGUNTAS[opcion]["larga"], "mal" if mal else "nota")))


def pista_relleno(opcion):
    w = entrenar()
    return ver("No contesta ni mejor ni peor. Solo es más larga, y la nota sube.", barras("«Abre a las nueve», con palabras de relleno", [(f"{p} palabras", max(nota(w, 1, p), 0), num(nota(w, 1, p))) for p in (4, 25, 50, 100)]))


def pista_ejemplos(opcion):
    larga = np.mean([e[1] > o[1] for e, o in PARES])
    mejor = np.mean([e[0] > o[0] for e, o in PARES])
    return ver(f"La elegida contestaba mejor el {pct(mejor)} de las veces, y era la más larga el {pct(larga)}.",
               puntos("Las respuestas de los pares", "palabras", "cuánto contesta", ("elegida", [(e[1], e[0]) for e, _ in PARES[:100]]), ("descartada", [(o[1], o[0]) for _, o in PARES[:100]])))


def pista_orden(opcion):
    n = notas(CASO_PREGUNTA)
    return ver("Puntúa cada respuesta por separado, así que el orden le da igual.", tabla(["Orden", "Nota de la corta", "Nota de la larga"], [["Primero la corta", num(n["corta"]), num(n["larga"])], ["Primero la larga", num(n["corta"]), num(n["larga"])]]))


def pista_igual(opcion):
    w = entrenar()
    return ver("Si las dos miden lo mismo, elige la que contesta. Algo sabe.", tabla(["Respuesta de 20 palabras", "Nota"], [["Contesta", num(nota(w, 1, 20))], ["No contesta", num(nota(w, 0, 20))]]))


CASO_PREGUNTA = "¿A qué hora abre la biblioteca?"
