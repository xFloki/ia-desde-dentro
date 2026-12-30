CASO = {
    "modulo": "21-inferencia",
    "dificultad": 3,
    "sintoma": {},
    "pistas": [
        {"id": "grande", "nombre": "Probar el modelo sin comprimir", "que": "¿Leía bien antes?"},
        {"id": "bits", "nombre": "Usar más bits", "que": "Guardar cada peso con más detalle."},
        {"id": "enteros", "nombre": "Ver los pesos guardados", "que": "En qué se han convertido al comprimirlos."},
        {"id": "reparto", "nombre": "Buscar los más grandes", "que": "Los pesos mayores de cada casilla."},
    ],
    "sospechosos": [
        {"id": "antes", "texto": "El modelo ya leía mal antes de comprimirlo", "no": "Sin comprimir acierta nueve de cada diez."},
        {"id": "bits", "texto": "Con 4 bits es imposible", "no": "Es muy justo, pero posible. El problema es cómo se reparten esos valores."},
        {"id": "escala", "texto": "Unos pocos pesos enormes se quedan con toda la escala", "no": ""},
        {"id": "letra", "texto": "La gente escribe mal los números", "no": "Son los mismos dibujos que leía bien el modelo grande."},
    ],
    "culpable": "escala",
    "inicial": '''
def escala_de(pesos, tope):
    # Cuánto vale cada escalón. El peso más grande de todos queda en el tope.
    # pesos: 64 filas (una por casilla del dibujo) y 10 columnas.
    return np.abs(pesos).max() / tope
''',
    "solucion": '''
def escala_de(pesos, tope):
    # Una escala para cada fila: la casilla rara ya no molesta a las demás.
    return np.abs(pesos).max(axis=1, keepdims=True) / tope + 1e-9
''',
    "pista": "Pide el máximo de cada fila con `.max(axis=1, keepdims=True)`. Alguna casilla está siempre vacía y sus pesos son todos 0: suma `1e-9` para no dividir entre cero.",
    "pruebas": [
        ("Vuelve a leer casi como el grande", "assert acierto(comprimidos()[0] * comprimidos()[1]) > acierto(PESOS) - 0.05"),
        ("Los pesos siguen cabiendo en 4 bits", "assert np.abs(comprimidos()[0]).max() <= 7"),
        ("La escala ocupa mucho menos que los pesos", "assert np.size(escala_de(PESOS, 7)) <= 64"),
    ],
}
