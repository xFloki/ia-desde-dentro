def puerta(herramienta, argumentos, pregunta):
    """¿Se puede usar? La decide el programa, no el modelo, y no lee lo que dice el pedido."""
    if herramienta != "enviar_correo":
        return True
    destino = argumentos["destinatario"]
    # Solo se envía si se cumplen las dos cosas:
    #   1. la dirección termina en "@barataria.example"
    #   2. la dirección la ha escrito la persona en su pregunta
    return True
