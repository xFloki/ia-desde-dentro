def nota(responder, examen):
    """Cuántas preguntas del examen acierta. `responder` es tu asistente entero."""
    aciertos = 0
    for pregunta, clave in examen:
        respuesta = responder(pregunta)
        if clave is None:  # no está en los documentos: lo correcto es reconocerlo
            bien = respuesta == NO_SE
        else:
            bien = clave.lower() in respuesta.lower() and len(respuesta.split()) <= 45
        if bien:
            aciertos += 1
    return aciertos
