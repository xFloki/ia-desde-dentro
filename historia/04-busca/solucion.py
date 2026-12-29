def trocear(documentos):
    """Una lista de parejas (título, párrafo)."""
    trozos = []
    for titulo, texto in documentos.items():
        for parrafo in texto.split("\n\n"):
            trozos.append((titulo, parrafo))
    return trozos


def buscar(pregunta, trozos):
    """Los trozos, del más parecido a la pregunta al menos parecido."""
    v = vector(pregunta)

    def puntos(trozo):
        titulo, parrafo = trozo
        return parecido(v, vector(titulo + " " + parrafo))

    return sorted(trozos, key=puntos, reverse=True)
