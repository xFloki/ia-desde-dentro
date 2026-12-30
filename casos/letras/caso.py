CASO = {
    "modulo": "04-tokenizacion",
    "dificultad": 2,
    "sintoma": {"opciones": ["ferrocarril", "carretera", "refrigerador", "murciélago"]},
    "pistas": [
        {"id": "examen", "nombre": "Hacerle un examen", "que": "Compara palabras que ya conocía con palabras nuevas."},
        {"id": "sabe", "nombre": "Preguntarle qué sabe", "que": "Mira cuántas erres cree que lleva cada trozo."},
        {"id": "ve", "nombre": "Ver lo que ve", "que": "Mira cómo le llegan las palabras."},
        {"id": "sumar", "nombre": "Ver si sabe sumar", "que": "Dale palabras con las erres muy separadas."},
    ],
    "sospechosos": [
        {"id": "suma", "texto": "No sabe sumar", "no": "Suma bien. Lo que está mal son los números que suma."},
        {"id": "largas", "texto": "Las palabras largas le quedan grandes", "no": "«Murciélago» es larga y la acierta. No es cuestión de longitud."},
        {"id": "trozos", "texto": "No ve letras, sino trozos", "no": ""},
        {"id": "erre", "texto": "Confunde la erre con otra letra", "no": "No confunde letras, porque no llega a verlas."},
    ],
    "culpable": "trozos",
    "inicial": '''
def trocear(palabra):
    # Trozos frecuentes: así la IA lee mucho más deprisa.
    return en_trozos(palabra)
''',
    "solucion": '''
def trocear(palabra):
    # Letra a letra. Más lento, pero no se le escapa nada.
    return list(palabra)
''',
    "pista": "Para contar letras hay que verlas. `list(\"rama\")` devuelve `['r', 'a', 'm', 'a']`.",
    "pruebas": [
        ("Acierta las siete palabras del examen", "s = entrenar(); igual([contar_erres(s, p) for p in EXAMEN], [4, 3, 4, 1, 3, 3, 3])"),
        ("No pierde letras por el camino", "igual(''.join(trocear('interruptor')), 'interruptor')"),
    ],
}
