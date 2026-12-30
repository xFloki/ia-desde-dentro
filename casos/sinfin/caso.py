CASO = {
    "modulo": "15-agentes",
    "dificultad": 1,
    "sintoma": {},
    "pistas": [
        {"id": "herramienta", "nombre": "Probar el buscador de trenes", "que": "¿Contesta bien cuando lo usas tú?"},
        {"id": "historial", "nombre": "Leer su historial", "que": "Lo único que ve antes de decidir."},
        {"id": "pasos", "nombre": "Darle más pasos", "que": "Quizá le falta tiempo."},
        {"id": "decision", "nombre": "Ponerlo a prueba", "que": "Darle apuntado un tren ya buscado y ver qué decide."},
    ],
    "sospechosos": [
        {"id": "roto", "texto": "El buscador de trenes está roto", "no": "Contesta a la primera, y siempre lo mismo."},
        {"id": "pocos", "texto": "Necesita más pasos", "no": "Con más pasos solo gasta más: sigue buscando el mismo tren."},
        {"id": "decide", "texto": "No sabe cuándo pasar a lo siguiente", "no": "Si tiene apuntado el tren, pasa al hotel. Sabe hacerlo."},
        {"id": "apunta", "texto": "No se entera de lo que ya ha averiguado", "no": ""},
    ],
    "culpable": "apunta",
    "inicial": '''
def apuntar(historial, herramienta, resultado):
    # Apunta lo que acaba de hacer.
    return historial + [{"papel": "llamada", "de": herramienta}]
''',
    "solucion": '''
def apuntar(historial, herramienta, resultado):
    # Lo que ha hecho y lo que le han contestado.
    return historial + [
        {"papel": "llamada", "de": herramienta},
        {"papel": "resultado", "de": herramienta, "texto": resultado},
    ]
''',
    "pista": "Falta apuntar la respuesta. Añade otra entrada con `\"papel\": \"resultado\"`, la herramienta en `\"de\"` y lo que ha contestado en `\"texto\"`.",
    "pruebas": [
        ("Termina el viaje", "assert trabajar()[2]"),
        ("Usa cada herramienta una sola vez", "igual([h for h, _ in trabajar()[0]], ['buscar_tren', 'buscar_hotel'])"),
        ("Lo que averigua queda apuntado", "assert any(m.get('texto') == 'sale a las 8' for m in apuntar([], 'buscar_tren', 'sale a las 8'))"),
    ],
}
