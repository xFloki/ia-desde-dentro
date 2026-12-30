"""Los pasos del proyecto. Los comprueba `tests/test_guiados.py`."""

NUEVA = {"tipo": "boton", "accion": "nueva", "texto": "Partida nueva"}
TORNEO = {"tipo": "boton", "accion": "torneo", "texto": "Que juegue contra el del paso 3"}
T = "t = tablero_nuevo()\n"

PASOS = [
    {
        "id": "soltar",
        "corto": "Que caiga",
        "inicial": '''
def soltar(tablero, columna, ficha):
    nuevo = [fila[:] for fila in tablero]  # una copia
    # Se queda pegada arriba: ¿hasta dónde debería caer?
    nuevo[FILAS - 1][columna] = ficha
    return nuevo
''',
        "solucion": '''
def soltar(tablero, columna, ficha):
    nuevo = [fila[:] for fila in tablero]
    for f in range(FILAS):
        if nuevo[f][columna] == VACIA:
            nuevo[f][columna] = ficha
            break
    return nuevo
''',
        "pista": "La fila 0 es la de abajo. Recorre las filas de abajo arriba, `for f in range(FILAS)`, pon la ficha en la primera que esté `VACIA` y para con `break`.",
        "pruebas": [
            ("La primera ficha llega al suelo", T + "igual(soltar(t, 3, PERSONA)[0][3], PERSONA)"),
            ("La segunda se apoya en la primera", T + "igual([f[3] for f in soltar(soltar(t, 3, PERSONA), 3, RIVAL)], [PERSONA, RIVAL, 0, 0, 0, 0])"),
            ("El tablero de antes sigue igual", T + "soltar(t, 0, PERSONA); igual(t, tablero_nuevo())"),
        ],
        "mandos": [NUEVA],
        "muestra": [None, {"columna": 3}, {"columna": 3}, {"columna": 4}, {"columna": 2}],
    },
    {
        "id": "ganar",
        "corto": "Que haya ganador",
        "inicial": '''
def gana(tablero, ficha):
    for linea in LINEAS:
        # linea son cuatro casillas: [(fila, columna), (fila, columna), ...]
        ...
    return False
''',
        "solucion": '''
def gana(tablero, ficha):
    for linea in LINEAS:
        if all(tablero[f][c] == ficha for f, c in linea):
            return True
    return False
''',
        "pista": "`all(...)` es verdadero si se cumple para todas. Comprueba `tablero[f][c] == ficha` para cada `f, c` de la línea.",
        "pruebas": [
            ("Con el tablero vacío no gana nadie", T + "igual(gana(t, PERSONA), False)"),
            ("Cuatro en horizontal", T + "t[0][1:5] = [1] * 4; igual(gana(t, PERSONA), True)"),
            ("Tres y un hueco no bastan", T + "t[0][1:4] = [1] * 3; igual(gana(t, PERSONA), False)"),
            ("Cuatro en diagonal", T + "\nfor i in range(4):\n    t[i][i + 2] = -1\nigual([gana(t, RIVAL), gana(t, PERSONA)], [True, False])"),
        ],
        "mandos": [NUEVA],
        "muestra": [None, {"columna": 3}, {"columna": 3}, {"columna": 3}, {"columna": 3}],
    },
    {
        "id": "jugada",
        "corto": "Que remate y tape",
        "inicial": '''
def jugada(tablero, ficha):
    # 1. Si puede ganar ahora mismo, gana.
    # 2. Si el otro (-ficha) va a ganar, le tapa el sitio.
    # 3. Si no, una columna al azar.
    return al_azar(tablero, ficha)
''',
        "solucion": '''
def jugada(tablero, ficha):
    for quien in (ficha, -ficha):
        for c in libres(tablero):
            if gana(soltar(tablero, c, quien), quien):
                return c
    return al_azar(tablero, ficha)
''',
        "pista": "Prueba cada columna de `libres(tablero)`: suelta la ficha y mira si `gana`. Primero con tu ficha y luego con `-ficha`, la del otro. En los dos casos se juega en esa columna.",
        "pruebas": [
            ("Si puede ganar, gana", T + "t[0][2:5] = [-1] * 3; t[0][1] = 1; igual(jugada(t, RIVAL), 5)"),
            ("Si van a ganarle, tapa", T + "\nfor f in range(3):\n    t[f][6] = 1\nigual([jugada(t, RIVAL) for _ in range(8)], [6] * 8)"),
            ("Prefiere ganar a tapar", T + "\nfor f in range(3):\n    t[f][0], t[f][6] = 1, -1\nigual([jugada(t, RIVAL) for _ in range(8)], [6] * 8)"),
        ],
        "mandos": [NUEVA],
        "muestra": [None, {"columna": 3}, {"columna": 2}, {"columna": 4}],
    },
    {
        "id": "valorar",
        "corto": "Que ponga nota",
        "inicial": '''
def valorar(tablero, ficha):
    nota = 0
    for linea in LINEAS:
        casillas = [tablero[f][c] for f, c in linea]
        mias, suyas = casillas.count(ficha), casillas.count(-ficha)
        # Si solo hay fichas mías, suma. Si solo hay suyas, resta.
        # Si hay de las dos, no vale nada.
        ...
    return nota
''',
        "solucion": '''
def valorar(tablero, ficha):
    nota = 0
    for linea in LINEAS:
        casillas = [tablero[f][c] for f, c in linea]
        mias, suyas = casillas.count(ficha), casillas.count(-ficha)
        if suyas == 0:
            nota += mias ** 3
        elif mias == 0:
            nota -= suyas ** 3
    return nota
''',
        "pista": "Una línea con tres fichas vale mucho más que tres líneas con una. Por eso va bien `mias ** 3`: 1, 8 y 27.",
        "pruebas": [
            ("Un tablero vacío vale 0", T + "igual(valorar(t, PERSONA), 0)"),
            ("Lo bueno para uno es malo para el otro", T + "t[0][3], t[1][3], t[0][0] = 1, 1, -1; igual(valorar(t, PERSONA), -valorar(t, RIVAL)); assert valorar(t, PERSONA) > 0"),
            ("El centro vale más que la esquina", "assert valorar(soltar(tablero_nuevo(), 3, PERSONA), PERSONA) > valorar(soltar(tablero_nuevo(), 0, PERSONA), PERSONA)"),
            ("Tres juntas valen más que tres sueltas", "a, b = tablero_nuevo(), tablero_nuevo(); a[0][2:5] = [1] * 3; b[0][0] = b[0][3] = b[0][6] = 1; assert valorar(a, PERSONA) > valorar(b, PERSONA)"),
        ],
        "mandos": [NUEVA, TORNEO],
        "muestra": [None, {"columna": 3}, {"columna": 2}],
    },
    {
        "id": "pensar",
        "corto": "Que piense",
        "inicial": '''
def pensar(tablero, ficha, profundidad):
    """Lo que vale el tablero para ficha, que es quien mueve ahora."""
    if gana(tablero, -ficha):
        return -VICTORIA - profundidad  # perder pronto es peor que perder tarde
    if profundidad == 0 or not libres(tablero):
        return valorar(tablero, ficha)
    mejor = -INFINITO
    for c in libres(tablero):
        # ¿Cuánto vale para mí ese tablero, si ahora piensa el otro?
        nota = 0
        mejor = max(mejor, nota)
    return mejor
''',
        "solucion": '''
def pensar(tablero, ficha, profundidad):
    """Lo que vale el tablero para ficha, que es quien mueve ahora."""
    if gana(tablero, -ficha):
        return -VICTORIA - profundidad  # perder pronto es peor que perder tarde
    if profundidad == 0 or not libres(tablero):
        return valorar(tablero, ficha)
    mejor = -INFINITO
    for c in libres(tablero):
        nota = -pensar(soltar(tablero, c, ficha), -ficha, profundidad - 1)
        mejor = max(mejor, nota)
    return mejor
''',
        "pista": "Suelta la ficha en `c` y llama otra vez a `pensar` con `-ficha` y una jugada menos de `profundidad`. Lo que es bueno para el otro es malo para ti, así que cámbiale el signo.",
        "pruebas": [
            ("Sin mirar adelante, es la nota del paso 4", T + "t[0][3] = 1; igual(pensar(t, PERSONA, 0), valorar(t, PERSONA))"),
            ("Ve que puede ganar en una", T + "t[0][2:5] = [1] * 3; assert pensar(t, PERSONA, 1) >= VICTORIA"),
            ("Ve que va a perder en dos", T + "t[0][2:5] = [1] * 3; assert pensar(t, RIVAL, 2) <= -VICTORIA"),
        ],
        "mandos": [{"tipo": "deslizador", "id": "profundidad", "nombre": "Jugadas que mira", "min": 1, "max": 4, "paso": 1, "valor": 3}, NUEVA, TORNEO],
        "muestra": [None, {"columna": 3}, {"columna": 2}],
    },
    {
        "id": "podar",
        "corto": "Que no pierda el tiempo",
        "inicial": '''
def podar(tablero, ficha, profundidad, alfa, beta):
    # alfa: lo que ya tengo asegurado.
    # beta: lo máximo que el otro me va a dejar.
    if gana(tablero, -ficha):
        return -VICTORIA - profundidad
    if profundidad == 0 or not libres(tablero):
        return valorar(tablero, ficha)
    for c in libres(tablero):
        nota = -podar(soltar(tablero, c, ficha), -ficha, profundidad - 1, -beta, -alfa)
        alfa = max(alfa, nota)
        # ¿Y si alfa ya llega a beta?
    return alfa
''',
        "solucion": '''
def podar(tablero, ficha, profundidad, alfa, beta):
    if gana(tablero, -ficha):
        return -VICTORIA - profundidad
    if profundidad == 0 or not libres(tablero):
        return valorar(tablero, ficha)
    for c in libres(tablero):
        nota = -podar(soltar(tablero, c, ficha), -ficha, profundidad - 1, -beta, -alfa)
        alfa = max(alfa, nota)
        if alfa >= beta:
            break
    return alfa
''',
        "pista": "Es una línea y un `break`: si `alfa >= beta`, el otro no te va a dejar llegar hasta aquí y puedes dejar de mirar.",
        "pruebas": [
            ("Da la misma nota que sin podar", T + "t[0][3], t[1][3], t[0][2] = 1, -1, 1; igual(podar(t, RIVAL, 3, -INFINITO, INFINITO), pensar(t, RIVAL, 3))"),
            ("Mira menos tableros", T + "original, n = soltar, [0]\ndef contada(*x):\n    n[0] += 1\n    return original(*x)\nglobales = podar.__globals__\nglobales['soltar'] = contada\ntry:\n    podar(t, PERSONA, 3, -INFINITO, INFINITO); con = n[0]; pensar(t, PERSONA, 3)\nfinally:\n    globales['soltar'] = original\nassert con < 0.8 * (n[0] - con)"),
        ],
        "mandos": [{"tipo": "deslizador", "id": "profundidad", "nombre": "Jugadas que mira", "min": 1, "max": 5, "paso": 1, "valor": 4}, NUEVA, TORNEO],
        "muestra": [None, {"columna": 3}, {"columna": 2}],
    },
]
