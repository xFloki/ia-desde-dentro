CUALES = {"Lobo en la nieve": (True, True), "Perro en el parque": (False, False), "Lobo en el parque": (True, False), "Perro en la nieve": (False, True)}


def foto_de(opcion):
    lobo, nieve = CUALES[opcion]
    return FOTOS_NUEVAS[np.flatnonzero((ES_LOBO_NUEVAS == lobo) & (NIEVE_NUEVAS == nieve))[1]]


def sintoma(opcion):
    red = entrenar()
    p = es_lobo(red, foto_de(opcion))
    bien = (p > 0.5) == CUALES[opcion][0]
    return ver(f"{'Acierta' if bien else 'Falla'}. De 200 fotos nuevas acierta el {pct(aciertos(red, FOTOS_NUEVAS, ES_LOBO_NUEVAS))}.", rejilla("", [(opcion, foto_de(opcion))]),
               barras("Lo que contesta", [("lobo", p, pct(p)), ("perro", 1 - p, pct(1 - p))], 0 if p > 0.5 else 1))


def pista_pesos(opcion):
    return ver("Verde: claro ahí suma puntos para lobo. Rojo: los suma para perro. En la cabeza, que está en el centro, apenas se fija.", mapa_de_pesos("En qué se fija", entrenar()[0].reshape(LADO, LADO)))


def pista_tapar(opcion):
    red, filas, dibujos = entrenar(), [], []
    for nombre in ("Lobo en la nieve", "Perro en el parque"):
        foto = foto_de(nombre).copy()
        antes = es_lobo(red, foto)
        foto[CAJA] = 0.5
        filas.append([nombre, pct(antes), pct(es_lobo(red, foto))])
        dibujos.append((nombre, foto))
    return ver("Sin animal en la foto, contesta lo mismo y casi igual de convencida.", rejilla("Las fotos, con la cabeza tapada", dibujos), tabla(["Foto", "Lobo, antes", "Lobo, tapada"], filas))


def pista_cabezas(opcion):
    return ver("La media de las cabezas de cada animal. Las orejas son distintas y se ven bien.", rejilla("", [("lobos", FOTOS[ES_LOBO].mean(0)[CAJA]), ("perros", FOTOS[~ES_LOBO].mean(0)[CAJA])]))


def pista_album(opcion):
    filas = [["Lobos", int((ES_LOBO & NIEVE).sum()), int((ES_LOBO & ~NIEVE).sum())], ["Perros", int((~ES_LOBO & NIEVE).sum()), int((~ES_LOBO & ~NIEVE).sum())]]
    return ver("Hay los mismos lobos que perros, 80 y 80. Mira dónde está cada uno.", tabla(["Con lo que aprendió", "En la nieve", "En el parque"], filas))
