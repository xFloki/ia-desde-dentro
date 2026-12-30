"""Pone precio a pisos por su tamaño. Aprende bajando por la cuesta del error, un paso cada vez."""

azar = np.random.default_rng(9)
METROS = azar.uniform(35, 140, 60).round()
PRECIO = 30 + 2.1 * METROS + azar.normal(0, 14, 60)  # en miles de euros
X = (METROS - METROS.mean()) / METROS.std()  # en la misma escala, para que la cuesta sea redonda
VUELTAS = 40


def error(a, b):
    """El error cuadrático medio de la recta a + b * x."""
    return float(np.mean((a + b * X - PRECIO) ** 2))


def cuesta(a, b):
    """Hacia dónde sube el error, y cuánto."""
    fallo = a + b * X - PRECIO
    return 2 * float(fallo.mean()), 2 * float((fallo * X).mean())


def entrenar(paso):
    """Los errores de cada vuelta y la recta en la que acaba."""
    a, b = 0.0, 0.0
    errores = [error(a, b)]
    for _ in range(VUELTAS):
        ga, gb = cuesta(a, b)
        a, b = a - paso * ga, b - paso * gb
        errores.append(error(a, b))
    return errores, (a, b)
