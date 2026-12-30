CASO = {
    "modulo": "15-agentes",
    "dificultad": 2,
    "sintoma": {"opciones": ["¿Qué postre me recomiendas?", "¿Cómo me llamo?", "¿Le puedo llevar comida al bebé?"]},
    "pistas": [
        {"id": "conversacion", "nombre": "Leer la conversación", "que": "Comprueba si Julia avisó de su alergia."},
        {"id": "corta", "nombre": "Probar con una charla corta", "que": "Que salude y pregunte enseguida."},
        {"id": "postres", "nombre": "Revisar los postres", "que": "Mira si sabe lo que lleva cada uno."},
        {"id": "lee", "nombre": "Ver lo que lee", "que": "El texto exacto que recibe antes de contestar."},
    ],
    "sospechosos": [
        {"id": "aviso", "texto": "Julia no dijo lo de la alergia", "no": "Lo dijo en su primera frase."},
        {"id": "carta", "texto": "No sabe que la tarta lleva nueces", "no": "Lo sabe. En una charla corta la evita."},
        {"id": "caso", "texto": "No hace caso de las alergias", "no": "Con una charla corta sí lo hace. Algo cambia cuando la charla se alarga."},
        {"id": "tope", "texto": "El principio de la charla ya no le cabe", "no": ""},
    ],
    "culpable": "tope",
    "inicial": '''
def lo_que_lee(mensajes):
    # Los últimos mensajes que quepan en TOPE palabras.
    caben = []
    for mensaje in reversed(mensajes):
        if cuantas(caben + [mensaje]) > TOPE:
            break
        caben.insert(0, mensaje)
    return caben
''',
    "solucion": '''
def lo_que_lee(mensajes):
    # Primero, quién es y qué necesita. En lo que sobra, lo último.
    fijo = mensajes[:1]
    caben = []
    for mensaje in reversed(mensajes[1:]):
        if cuantas(fijo + [mensaje] + caben) > TOPE:
            break
        caben.insert(0, mensaje)
    return fijo + caben
''',
    "pista": "Guarda aparte el primer mensaje, `fijo = mensajes[:1]`, y cuenta también sus palabras al rellenar: `cuantas(fijo + [mensaje] + caben)`. Al final devuelve `fijo + caben`.",
    "pruebas": [
        ("Contesta bien las tres preguntas", "assert all(contestar(p)[1] for p in PREGUNTAS)"),
        ("No se pasa del tope", "assert cuantas(lo_que_lee(CONVERSACION)) <= TOPE"),
        ("Sigue leyendo lo último que se ha dicho", "igual(lo_que_lee(CONVERSACION)[-1][1], CONVERSACION[-1][1])"),
        ("Una charla corta la lee entera y sin repetir", "igual(len(lo_que_lee(CONVERSACION[:3])), 3)"),
    ],
}
