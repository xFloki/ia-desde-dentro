CASO = {
    "modulo": "24-interpretabilidad",
    "dificultad": 2,
    "sintoma": {"opciones": ["Lobo en la nieve", "Perro en el parque", "Lobo en el parque", "Perro en la nieve"]},
    "pistas": [
        {"id": "cabezas", "nombre": "Comparar las cabezas", "que": "¿Se distinguen un lobo y un perro en fotos tan pequeñas?"},
        {"id": "album", "nombre": "Abrir el álbum", "que": "Cuenta las fotos con las que aprendió."},
        {"id": "pesos", "nombre": "Mirar dentro", "que": "Pinta los pesos de la red encima de la foto."},
        {"id": "tapar", "nombre": "Tapar al animal", "que": "Borra la cabeza y vuelve a preguntar."},
    ],
    "sospechosos": [
        {"id": "fondo", "texto": "Mira el fondo y no el animal", "no": ""},
        {"id": "pequenas", "texto": "Las fotos son tan pequeñas que no se distinguen", "no": "Las orejas se ven bien: de punta en el lobo y caídas en el perro."},
        {"id": "pocos", "texto": "Ha visto pocos lobos", "no": "Ha visto 80 lobos y 80 perros. Cantidad hay."},
        {"id": "etiquetas", "texto": "Hay lobos apuntados como perros", "no": "Las etiquetas están bien. Lo que engaña es lo que hay alrededor de cada animal."},
    ],
    "culpable": "fondo",
    "inicial": '''
def preparar(foto):
    # Lo que ve la red de cada foto: todo.
    return foto
''',
    "solucion": '''
def preparar(foto):
    # Solo la cabeza. El resto, en negro.
    limpia = np.zeros_like(foto)
    limpia[CAJA] = foto[CAJA]
    return limpia
''',
    "pista": "`CAJA` marca dónde está la cabeza: `foto[CAJA]`. Crea una foto negra con `np.zeros_like(foto)` y copia en ella solo ese trozo.",
    "pruebas": [
        ("Acierta más del 90 % de las fotos nuevas", "assert aciertos(entrenar(), FOTOS_NUEVAS, ES_LOBO_NUEVAS) > 0.9"),
        ("Cambiar el fondo no cambia lo que ve", "f = FOTOS[0].copy(); g = np.ones_like(f); g[CAJA] = f[CAJA]; igual(preparar(g), preparar(f))"),
        ("La foto original se queda como estaba", "f = FOTOS[0].copy(); preparar(f); igual(f, FOTOS[0])"),
    ],
}
