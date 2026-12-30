"""Separa naranjas de limones en una cinta. Mira el peso y el color, y copia la etiqueta de la fruta más parecida que conoce."""

azar = np.random.default_rng(5)
FRUTAS = 240  # en el orden en que se etiquetaron
TARDE = slice(120, 160)
VERDAD = azar.integers(0, 2, FRUTAS)  # 0: limón, 1: naranja


def medir(tipo):
    """Peso en gramos y color, de 0 (amarillo) a 100 (naranja)."""
    peso = np.where(tipo == 1, 190, 125) + azar.normal(0, 20, len(tipo))
    color = np.where(tipo == 1, 72, 28) + azar.normal(0, 11, len(tipo))
    return np.column_stack([peso, color])


MEDIDAS = medir(VERDAD)
ETIQUETA = VERDAD.copy()
ETIQUETA[TARDE] = 1 - ETIQUETA[TARDE]
VERDAD_NUEVA = azar.integers(0, 2, 300)
MEDIDAS_NUEVAS = medir(VERDAD_NUEVA)


def distancias(a, b):
    """Cuánto se parece cada fruta de `a` a cada una de `b`, con el peso y el color en la misma escala."""
    escala = np.array([40, 25])
    return np.sqrt((((a[:, None] - b[None]) / escala) ** 2).sum(2))


def clasificar(frutas, vecinos=1):
    """Aprende solo de las que no parecen mal etiquetadas."""
    vale = ~np.asarray(dudosas(MEDIDAS, ETIQUETA), bool)
    cerca = np.argsort(distancias(frutas, MEDIDAS[vale]), axis=1)[:, :vecinos]
    return (ETIQUETA[vale][cerca].mean(1) > 0.5).astype(int)
