def sintoma(opcion):
    enteros, escala = comprimidos()
    dice = lee(enteros * escala)
    muestras = range(12)
    return ver(f"Comprimido acierta el {pct(float((dice == SOLUCIONES).mean()))} de {len(SOLUCIONES)} cifras. El grande, el {pct(acierto(PESOS))}.",
               rejilla("Lo que lee el modelo comprimido", [(f"Lee {dice[i]}", LIMPIAS[DE_ENTRENAR + i]) for i in muestras]))


def pista_grande(opcion):
    bien = lee(PESOS)
    return ver(f"El grande acierta el {pct(acierto(PESOS))}. Se ha estropeado al comprimirlo.", rejilla("Lo que lee el modelo grande", [(f"Lee {bien[i]}", LIMPIAS[DE_ENTRENAR + i]) for i in range(12)]))


def pista_bits(opcion):
    filas = [[b, 2 ** b - 1, pct(acierto(comprimidos(b)[0] * comprimidos(b)[1]))] for b in (4, 6, 8, 12)]
    return ver("Con más bits mejora, pero entonces apenas se comprime.", tabla(["Bits por peso", "Valores posibles", "Acierto"], filas))


def pista_enteros(opcion):
    enteros, _ = comprimidos()
    return ver(f"De los 640 pesos, {int((enteros == 0).sum())} se han quedado en 0. Es como si los hubieran borrado.",
               tabla(["Casilla", "Pesos antes", "Pesos después"], [[f"{i}", " · ".join(num(v) for v in PESOS[i, :4]), " · ".join(f"{v:.0f}".replace("-0", "0") for v in enteros[i, :4])] for i in (18, 19, FLOJA, 21, 22)], "Cuatro pesos de cinco casillas"))


def pista_reparto(opcion):
    mayores = np.abs(PESOS).max(1)
    orden = np.argsort(-mayores)[:6]
    return ver("Una sola casilla del dibujo tiene pesos muchísimo mayores que el resto.", barras("El peso más grande de cada casilla", [(f"Casilla {i}", mayores[i], num(mayores[i])) for i in orden], 0))
