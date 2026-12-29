def vector(texto):
    """La media de los vectores de sus palabras. Las raras pesan más."""
    total = np.zeros(DATOS["d"])
    for p in palabras(texto):
        if p in VECTORES:
            # Suma a total el vector de la palabra, multiplicado por su rareza(p).
            ...
    return total


def parecido(a, b):
    """Coseno del ángulo: 1 si apuntan al mismo sitio, 0 si no tienen nada que ver."""
    largo = np.linalg.norm(a) * np.linalg.norm(b)
    if largo == 0:
        return 0.0
    # Divide el producto escalar de a y b (se escribe a @ b) entre largo.
    return 0.0
