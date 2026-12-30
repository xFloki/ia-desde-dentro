def sintoma(opcion):
    a, b = nota_del_examen(), nota_en_la_calle()
    frase = "El examen promete mucho más de lo que luego cumple." if a - b > 0.15 else "El examen dice la verdad: lo que promete es más o menos lo que luego pasa."
    return ver(frase, barras("De cada 100 grabaciones, cuántas acierta", [("en el examen", a, pct(a)), ("con lavadoras nuevas", b, pct(b))]))


def pista_parecida(opcion):
    examen = repartir(MAQUINA)
    de_quien = MAQUINA[~examen][parecidas(SONIDO[~examen], SONIDO[examen])]
    misma = float((de_quien == MAQUINA[examen]).mean())
    filas = [(f"lavadora {m + 1}", f"lavadora {d + 1}") for m, d in list(zip(MAQUINA[examen], de_quien))[:6]]
    return ver(f"En el {pct(misma)} de las preguntas del examen, la grabación más parecida es de la misma lavadora.",
               tabla(["Pregunta del examen", "La más parecida que conoce"], filas))


def ruido(sonido, maquina):
    """Cuánto cambian entre sí las grabaciones de una misma lavadora."""
    return float(np.mean([sonido[maquina == m].std(0).mean() for m in np.unique(maquina)]))


def pista_micro(opcion):
    antes, ahora = ruido(SONIDO, MAQUINA), ruido(SONIDO_NUEVO, MAQUINA_NUEVA)
    return ver("Las grabaciones nuevas se oyen igual de limpias. El micrófono no es.",
               barras("Ruido de fondo", [("grabaciones viejas", antes, num(antes, 2)), ("grabaciones nuevas", ahora, num(ahora, 2))]))


def pista_mitades(opcion):
    filas = [("examen", (ROTA[repartir(MAQUINA)] == 1).mean()), ("lavadoras nuevas", (ROTA_NUEVO == 1).mean())]
    return ver("Hay tantas rotas como sanas en los dos sitios, más o menos. Decir siempre lo mismo no daría buena nota.",
               barras("Qué parte de las grabaciones es de lavadoras rotas", [(n, v, pct(v)) for n, v in filas]))


def pista_sonido(opcion):
    m = [0, 1, 2]
    return ver("Las grabaciones de una misma lavadora forman un grupito. Se las reconoce, estén rotas o no.",
               puntos("Tres lavadoras, ocho grabaciones de cada una", "un rasgo del sonido", "otro rasgo", *[(f"lavadora {k + 1}", SONIDO[MAQUINA == k][:, 1:3]) for k in m]))
