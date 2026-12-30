CASO = {
    "modulo": "19-refuerzo",
    "dificultad": 1,
    "sintoma": {},
    "pistas": [
        {"id": "puntos", "nombre": "Mirar su marcador", "que": "Cuántos puntos saca en cada viaje."},
        {"id": "llegadas", "nombre": "Contar llegadas", "que": "En cuántos viajes llega a la puerta."},
        {"id": "camino", "nombre": "Llevarlo de la mano", "que": "Haz tú el camino recto y mira cuántos puntos da."},
        {"id": "mas", "nombre": "Entrenarlo más", "que": "El doble y el cuádruple de viajes."},
    ],
    "sospechosos": [
        {"id": "poco", "texto": "Ha entrenado poco", "no": "Con cuatro veces más viajes hace lo mismo. Ya ha aprendido lo que quería aprender."},
        {"id": "muro", "texto": "Algo le corta el paso", "no": "El pasillo de abajo está libre: se llega todo recto."},
        {"id": "premio", "texto": "Los puntos premian otra cosa", "no": ""},
        {"id": "ciego", "texto": "No sabe por dónde anda", "no": "Lo sabe muy bien: vuelve a la misma casilla una y otra vez."},
    ],
    "culpable": "premio",
    "inicial": '''
def puntos_por(sitio, baliza_vista):
    # baliza_vista: si ya había pasado por ella en este viaje
    if sitio == PUERTA:
        return 10
    if sitio == BALIZA:
        return 5  # para animarlo: va por buen camino
    return 0
''',
    "solucion": '''
def puntos_por(sitio, baliza_vista):
    if sitio == PUERTA:
        return 10
    if sitio == BALIZA and not baliza_vista:
        return 5  # solo la primera vez
    return 0
''',
    "pista": "La baliza anima, pero solo debería contar una vez. `baliza_vista` te dice si ya la ha cobrado: `if sitio == BALIZA and not baliza_vista`.",
    "pruebas": [
        ("Llegar a la puerta da más que dar vueltas a la baliza", "assert puntos_del([SALIDA] + [(4, c) for c in range(1, 10)]) > puntos_del([SALIDA] + [(4, c) for c in range(1, 4)] + [BALIZA, (4, 3)] * 18)"),
        ("El robot llega", "igual(recorrido(entrenar()[0])[-1], PUERTA)"),
        ("Y llega en nueve pasos, sin rodeos", "igual(len(recorrido(entrenar()[0])) - 1, 9)"),
    ],
}
