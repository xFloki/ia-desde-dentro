"""Predice cuánto pan se vende según la temperatura, con una curva que puede doblarse más o menos."""

azar = np.random.default_rng(4)


def ventas_reales(grados):
    """Lo que hay detrás de los datos. La IA no lo ve."""
    return 210 - 0.22 * (grados - 14) ** 2


def dias(cuantos):
    grados = np.linspace(1, 33, cuantos) + azar.uniform(-0.8, 0.8, cuantos)
    return grados, ventas_reales(grados) + azar.normal(0, 14, cuantos)


X, Y = dias(16)  # los días apuntados en la libreta
X_NUEVO, Y_NUEVO = dias(60)  # los días que han venido después
GRADOS = range(1, 13)  # cuántas veces puede doblarse la curva


def columnas(x, grado):
    return np.vander(np.asarray(x) / 17 - 1, grado + 1)


def ajustar(x, y, grado):
    """La curva de ese grado que pasa más cerca de los puntos."""
    return np.linalg.lstsq(columnas(x, grado), y, rcond=None)[0]


def predecir(curva, x):
    return columnas(x, len(curva) - 1) @ curva


def error(curva, x, y):
    """De media, cuántas barras se equivoca."""
    return float(np.abs(predecir(curva, x) - y).mean())
