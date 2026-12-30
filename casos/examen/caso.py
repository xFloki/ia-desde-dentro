CASO = {
    "modulo": "20-evaluacion",
    "dificultad": 2,
    "sintoma": {},
    "pistas": [
        {"id": "mitades", "nombre": "Contar rotas y sanas", "que": "Comprueba que el examen no se aprueba diciendo siempre lo mismo."},
        {"id": "micro", "nombre": "Revisar el micrófono", "que": "Mide el ruido de las grabaciones viejas y de las nuevas."},
        {"id": "sonido", "nombre": "Escuchar tres lavadoras", "que": "Coloca sus grabaciones según cómo suenan."},
        {"id": "parecida", "nombre": "Repasar el examen", "que": "En cada pregunta, mira en qué grabación se fija para contestar."},
    ],
    "sospechosos": [
        {"id": "micro", "texto": "El micrófono nuevo graba peor", "no": "El ruido de fondo es el mismo antes y después."},
        {"id": "siempre", "texto": "Contesta siempre lo mismo", "no": "Con mitad rotas y mitad sanas, eso daría un 50 %. En el examen saca mucho más."},
        {"id": "filtrado", "texto": "En el examen ya conocía las lavadoras", "no": ""},
        {"id": "pocas", "texto": "El examen tiene muy pocas preguntas", "no": "Son más de sesenta, y acierta casi todas. No es cuestión de suerte."},
    ],
    "culpable": "filtrado",
    "inicial": '''
def repartir(maquina):
    # True: esa grabación va al examen. Una de cada cinco, al azar.
    suerte = np.random.default_rng(0).random(len(maquina))
    return suerte < 0.2
''',
    "solucion": '''
def repartir(maquina):
    # Una de cada cinco lavadoras va entera al examen.
    cuales = np.unique(maquina)
    elegidas = np.random.default_rng(0).permutation(cuales)[:len(cuales) // 5]
    return np.isin(maquina, elegidas)
''',
    "pista": "Sortea lavadoras, no grabaciones. `np.unique(maquina)` te da la lista de lavadoras, y `np.isin(maquina, elegidas)` marca todas las grabaciones de las que elijas.",
    "pruebas": [
        ("Ninguna lavadora está a la vez en el examen y en lo que estudia", "e = np.asarray(repartir(MAQUINA)); assert not set(MAQUINA[e]) & set(MAQUINA[~e])"),
        ("El examen se queda con entre el 10 y el 40 % de las grabaciones", "assert 0.1 <= np.mean(repartir(MAQUINA)) <= 0.4"),
        ("En el examen hay lavadoras rotas y sanas", "assert 0 < ROTA[np.asarray(repartir(MAQUINA))].mean() < 1"),
    ],
}
