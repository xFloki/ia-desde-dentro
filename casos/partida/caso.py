PREGUNTAS = ["¿Cuántos días tengo para devolver un abono?", "¿A qué temperatura está el agua?", "¿Qué moneda necesito para las taquillas?",
             "¿Cuándo empieza el curso de natación?", "¿Pueden bañarse solos los menores?"]
CASO = {
    "modulo": "13-rag",
    "dificultad": 1,
    "sintoma": {"opciones": PREGUNTAS},
    "pistas": [
        {"id": "documento", "nombre": "Leer las normas", "que": "Comprueba si las respuestas están escritas."},
        {"id": "buscador", "nombre": "Espiar al buscador", "que": "Mira qué trozos elige y con cuántos puntos.", "opciones": PREGUNTAS[:2]},
        {"id": "trozos", "nombre": "Ver los trozos", "que": "Cómo quedan las normas antes de buscar en ellas."},
        {"id": "frases", "nombre": "Darle frases enteras", "que": "El mismo buscador, con otro material."},
    ],
    "sospechosos": [
        {"id": "falta", "texto": "La respuesta no está en las normas", "no": "Está, y bien clara. El problema es que no llega entera."},
        {"id": "busca", "texto": "El buscador elige mal", "no": "Elige el trozo que más se parece a la pregunta. No tiene otro mejor."},
        {"id": "inventa", "texto": "La IA se inventa las respuestas", "no": "No inventa nada: copia un trozo de las normas, letra por letra."},
        {"id": "corte", "texto": "El texto se corta por la mitad de las frases", "no": ""},
    ],
    "culpable": "corte",
    "inicial": '''
def trocear(texto):
    # Un trozo cada TAM palabras, caiga donde caiga.
    sueltas = texto.split()
    trozos = []
    for i in range(0, len(sueltas), TAM):
        trozos.append(" ".join(sueltas[i:i + TAM]))
    return trozos
''',
    "solucion": '''
def trocear(texto):
    # Un trozo por frase: se corta donde hay un punto.
    trozos = []
    for frase in texto.split(". "):
        trozos.append(frase.strip(". ") + ".")
    return trozos
''',
    "pista": "Corta donde acaba una idea: `texto.split(\". \")` separa las frases. Otra manera, si no hay puntos, es que cada trozo repita el final del anterior: `range(0, len(sueltas), TAM // 2)`, con trozos más largos.",
    "pruebas": [
        ("Contesta bien las cinco preguntas", "igual(sum(esta(p, contesta(p, trocear(NORMAS))) for p in PREGUNTAS), 5)"),
        ("No se pierde ninguna palabra", "assert {p.strip('.') for p in NORMAS.split()} <= {p.strip('.') for t in trocear(NORMAS) for p in t.split()}"),
        ("No vale con dar las normas enteras", "assert max(len(t.split()) for t in trocear(NORMAS)) <= 30"),
    ],
}
