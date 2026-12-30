def dibujar(p, mirando=False):
    """El tablero con su pared alrededor, una letra por casilla."""
    n = LADO + 2
    casillas = ["#" if x in (0, n - 1) or y in (0, n - 1) else "." for y in range(n) for x in range(n)]

    def poner(casilla, letra):
        x, y = casilla[0] + 1, casilla[1] + 1
        if 0 <= x < n and 0 <= y < n:
            casillas[y * n + x] = letra
    if mirando and p["viva"]:
        for giro in GIROS:
            casilla = vecina(p["cuerpo"], p["rumbo"], giro)
            poner(casilla, "!" if choca(casilla, p["cuerpo"]) else "o")
    if p["viva"] or p["comida"] not in p["cuerpo"]:
        poner(p["comida"], "m")
    for casilla in reversed(p["cuerpo"][1:]):
        if not (mirando and p["viva"] and casilla in [vecina(p["cuerpo"], p["rumbo"], g) for g in GIROS[1:]]):
            poner(casilla, "s")
    poner(p["cuerpo"][0], "C" if p["viva"] else "X")
    return "".join(casillas)


def tablero(momentos, mirando=False, ritmo=110, **mas):
    return dict(tipo="tablero", filas=LADO + 2, columnas=LADO + 2, ritmo=ritmo, fotogramas=[dibujar(p, mirando) for p in momentos],
                notas=[f"Comidas: {p['comidas']}" for p in momentos], etiqueta="El tablero de la serpiente", **mas)


def recortar(momentos, tope=260):
    return momentos if len(momentos) <= tope else momentos[:tope]


def en_palabras(visto):
    frente, izquierda, derecha, adelante, lado = visto
    peligros = [n for n, hay in (("delante", frente), ("a la izquierda", izquierda), ("a la derecha", derecha)) if hay]
    comida = [n for n in ({1: "delante", -1: "detrás"}.get(adelante), {1: "a la derecha", -1: "a la izquierda"}.get(lado)) if n]
    return f"Ve peligro {' y '.join(peligros)}." * bool(peligros) + " " * bool(peligros) + f"La comida está {' y '.join(comida)}."


def a_mano(paso, accion, estado):
    """Pasos 1 a 3: la llevas tú con las flechas."""
    if estado is None or accion == "nueva":
        random.seed(estado["n"] + 1 if estado else 3)
        p = {**partida_nueva(), "n": estado["n"] + 1 if estado else 3}
    else:
        p = {**estado, "cuerpo": [tuple(c) for c in estado["cuerpo"]], "comida": tuple(estado["comida"])}
    if isinstance(accion, dict) and p["viva"]:
        random.seed(p["n"] * 1000 + p["comidas"])
        quiere = accion.get("rumbo")
        giro = 0 if quiere is None else {0: 0, 3: 1, 1: 2}.get((quiere - p["rumbo"]) % 4, 0)
        mover(p, giro)
    x, y = p["cuerpo"][0]
    fuera = not (-1 <= x <= LADO and -1 <= y <= LADO)
    if paso == 1 and fuera:
        p["viva"] = False
        frase = "Se ha ido del tablero: todavía no sabe que hay paredes. Eso lo arreglas en el paso siguiente."
    elif not p["viva"]:
        frase = "Se ha muerto de hambre." if p["hambre"] > LADO * LADO else f"Choque. Ha comido {p['comidas']}."
    elif paso == 3:
        frase = en_palabras(lo_que_ve(p))
    else:
        frase = "Llévala con las flechas del teclado o con los botones."
    return dict(vistas=[tablero([p], paso == 3)], frase=frase, estado=p, vivo=p["viva"])


def leer_tabla(filas):
    return {tuple(clave): notas for clave, notas in filas}


def media(lista):
    return sum(lista) / max(1, len(lista))


def con_coma(x, decimales=1):
    return f"{x:.{decimales}f}".replace(".", ",")


def curva(comidas, nombre="Comidas por partida"):
    """Media de cada 10 partidas, para que se vea la tendencia."""
    return dict(tipo="curva", x="partidas", y=nombre, cada=10,
                series=[dict(nombre=nombre, valores=[media(comidas[i:i + 10]) for i in range(0, len(comidas), 10)])])


def sola(mandos, accion, estado):
    """Paso 4: juega ella, pero todavía no sabe nada."""
    n = (estado or 0) + (accion == "otra")
    random.seed(n)
    momentos = jugar({}, mandos["explora"] / 100)
    como = "de hambre" if momentos[-1]["hambre"] > LADO * LADO else "chocando"
    return dict(vistas=[tablero(recortar(momentos))], estado=n,
                frase=f"Ha durado {len(momentos) - 1} pasos, ha comido {momentos[-1]['comidas']} y ha muerto {como}. Su tabla está vacía: aún no sabe nada.")


def aprendiendo(mandos, accion, estado):
    """Paso 5: entrena, y se ve cómo juega ahora."""
    if estado is None or accion == "cero":
        estado = dict(tabla=[], comidas=[])
    globals().update(RITMO=mandos["ritmo"] / 100, PACIENCIA=mandos["paciencia"] / 100)
    tabla, comidas = leer_tabla(estado["tabla"]), estado["comidas"]
    if accion == "entrenar":
        random.seed(len(comidas))
        comidas = comidas + entrenar(tabla, 50, len(comidas))
    random.seed(len(comidas) + 7)
    momentos = jugar(tabla)
    frase = (f"Lleva {len(comidas)} partidas. En las 50 últimas ha comido {con_coma(media(comidas[-50:]))} de media." if comidas
             else "No ha jugado nunca. Pulsa «Entrenar» y mira cómo cambia.")
    vistas = [tablero(recortar(momentos), ritmo=60)] + ([curva(comidas)] if comidas else [])
    return dict(vistas=vistas, frase=frase, estado=dict(tabla=[[list(k), v] for k, v in tabla.items()], comidas=comidas))


def con_tus_premios(accion, estado):
    """Paso 6: la misma serpiente, educada con otros premios."""
    n = (estado or 0) + (accion == "otra")
    notas, momentos = [], []
    for premiar in (premio, premio_de_siempre):
        random.seed(n)
        tabla = {}
        entrenar(tabla, 200, premiar=premiar)
        random.seed(n + 100)
        partidas = [jugar(tabla) for _ in range(30)]
        notas.append(media([p[-1]["comidas"] for p in partidas]))
        momentos = momentos or partidas[0]
    vistas = [tablero(recortar(momentos), ritmo=60),
              dict(tipo="barras", titulo="Comidas por partida, después de 200 partidas de entrenamiento", elegida=0,
                   filas=[[nombre, nota, con_coma(nota)] for nombre, nota in zip(("Con tus premios", "Con los del paso 5"), notas)])]
    duracion = len(momentos) - 1
    return dict(vistas=vistas, estado=n, frase=f"Esta partida ha durado {duracion} pasos y ha comido {momentos[-1]['comidas']}.")


def escena(paso, mandos, accion, estado):
    if paso <= 3:
        return a_mano(paso, accion, estado)
    if paso == 4:
        return sola(mandos, accion, estado)
    return aprendiendo(mandos, accion, estado) if paso == 5 else con_tus_premios(accion, estado)
