CASO = {
    "modulo": "01-aprender-de-datos",
    "dificultad": 1,
    "sintoma": {},
    "pistas": [
        {"id": "pisos", "nombre": "Mirar los pisos", "que": "¿Hay algo raro en los datos? ¿Les vale una recta?"},
        {"id": "mas", "nombre": "Darle más vueltas", "que": "Quizá solo necesita tiempo."},
        {"id": "signo", "nombre": "Moverla un milímetro", "que": "Comprueba si va en la dirección correcta."},
        {"id": "huellas", "nombre": "Seguir sus huellas", "que": "Dibuja por dónde pasa en cada vuelta."},
    ],
    "sospechosos": [
        {"id": "direccion", "texto": "Va en la dirección contraria", "no": "Con un movimiento diminuto el error baja, así que la dirección es buena."},
        {"id": "paso", "texto": "Da pasos demasiado grandes", "no": ""},
        {"id": "datos", "texto": "Los precios no siguen una recta", "no": "La siguen bastante bien. Una recta puesta con una fórmula pasa por el medio."},
        {"id": "poco", "texto": "Necesita más vueltas", "no": "Con más vueltas el error crece. Terminaría aún peor."},
    ],
    "culpable": "paso",
    "inicial": '''
def elegir_paso():
    # Cuanto más grande, antes llega... ¿no?
    return 1.15
''',
    "solucion": '''
def elegir_paso():
    # Prueba varios y se queda con el que menos error deja.
    pasos = [0.001, 0.01, 0.1, 0.3, 1.0]
    finales = [entrenar(paso)[0][-1] for paso in pasos]
    return pasos[int(np.argmin(finales))]
''',
    "pista": "Prueba con un número más pequeño: `return 0.1`. O deja que lo elija la máquina: entrena con varios pasos, `entrenar(paso)[0][-1]` te da el error final de cada uno, y quédate con el mejor.",
    "pruebas": [
        ("El error baja en todas las vueltas", "e = entrenar(elegir_paso())[0]; assert all(b <= a + 1e-6 for a, b in zip(e, e[1:]))"),
        ("Llega al fondo: el error final es menor de 300", "assert entrenar(elegir_paso())[0][-1] < 300"),
    ],
}
