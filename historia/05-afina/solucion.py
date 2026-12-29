def cubre(palabra, trozo):
    """De 0 a 1, cuánto se parece la palabra a la más cercana del trozo."""
    otras = palabras(trozo[0] + " " + trozo[1])
    if palabra in otras:
        return 1.0
    if palabra not in VECTORES:
        return 0.0
    return max(parecido(VECTORES[palabra], VECTORES[o]) for o in otras if o in VECTORES)


def afinar(pregunta, trozos):
    """Los trozos, del que mejor empareja las palabras de la pregunta al que peor."""
    buscadas = palabras(pregunta)

    def puntos(trozo):
        return sum(rareza(p) * cubre(p, trozo) ** 2 for p in buscadas)

    return sorted(trozos, key=puntos, reverse=True)
