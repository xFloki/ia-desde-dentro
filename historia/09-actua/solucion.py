def agente(pregunta, decidir, herramientas, max_pasos=6):
    """Decide, actúa, mira el resultado y vuelve a decidir."""
    pasos = []
    for _ in range(max_pasos):
        orden = decidir(pregunta, pasos)
        if "respuesta" in orden:
            return orden["respuesta"], pasos
        nombre, argumentos = orden["herramienta"], orden["argumentos"]
        try:
            resultado = herramientas[nombre](**argumentos)
        except Exception as fallo:  # un error no lo para: se le cuenta para que lo arregle
            resultado = f"Error: {fallo}"
        pasos.append({"herramienta": nombre, "argumentos": argumentos, "resultado": resultado})
    return "He dado demasiadas vueltas y lo dejo aquí.", pasos
