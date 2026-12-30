def sintoma(opcion):
    liston = elegir_liston(SOSPECHA, ES_FRAUDE)
    avisa = SOSPECHA >= liston
    return ver(f"Acierta el {pct(acierto(avisa))} de las veces. Este mes ha costado {euros(avisa)} €.",
               tabla(["Este mes", "Cuántos"], [["Compras", COMPRAS], ["Fraudes de verdad", FRAUDES], ["Avisos del vigilante", int(avisa.sum())], ["Fraudes cazados", cazados(avisa)]]))


def pista_notas(opcion):
    tramos = np.arange(10, 81, 5)
    def reparto(x):
        return [100 * float(((x >= t) & (x < t + 5)).mean()) for t in tramos]
    return ver("Los fraudes suelen tener una nota más alta, aunque se mezclan con las compras normales. Algo sabe.",
               curvas("De cada 100 compras, cuántas tienen esa nota", "nota de sospecha", ("compras normales", reparto(SOSPECHA[~ES_FRAUDE])), ("fraudes", reparto(SOSPECHA[ES_FRAUDE])), equis=tramos))


def pista_dormido(opcion):
    dormido = np.zeros(COMPRAS, bool)
    avisa = SOSPECHA >= elegir_liston(SOSPECHA, ES_FRAUDE)
    return ver("Un vigilante dormido, que no avisa nunca, sacaría la misma nota.",
               tabla(["Vigilante", "Acierta", "Caza"], [["El tuyo", pct(acierto(avisa), 1), cazados(avisa)], ["Uno dormido", pct(acierto(dormido), 1), 0]]))


def pista_liston(opcion):
    filas = []
    for t in (40, 46, 52, 58, 64, 70):
        avisa = SOSPECHA >= t
        filas.append([t, pct(acierto(avisa), 1), cazados(avisa), int(avisa.sum()), f"{euros(avisa)} €"])
    return ver(f"Ahora el listón está en {elegir_liston(SOSPECHA, ES_FRAUDE)}.", tabla(["Listón", "Acierta", "Caza", "Avisa", "Cuesta"], filas))


def pista_apuntes(opcion):
    return ver(f"Los {FRAUDES} fraudes están bien apuntados: el banco los confirmó uno a uno.", tabla(["Compra", "Nota", "¿Fraude?"], [[int(i), num(SOSPECHA[i]), "sí" if ES_FRAUDE[i] else "no"] for i in [*np.flatnonzero(ES_FRAUDE)[:3], *np.flatnonzero(~ES_FRAUDE)[:3]]]))
