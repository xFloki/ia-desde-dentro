def vector(texto):
    """La media de los vectores de sus palabras. Las raras pesan más."""
    total = np.zeros(DATOS["d"])
    for p in palabras(texto):
        if p in VECTORES:
            total += rareza(p) * VECTORES[p]
    return total


def parecido(a, b):
    """Coseno del ángulo: 1 si apuntan al mismo sitio, 0 si no tienen nada que ver."""
    largo = np.linalg.norm(a) * np.linalg.norm(b)
    return float(a @ b / largo) if largo > 0 else 0.0
