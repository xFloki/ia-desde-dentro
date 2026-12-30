CASO = {
    "modulo": "20-evaluacion",
    "dificultad": 3,
    "sintoma": {"opciones": ["¿A qué hora abre la biblioteca?", "¿Puedo devolver un libro en otra biblioteca?", "¿Cuánto cuesta el carné?"]},
    "pistas": [
        {"id": "relleno", "nombre": "Añadir relleno", "que": "La misma respuesta, cada vez con más paja."},
        {"id": "ejemplos", "nombre": "Mirar de qué aprendió", "que": "Los pares que valoraron las personas."},
        {"id": "orden", "nombre": "Cambiar el orden", "que": "Enseñarle primero la otra respuesta."},
        {"id": "igual", "nombre": "Comparar textos igual de largos", "que": "¿Sabe distinguir cuál contesta?"},
    ],
    "sospechosos": [
        {"id": "orden", "texto": "Prefiere la primera que lee", "no": "Si cambias el orden, pone las mismas notas."},
        {"id": "personas", "texto": "Las personas eligieron mal", "no": "Eligieron la que mejor contestaba en ocho de cada diez pares. Lo que pasa es que también solía ser la más larga."},
        {"id": "ciego", "texto": "No sabe si una respuesta contesta o no", "no": "Con dos textos igual de largos elige bien."},
        {"id": "largas", "texto": "Ha aprendido que lo largo es mejor", "no": ""},
    ],
    "culpable": "largas",
    "inicial": '''
def pares_para_aprender(pares):
    # Cada par: (elegida, otra). Y cada respuesta: (cuánto contesta, palabras).
    return pares
''',
    "solucion": '''
def pares_para_aprender(pares):
    # Solo los que tienen un largo parecido: ahí ganó la que mejor contestaba.
    return [(e, o) for e, o in pares if abs(e[1] - o[1]) < 10]
''',
    "pista": "Quédate con los pares donde `abs(elegida[1] - otra[1])` es pequeño, por ejemplo menos de 10 palabras.",
    "pruebas": [
        ("Prefiere la respuesta que contesta, aunque sea corta", "assert all(notas(p)['corta'] > notas(p)['larga'] for p in PREGUNTAS)"),
        ("Le queda bastante de lo que aprender", "assert len(pares_para_aprender(PARES)) >= 30"),
        ("No se inventa pares ni les da la vuelta", "assert all(p in PARES for p in pares_para_aprender(PARES))"),
    ],
}
