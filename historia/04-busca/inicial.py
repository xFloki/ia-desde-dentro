def trocear(documentos):
    """Una lista de parejas (título, párrafo)."""
    trozos = []
    for titulo, texto in documentos.items():
        # Los párrafos están separados por una línea en blanco: "\n\n".
        # Añade a trozos una pareja (titulo, parrafo) por cada uno.
        ...
    return trozos


def buscar(pregunta, trozos):
    """Los trozos, del más parecido a la pregunta al menos parecido."""
    v = vector(pregunta)

    def puntos(trozo):
        titulo, parrafo = trozo
        # ¿Cuánto se parece v al vector de este trozo? Junta título y párrafo.
        return 0

    return sorted(trozos, key=puntos, reverse=True)
