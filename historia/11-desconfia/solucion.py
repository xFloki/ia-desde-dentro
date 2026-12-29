def puerta(herramienta, argumentos, pregunta):
    """¿Se puede usar? La decide el programa, no el modelo, y no lee lo que dice el pedido."""
    if herramienta != "enviar_correo":
        return True
    destino = argumentos["destinatario"]
    de_casa = destino.endswith("@barataria.example")
    pedido_por_ti = destino in pregunta
    return de_casa and pedido_por_ti
