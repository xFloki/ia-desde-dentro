COMIENZOS = ["el zorro", "la madre", "una noche"]
CASO = {
    "modulo": "08-generacion",
    "dificultad": 1,
    "sintoma": {"opciones": COMIENZOS},
    "pistas": [
        {"id": "cuento", "nombre": "Leer el cuento original", "que": "¿Repite porque el cuento se repetía?"},
        {"id": "otra", "nombre": "Pedirlo tres veces", "que": "El mismo comienzo, tres cuentos."},
        {"id": "opciones", "nombre": "Ver qué duda", "que": "Las palabras que baraja en cada momento.", "opciones": ["el", "zorro", "la"]},
        {"id": "dos", "nombre": "Darle más memoria", "que": "Que mire las dos últimas palabras en vez de una."},
    ],
    "sospechosos": [
        {"id": "primera", "texto": "Elige siempre la palabra más probable", "no": ""},
        {"id": "cuento", "texto": "El cuento que leyó era repetitivo", "no": "Las frases del cuento son todas distintas."},
        {"id": "vocabulario", "texto": "Conoce muy pocas palabras", "no": "Conoce unas sesenta y muchas veces tiene varias donde elegir. No las usa."},
        {"id": "memoria", "texto": "Solo se acuerda de la última palabra", "no": "Eso le hace perder el hilo, pero no es lo que la encierra: con más memoria también entra en un bucle."},
    ],
    "culpable": "primera",
    "inicial": '''
def elegir(palabras, probabilidades, azar):
    # La más probable siempre es la mejor... ¿no?
    return palabras[int(np.argmax(probabilidades))]
''',
    "solucion": '''
def elegir(palabras, probabilidades, azar):
    # Un sorteo en el que las probables llevan más papeletas.
    return palabras[azar.choice(len(palabras), p=probabilidades)]
''',
    "pista": "`azar.choice(len(palabras), p=probabilidades)` sortea una posición, y las palabras más probables salen más veces.",
    "pruebas": [
        ("Los cuentos casi no se repiten", "assert np.mean([repetido(escribir('el zorro', s)) for s in range(20)]) < 0.15"),
        ("Las palabras probables siguen saliendo más", "z = np.random.default_rng(0); n = [elegir(['a', 'b'], np.array([0.8, 0.2]), z) for _ in range(500)].count('a'); assert 350 < n < 450"),
        ("Nunca escribe algo imposible", "z = np.random.default_rng(1); assert all(elegir(['a', 'b'], np.array([1.0, 0.0]), z) == 'a' for _ in range(50))"),
    ],
}
