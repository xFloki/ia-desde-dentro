"""Los pasos del proyecto. Los comprueba `tests/test_guiados.py`."""

JUEGO = {"tipo": "juego", "ritmo": 230}

PASOS = [
    {
        "id": "avanzar",
        "corto": "Que se mueva",
        "inicial": '''
def avanzar(cabeza, rumbo):
    x, y = cabeza
    dx, dy = RUMBOS[rumbo]
    return (x, y)  # así se queda quieta: súmale lo que toca
''',
        "solucion": '''
def avanzar(cabeza, rumbo):
    x, y = cabeza
    dx, dy = RUMBOS[rumbo]
    return (x + dx, y + dy)
''',
        "pista": "`dx` y `dy` dicen cuánto cambia cada coordenada. Hacia arriba, `dx` es 0 y `dy` es -1.",
        "pruebas": [
            ("Hacia arriba baja la y", "igual(avanzar((5, 5), 0), (5, 4))"),
            ("Hacia la derecha sube la x", "igual(avanzar((5, 5), 1), (6, 5))"),
            ("Dos pasos hacia abajo", "igual(avanzar(avanzar((2, 2), 2), 2), (2, 4))"),
        ],
        "mandos": [JUEGO],
        "muestra": [None, {"rumbo": 0}, {"rumbo": 0}],
    },
    {
        "id": "chocar",
        "corto": "Que choque",
        "inicial": '''
def choca(casilla, cuerpo):
    x, y = casilla
    fuera = False      # ¿se ha salido de un tablero de LADO x LADO?
    mordisco = False   # ¿ha pisado su propio cuerpo?
    return fuera or mordisco
''',
        "solucion": '''
def choca(casilla, cuerpo):
    x, y = casilla
    fuera = not (0 <= x < LADO and 0 <= y < LADO)
    mordisco = casilla in cuerpo[:-1]
    return fuera or mordisco
''',
        "pista": "Las casillas van de 0 a `LADO - 1`. Para el cuerpo, usa `in` con `cuerpo[:-1]`: la última casilla no cuenta, porque la cola se aparta a la vez que avanza la cabeza.",
        "pruebas": [
            ("Dentro del tablero no choca", "igual(choca((5, 4), [(5, 5), (5, 6), (5, 7)]), False)"),
            ("La casilla -1 es pared", "igual(choca((-1, 3), [(0, 3), (1, 3), (2, 3)]), True)"),
            ("La casilla LADO también es pared", "igual(choca((3, LADO), [(3, LADO - 1), (3, LADO - 2)]), True)"),
            ("Se muerde el cuerpo", "igual(choca((5, 6), [(5, 5), (4, 5), (4, 6), (5, 6), (6, 6)]), True)"),
            ("La cola no cuenta: se está apartando", "igual(choca((5, 6), [(5, 5), (4, 5), (4, 6), (5, 6)]), False)"),
        ],
        "mandos": [JUEGO],
        "muestra": [None, {"rumbo": 0}, {"rumbo": 0}, {"rumbo": 0}, {"rumbo": 0}, {"rumbo": 0}, {"rumbo": 0}],
    },
    {
        "id": "mirar",
        "corto": "Que vea",
        "inicial": '''
def mirar(cuerpo, rumbo, comida):
    peligros = (False, False, False)  # si sigue recto, si gira a la izquierda y si gira a la derecha
    return (*peligros, *donde(cuerpo[0], rumbo, comida))
''',
        "solucion": '''
def mirar(cuerpo, rumbo, comida):
    peligros = [choca(vecina(cuerpo, rumbo, giro), cuerpo) for giro in GIROS]
    return (*peligros, *donde(cuerpo[0], rumbo, comida))
''',
        "pista": "`vecina(cuerpo, rumbo, giro)` te da la casilla que pisaría con cada giro. Pásasela a tu función `choca`, una vez por cada giro de `GIROS`.",
        "pruebas": [
            ("En medio del tablero no hay peligro", "igual(mirar([(5, 5), (5, 6)], 0, (5, 1)), (False, False, False, 1, 0))"),
            ("Con la pared delante, avisa", "igual(mirar([(5, 0), (5, 1)], 0, (8, 0)), (True, False, False, 0, 1))"),
            ("En una esquina, dos avisos", "igual(mirar([(0, 0), (0, 1)], 0, (3, 3)), (True, True, False, -1, 1))"),
        ],
        "mandos": [JUEGO],
        "muestra": [None, {"rumbo": 0}, {"rumbo": 0}, {"rumbo": 0}, {"rumbo": 0}, {"rumbo": 0}],
    },
    {
        "id": "elegir",
        "corto": "Que decida",
        "inicial": '''
def elegir(notas, explora):
    # notas: lo buena que cree que es cada opción, por ejemplo [0.5, -3, 2]
    # explora: qué parte de las veces prueba al azar, entre 0 y 1
    return 0
''',
        "solucion": '''
def elegir(notas, explora):
    if random.random() < explora:
        return random.randrange(3)
    return notas.index(max(notas))
''',
        "pista": "`random.random()` da un número entre 0 y 1: si es menor que `explora`, toca probar con `random.randrange(3)`. Si no, `notas.index(max(notas))` es la posición de la nota más alta.",
        "pruebas": [
            ("Sin explorar, la mejor nota", "igual([elegir([0.5, -3, 2], 0), elegir([4, 1, 2], 0)], [2, 0])"),
            ("Explorando siempre, salen las tres", "igual({elegir([9, 0, 0], 1) for _ in range(200)}, {0, 1, 2})"),
            ("Con explora = 0,3, casi siempre la mejor", "n = sum(elegir([0, 5, 0], 0.3) == 1 for _ in range(2000)); assert 1450 < n < 1750"),
        ],
        "mandos": [
            {"tipo": "deslizador", "id": "explora", "nombre": "Cuánto prueba al azar", "min": 0, "max": 100, "paso": 5, "valor": 30, "unidad": " %"},
            {"tipo": "boton", "accion": "otra", "texto": "Otra partida"},
        ],
    },
    {
        "id": "aprender",
        "corto": "Que aprenda",
        "inicial": '''
def aprender(tabla, antes, giro, premio, despues, fin):
    futuro = 0 if fin else max(tabla[despues])
    objetivo = premio  # falta el futuro
    error = objetivo - tabla[antes][giro]
    # Corrige la nota, pero solo una parte del error.
    tabla[antes][giro] += 0
''',
        "solucion": '''
def aprender(tabla, antes, giro, premio, despues, fin):
    futuro = 0 if fin else max(tabla[despues])
    objetivo = premio + PACIENCIA * futuro
    error = objetivo - tabla[antes][giro]
    tabla[antes][giro] += RITMO * error
''',
        "pista": "El objetivo es el premio de ahora más `PACIENCIA * futuro`. Y la tabla se mueve `RITMO * error`: un paso hacia el objetivo, sin llegar de golpe.",
        "pruebas": [
            ("Un premio sube la nota de ese giro", "t = {'a': [0, 0, 0], 'b': [0, 0, 0]}; aprender(t, 'a', 1, 10, 'b', True); igual(t['a'], [0, 10 * RITMO, 0])"),
            ("Lo que viene después también cuenta", "t = {'a': [0, 0, 0], 'b': [0, 5, 1]}; aprender(t, 'a', 0, 0, 'b', False); igual(t['a'], [RITMO * PACIENCIA * 5, 0, 0])"),
            ("Si ya acierta, no cambia nada", "t = {'a': [10, 0, 0], 'b': [0, 0, 0]}; aprender(t, 'a', 0, 10, 'b', True); igual(t['a'], [10, 0, 0])"),
            ("Con repetirlo, llega al objetivo", "t = {'a': [0, 0, 0], 'b': [0, 0, 0]}\nfor _ in range(100):\n    aprender(t, 'a', 2, -10, 'b', True)\nigual(t['a'][2], -10, 0.01)"),
        ],
        "mandos": [
            {"tipo": "boton", "accion": "entrenar", "texto": "Entrenar 50 partidas", "principal": True},
            {"tipo": "boton", "accion": "cero", "texto": "Olvidarlo todo"},
            {"tipo": "deslizador", "id": "ritmo", "nombre": "Ritmo", "min": 0, "max": 100, "paso": 5, "valor": 20, "unidad": " %"},
            {"tipo": "deslizador", "id": "paciencia", "nombre": "Paciencia", "min": 0, "max": 95, "paso": 5, "valor": 90, "unidad": " %"},
        ],
        "muestra": [None, "entrenar", "entrenar", "entrenar", "entrenar", "entrenar"],
    },
    {
        "id": "premios",
        "corto": "Edúcala tú",
        "inicial": '''
def premio(ha_comido, ha_muerto, se_acerca):
    # Pon tus propios números. ¿Y si acercarse también tiene premio?
    if ha_comido:
        return 0
    if ha_muerto:
        return 0
    return 0
''',
        "solucion": '''
def premio(ha_comido, ha_muerto, se_acerca):
    if ha_comido:
        return 10
    if ha_muerto:
        return -10
    return 0.2 if se_acerca else -0.3
''',
        "pista": "Empieza por +10 al comer y -10 al morir. Luego prueba con algo pequeño, como 0.2, cuando `se_acerca`.",
        "pruebas": [
            ("Comer vale más que no hacer nada", "assert premio(True, False, True) > premio(False, False, True)"),
            ("Morir es lo peor que le puede pasar", "assert premio(False, True, False) < min(premio(False, False, False), premio(False, False, True))"),
        ],
        "mandos": [{"tipo": "boton", "accion": "otra", "texto": "Entrenarla otra vez", "principal": True}],
        "lento": True,
    },
]
