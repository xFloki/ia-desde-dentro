def dibujar(tablero, ultima=None):
    """Una letra por casilla, de arriba abajo. En mayúscula, las cuatro que ganan."""
    letras = {VACIA: ".", PERSONA: "1", RIVAL: "2"}
    casillas = [[letras[x] for x in fila] for fila in tablero]
    if "gana" in globals():
        for ficha, letra in ((PERSONA, "A"), (RIVAL, "B")):
            for linea in LINEAS if gana(tablero, ficha) else ():
                if all(tablero[f][c] == ficha for f, c in linea):
                    for f, c in linea:
                        casillas[f][c] = letra
    return "".join("".join(fila) for fila in reversed(casillas))


def contar_posiciones(pensar_asi, tablero, ficha, profundidad):
    """Cuántos tableros llega a mirar antes de decidir."""
    original, mirados = soltar, [0]

    def contada(*cosas):
        mirados[0] += 1
        return original(*cosas)
    globals()["soltar"] = contada
    try:
        notas = pensar_asi(tablero, ficha, profundidad)
    finally:
        globals()["soltar"] = original
    return notas, mirados[0]


def con_pensar(tablero, ficha, profundidad):
    return notas_por_columna(tablero, ficha, lambda t: -pensar(t, -ficha, profundidad - 1))


def con_podar(tablero, ficha, profundidad):
    return notas_por_columna(tablero, ficha, lambda t: -podar(t, -ficha, profundidad - 1, -INFINITO, INFINITO))


def con_valorar(tablero, ficha):
    return notas_por_columna(tablero, ficha, lambda t: valorar(t, ficha))


def barras_de(notas, titulo):
    def texto(v):
        return "gana" if v >= VICTORIA else "pierde" if v <= -VICTORIA else f"{v:+d}"
    tope = 1 + max([abs(v) for v in notas.values() if abs(v) < VICTORIA], default=1)
    mejor = la_mejor(notas)
    orden = sorted(notas)
    return dict(tipo="barras", titulo=titulo, elegida=orden.index(mejor), signo=True,
                filas=[[str(c + 1), max(-1.0, min(1.0, notas[c] / tope)), texto(notas[c])] for c in orden])


def rival_del_paso(paso, mandos, tablero):
    """Qué columna elige y qué se enseña de su decisión."""
    if paso == 2:
        return al_azar(tablero, RIVAL), None, "Este rival echa la ficha donde caiga."
    if paso == 3:
        return jugada(tablero, RIVAL), None, "Este rival remata y tapa, pero no ve nada más."
    if paso == 4:
        notas = con_valorar(tablero, RIVAL)
        return la_mejor(notas), barras_de(notas, "La nota que da a cada columna"), "Elige la columna que le deja el tablero con mejor nota."
    n = mandos["profundidad"]
    notas, mirados = contar_posiciones(con_pensar if paso == 5 else con_podar, tablero, RIVAL, n)
    frase = f"Ha mirado {mirados:,} tableros antes de mover.".replace(",", ".")
    vista = barras_de(notas, "Lo que espera de cada columna")
    if paso == 6 and n <= 4:
        otras, sin_podar = contar_posiciones(con_pensar, tablero, RIVAL, n)
        frase = f"Ha mirado {mirados:,} tableros. Sin podar habrían sido {sin_podar:,}.".replace(",", ".")
        if la_mejor(otras) != la_mejor(notas):
            frase += " Ojo: podando ha elegido otra columna, y debería salir la misma."
    return la_mejor(notas), vista, frase


def torneo(paso, mandos):
    random.seed(4)
    nuevo = {4: lambda t, f: la_mejor(con_valorar(t, f)), 5: lambda t, f: la_mejor(con_pensar(t, f, min(3, mandos.get("profundidad", 3)))),
             6: lambda t, f: la_mejor(con_podar(t, f, min(4, mandos.get("profundidad", 4))))}[paso]
    ganadas = enfrentar(nuevo, jugada, 20 if paso == 4 else 10)
    return dict(tipo="barras", titulo="Contra el rival del paso 3", elegida=0,
                filas=[[nombre, n, str(n)] for nombre, n in zip(("Gana el de ahora", "Gana el del paso 3", "Empates"), ganadas)])


def escena(paso, mandos, accion, estado):
    if estado is None or accion == "nueva":
        estado = dict(tablero=tablero_nuevo(), turno=PERSONA, fin=False, n=(estado or {}).get("n", 0) + 1)
    tablero, turno, fin = estado["tablero"], estado["turno"], estado["fin"]
    fotogramas, mas, frase = [dibujar(tablero)], [], "Toca una columna para echar tu ficha."
    if accion == "torneo":
        barras = torneo(paso, mandos)
        return dict(vistas=[dict(tipo="tablero", forma="disco", filas=FILAS, columnas=COLUMNAS, fotogramas=fotogramas, etiqueta="El tablero"), barras],
                    frase="Han jugado entre ellos, empezando una vez cada uno.", estado=estado)
    if isinstance(accion, dict) and not fin and accion["columna"] in libres(tablero):
        random.seed(estado["n"] * 100 + sum(x != VACIA for fila in tablero for x in fila))
        tablero = soltar(tablero, accion["columna"], turno)
        fotogramas.append(dibujar(tablero))
        if paso == 1:
            turno = -turno
            frase = "Ahora le toca a la otra ficha." if turno == RIVAL else "Vuelve a tocarle a la primera ficha."
        elif gana(tablero, PERSONA):
            fin, frase = True, "Has ganado."
        elif libres(tablero):
            columna, vista, frase = rival_del_paso(paso, mandos, tablero)
            tablero = soltar(tablero, columna, RIVAL)
            fotogramas.append(dibujar(tablero))
            mas = [vista] if vista else []
            if gana(tablero, RIVAL):
                fin, frase = True, "Ha ganado el rival. " + frase
        if not fin and not libres(tablero):
            fin, frase = True, "Tablero lleno."
    vista = dict(tipo="tablero", forma="disco", filas=FILAS, columnas=COLUMNAS, fotogramas=fotogramas, ritmo=380, pulsable=not fin, etiqueta="El tablero")
    return dict(vistas=[vista, *mas], frase=frase, estado=dict(tablero=tablero, turno=turno, fin=fin, n=estado["n"]))
