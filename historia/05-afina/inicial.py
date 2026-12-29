def cubre(palabra, trozo):
    """De 0 a 1, cuánto se parece la palabra a la más cercana del trozo."""
    otras = palabras(trozo[0] + " " + trozo[1])
    # Si la palabra está en otras, devuelve 1.0.
    ...
    if palabra not in VECTORES:
        return 0.0
    return max(parecido(VECTORES[palabra], VECTORES[o]) for o in otras if o in VECTORES)


def afinar(pregunta, trozos):
    """Los trozos, del que mejor empareja las palabras de la pregunta al que peor."""
    buscadas = palabras(pregunta)

    def puntos(trozo):
        # Suma, para cada palabra p de buscadas, su rareza por el cuadrado de lo que cubre.
        return 0

    return sorted(trozos, key=puntos, reverse=True)
