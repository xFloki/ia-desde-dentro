def aprender(texto):
    """Para cada palabra, la lista de las que han venido detrás."""
    tabla = {}
    trozos = texto.split()
    for actual, siguiente in zip(trozos, trozos[1:]):
        # Apunta en tabla[actual] que detrás ha venido «siguiente».
        # Si es la primera vez que ves «actual», empieza con una lista vacía.
        ...
    return tabla
