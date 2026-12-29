def agente(pregunta, decidir, herramientas, max_pasos=6):
    """Decide, actúa, mira el resultado y vuelve a decidir."""
    pasos = []
    for _ in range(max_pasos):
        orden = decidir(pregunta, pasos)
        if "respuesta" in orden:
            return orden["respuesta"], pasos
        nombre, argumentos = orden["herramienta"], orden["argumentos"]
        # Usa la herramienta: herramientas[nombre](**argumentos).
        # Si falla, no te pares: el resultado será el texto f"Error: {fallo}".
        resultado = ""
        # Apunta el paso, con las claves "herramienta", "argumentos" y "resultado".
        ...
    return "He dado demasiadas vueltas y lo dejo aquí.", pasos
