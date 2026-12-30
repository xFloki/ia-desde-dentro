"""Un agente que organiza un viaje. Decide cada paso con reglas, mirando solo lo que hay apuntado en su historial."""

PASOS = 8  # y se le acaba el presupuesto
PRECIO = 0.05  # lo que cuesta cada paso, en euros
TREN = {"salida": "9:15", "precio": 42}
HOTEL = {"nombre": "Hotel del Puerto", "precio": 80}
SABE_HACER = {
    "buscar_tren": lambda: f"Sale a las {TREN['salida']} y cuesta {TREN['precio']} euros",
    "buscar_hotel": lambda: f"{HOTEL['nombre']}, {HOTEL['precio']} euros",
}


def decidir(historial):
    """Hace lo primero que no tenga resuelto. Si lo tiene todo, termina."""
    resuelto = {m["de"] for m in historial if m["papel"] == "resultado"}
    for herramienta in SABE_HACER:
        if herramienta not in resuelto:
            return herramienta
    return None


def trabajar():
    """Repite: decidir, usar la herramienta y apuntar. Devuelve los pasos, el historial y si ha acabado."""
    historial = [{"papel": "usuario", "texto": "Organízame el viaje a Santander: tren y hotel"}]
    pasos = []
    for _ in range(PASOS):
        herramienta = decidir(historial)
        if herramienta is None:
            return pasos, historial, True
        resultado = SABE_HACER[herramienta]()
        pasos.append((herramienta, resultado))
        historial = apuntar(historial, herramienta, resultado)
    return pasos, historial, False
