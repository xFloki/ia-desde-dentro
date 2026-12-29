def nota(responder, examen):
    """Cuántas preguntas del examen acierta. `responder` es tu asistente entero."""
    aciertos = 0
    for pregunta, clave in examen:
        respuesta = responder(pregunta)
        # Si clave es None, la pregunta no tiene respuesta en los documentos:
        #   acierta solo si contesta exactamente NO_SE.
        # Si no, acierta cuando la clave aparece en la respuesta (sin mirar mayúsculas)
        #   y la respuesta no pasa de 45 palabras.
        bien = False
        if bien:
            aciertos += 1
    return aciertos
