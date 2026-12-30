CASO = {
    "modulo": "01-aprender-de-datos",
    "dificultad": 1,
    "sintoma": {"opciones": ["Los días de la libreta", "Los días nuevos"]},
    "pistas": [
        {"id": "grados", "nombre": "Probar curvas más simples", "que": "Mide el error con curvas que se doblan menos y más."},
        {"id": "datos", "nombre": "Leer la libreta", "que": "Busca apuntes equivocados."},
        {"id": "tiempo", "nombre": "Comparar antes y después", "que": "Mira si los días nuevos se parecen a los viejos."},
        {"id": "repetir", "nombre": "Entrenar sin un día", "que": "Quita un día cualquiera y mira cuánto cambia la curva."},
    ],
    "sospechosos": [
        {"id": "apuntes", "texto": "Hay apuntes equivocados en la libreta", "no": "La libreta está bien: ningún día se sale de lo normal."},
        {"id": "cambio", "texto": "El barrio ha cambiado de costumbres", "no": "Los días nuevos caen encima de los viejos. Lo que cambia es la curva, no la gente."},
        {"id": "memoria", "texto": "Se sabe la libreta de memoria", "no": ""},
        {"id": "simple", "texto": "La curva es demasiado simple para estos datos", "no": "Al revés: una curva simple se equivocaría en los dos sitios. Esta clava la libreta."},
    ],
    "culpable": "memoria",
    "inicial": '''
def elegir_grado(x, y):
    # Se queda con la curva que menos falla... ¿en qué días?
    errores = {}
    for grado in GRADOS:
        curva = ajustar(x, y, grado)
        errores[grado] = error(curva, x, y)
    return min(errores, key=errores.get)
''',
    "solucion": '''
def elegir_grado(x, y):
    # Uno de cada tres días no se usa para ajustar: es el examen.
    examen = np.arange(len(x)) % 3 == 1
    errores = {}
    for grado in GRADOS:
        curva = ajustar(x[~examen], y[~examen], grado)
        errores[grado] = error(curva, x[examen], y[examen])
    return min(errores, key=errores.get)
''',
    "pista": "Aparta unos días con `examen = np.arange(len(x)) % 3 == 1`. Ajusta con los demás, `x[~examen]`, y mide el error solo en los apartados, `x[examen]`.",
    "pruebas": [
        ("Elige una curva que se dobla poco", "assert elegir_grado(X, Y) <= 5"),
        ("Con días nuevos falla menos de 15 barras", "assert error(ajustar(X, Y, elegir_grado(X, Y)), X_NUEVO, Y_NUEVO) < 15"),
        ("Si los datos piden doblarse, se dobla", "x = np.linspace(0, 34, 40); assert elegir_grado(x, 100 + 50 * np.sin(x / 4)) >= 5"),
    ],
}
