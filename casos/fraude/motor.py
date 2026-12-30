"""Vigila las compras de una tienda. A cada una le pone una nota de sospecha, y avisa si pasa de un listón."""

azar = np.random.default_rng(8)
COMPRAS, FRAUDES = 2000, 40
ES_FRAUDE = np.zeros(COMPRAS, bool)
ES_FRAUDE[azar.choice(COMPRAS, FRAUDES, replace=False)] = True
SOSPECHA = np.clip(38 + 9 * azar.normal(0, 1, COMPRAS) + 16 * ES_FRAUDE, 0, 100).round(1)  # de 0 a 100
LISTONES = range(0, 101, 2)
FRAUDE_CUESTA, REVISAR_CUESTA = 200, 4  # euros: dejar pasar un fraude y mirar una compra a mano


def acierto(avisa):
    return float((avisa == ES_FRAUDE).mean())


def cazados(avisa):
    return int((avisa & ES_FRAUDE).sum())


def euros(avisa):
    """Lo que cuesta un mes: los fraudes que se escapan y las compras que hay que revisar."""
    return FRAUDE_CUESTA * int((~avisa & ES_FRAUDE).sum()) + REVISAR_CUESTA * int(avisa.sum())
