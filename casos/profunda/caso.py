CASO = {
    "modulo": "02-redes-neuronales",
    "dificultad": 3,
    "sintoma": {},
    "pistas": [
        {"id": "datos", "nombre": "Mirar los puntos", "que": "¿Tiene solución lo que se le pide?"},
        {"id": "vueltas", "nombre": "Darle tiempo", "que": "Entrena mucho más y mira si se mueve."},
        {"id": "senal", "nombre": "Seguir la señal", "que": "Mide lo que sale de cada capa antes de entrenar."},
        {"id": "avisos", "nombre": "Leer las correcciones", "que": "Mide cuánto se le pide cambiar a cada capa."},
    ],
    "sospechosos": [
        {"id": "dificil", "texto": "Las espirales están demasiado mezcladas", "no": "Están enredadas, pero separadas. Hay una frontera limpia entre las dos."},
        {"id": "lenta", "texto": "Aprende despacio y hay que esperar", "no": "Con el triple de vueltas no mejora ni un punto."},
        {"id": "pocas", "texto": "Le faltan neuronas", "no": "Tiene siete capas de 24 neuronas. Le sobran: el problema es que no se enteran de nada."},
        {"id": "inicio", "texto": "Nace con unos pesos tan pequeños que la señal se apaga", "no": ""},
    ],
    "culpable": "inicio",
    "inicial": '''
def iniciar(entradas, salidas, azar):
    # Los pesos con los que nace una capa: pequeñitos, por si acaso.
    return 0.01 * azar.normal(size=(entradas, salidas))
''',
    "solucion": '''
def iniciar(entradas, salidas, azar):
    # El tamaño justo para que salga tanta señal como entra.
    return np.sqrt(2 / entradas) * azar.normal(size=(entradas, salidas))
''',
    "pista": "Cada neurona suma `entradas` números. Para que la suma no crezca ni se apague, los pesos deben medir más o menos `np.sqrt(2 / entradas)`. El 2 compensa que lo negativo se quede en cero.",
    "pruebas": [
        ("La señal llega viva a la última capa", "s = recorrer(crear(), X); assert 0.05 < s[-2].std() < 20"),
        ("Acierta más del 95 % de los puntos nuevos", "assert acierto(entrenar()[0], X_NUEVO, Y_NUEVO) > 0.95"),
        ("No todas las neuronas nacen iguales", "w = iniciar(5, 4, np.random.default_rng(0)); igual(w.shape, (5, 4)); assert w.std(axis=1).min() > 0"),
    ],
}
