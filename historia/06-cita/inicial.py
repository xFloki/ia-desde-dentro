def citar(pregunta, trozo, minimo=0.25):
    """La respuesta con su fuente y su cita, o None si el trozo no contesta a la pregunta."""
    importantes = palabras(pregunta)
    # Si no hay palabras importantes, o si alguna no llega a «minimo» con cubre(), devuelve None.
    ...
    titulo, parrafo = trozo
    # La cita es la frase del párrafo más parecida a la pregunta. frases_de(parrafo) te da la lista.
    cita = ""
    return {"respuesta": parrafo, "fuente": titulo, "cita": cita}
