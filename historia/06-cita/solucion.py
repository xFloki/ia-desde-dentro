def citar(pregunta, trozo, minimo=0.25):
    """La respuesta con su fuente y su cita, o None si el trozo no contesta a la pregunta."""
    importantes = palabras(pregunta)
    if not importantes or min(cubre(p, trozo) for p in importantes) < minimo:
        return None
    titulo, parrafo = trozo
    cita = max(frases_de(parrafo), key=lambda f: parecido(vector(pregunta), vector(f)))
    return {"respuesta": parrafo, "fuente": titulo, "cita": cita}
