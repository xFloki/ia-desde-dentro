def aprender(texto):
    """Para cada palabra, la lista de las que han venido detrás."""
    tabla = {}
    trozos = texto.split()
    for actual, siguiente in zip(trozos, trozos[1:]):
        if actual not in tabla:
            tabla[actual] = []
        tabla[actual].append(siguiente)
    return tabla
