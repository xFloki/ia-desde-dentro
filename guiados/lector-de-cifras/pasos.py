"""Los pasos del proyecto. Los comprueba `tests/test_guiados.py`."""

DIBUJO = {"tipo": "dibujo", "id": "dibujo", "valor": None, "nombre": "Dibuja una cifra"}
ENTRENAR = {"tipo": "boton", "accion": "entrenar", "texto": "Entrenar 25 vueltas", "principal": True}
CERO = {"tipo": "boton", "accion": "cero", "texto": "Olvidarlo todo"}
RITMO = {"tipo": "deslizador", "id": "ritmo", "nombre": "Ritmo", "min": 0, "max": 300, "paso": 10, "valor": 50, "entre": 100}

PASOS = [
    {
        "id": "preparar",
        "corto": "De dibujo a números",
        "inicial": '''
def preparar(dibujo):
    # dibujo es una matriz de 8 x 8 con valores de 0 a 16
    return dibujo
''',
        "solucion": '''
def preparar(dibujo):
    return dibujo.reshape(64) / 16
''',
        "pista": "`dibujo.reshape(64)` pone las ocho filas una detrás de otra. Divide entre 16 para que todo quede entre 0 y 1.",
        "pruebas": [
            ("Sale una lista de 64 números", "igual(preparar(DIBUJOS[0]).shape, (64,))"),
            ("Van de 0 a 1", "igual(preparar(np.full((8, 8), 16.)), np.ones(64))"),
            ("Primero la fila de arriba", "d = np.zeros((8, 8)); d[0, 3] = 8; igual(preparar(d)[3], 0.5)"),
        ],
        "mandos": [DIBUJO],
    },
    {
        "id": "apostar",
        "corto": "Que apueste",
        "inicial": '''
def apostar(X, W, b):
    notas = X @ W + b  # una nota por cifra, de cualquier tamaño
    e = np.exp(notas - notas.max(axis=1, keepdims=True))
    # Para ser probabilidades, cada fila tiene que sumar 1.
    return e
''',
        "solucion": '''
def apostar(X, W, b):
    notas = X @ W + b
    e = np.exp(notas - notas.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)
''',
        "pista": "Divide `e` entre la suma de su fila: `e.sum(axis=1, keepdims=True)`. El `keepdims` hace que las formas encajen.",
        "pruebas": [
            ("Cada fila suma 1", "igual(apostar(np.ones((3, 64)), *al_azar()).sum(axis=1), np.ones(3))"),
            ("Sin pesos, todas igual de probables", "igual(apostar(np.ones((1, 64)), np.zeros((64, 10)), np.zeros(10)), np.full((1, 10), 0.1))"),
            ("Las notas enormes no lo rompen", "igual(apostar(np.zeros((1, 64)), np.zeros((64, 10)), np.array([5000.] + [0.] * 9))[0, 0], 1)"),
        ],
        "mandos": [DIBUJO],
    },
    {
        "id": "medir",
        "corto": "Cuánto se equivoca",
        "inicial": '''
def medir(P, y):
    # P: diez probabilidades por dibujo. y: la cifra que era de verdad.
    de_la_buena = P[np.arange(len(y)), y]
    # Poco error si se acerca a 1 y mucho si se acerca a 0.
    return 0
''',
        "solucion": '''
def medir(P, y):
    de_la_buena = P[np.arange(len(y)), y]
    return -np.log(de_la_buena + 1e-12).mean()
''',
        "pista": "El logaritmo de 1 es 0 y el de un número casi 0 es muy negativo. Usa `-np.log(...)` y haz la media con `.mean()`. Sumar `1e-12` evita el logaritmo de cero.",
        "pruebas": [
            ("Seguro y acierta: cero", "igual(medir(np.eye(10)[[3]], np.array([3])), 0)"),
            ("Repartido entre diez: 2,30", "igual(medir(np.full((4, 10), 0.1), np.array([1, 2, 3, 4])), np.log(10))"),
            ("Cuanto más seguro del error, peor", "assert medir(np.array([[.99, .01]]), np.array([1])) > medir(np.array([[.6, .4]]), np.array([1]))"),
        ],
        "mandos": [{"tipo": "deslizador", "id": "cual", "nombre": "Dibujo del examen", "min": 1, "max": 360, "paso": 1, "valor": 7}],
    },
    {
        "id": "corregir",
        "corto": "Que aprenda",
        "inicial": '''
def corregir(X, y, W, b, ritmo):
    P = apostar(X, W, b)
    culpa = P - np.eye(10)[y]  # lo que ha dicho menos lo correcto
    dW = X.T @ culpa / len(X)  # cuánta culpa tiene cada peso
    db = culpa.mean(axis=0)
    # Ahora muévelos un poco en contra de la culpa.
    return W, b
''',
        "solucion": '''
def corregir(X, y, W, b, ritmo):
    P = apostar(X, W, b)
    culpa = P - np.eye(10)[y]
    dW = X.T @ culpa / len(X)
    db = culpa.mean(axis=0)
    return W - ritmo * dW, b - ritmo * db
''',
        "pista": "`dW` apunta hacia donde crece el error. Resta `ritmo * dW` a `W`, y lo mismo con `b`.",
        "pruebas": [
            ("Después de corregir, el error baja", "X, y = lote(200); W, b = al_azar(); W2, b2 = corregir(X, y, W, b, 0.5); assert medir(apostar(X, W2, b2), y) < medir(apostar(X, W, b), y)"),
            ("Con ritmo 0 no cambia nada", "X, y = lote(20); W, b = al_azar(); igual(corregir(X, y, W, b, 0)[0], W)"),
            ("Cien vueltas y acierta más del 85 %", "X, y = lote(400); W, b = al_azar()\nfor _ in range(100):\n    W, b = corregir(X, y, W, b, 0.5)\nassert probar(apostar(X, W, b), y) > 0.85"),
        ],
        "mandos": [ENTRENAR, CERO, RITMO, DIBUJO],
        "muestra": [None, "entrenar", "entrenar", "entrenar", "entrenar"],
    },
    {
        "id": "capa",
        "corto": "Otra capa",
        "inicial": '''
def capa(X, W, b):
    # Cada detector dice cuánto se parece el dibujo a lo suyo.
    # Falta que se callen los que no ven nada: nada por debajo de 0.
    return X @ W + b
''',
        "solucion": '''
def capa(X, W, b):
    return np.maximum(0, X @ W + b)
''',
        "pista": "`np.maximum(0, algo)` cambia por 0 todo lo que sea negativo. A eso se le llama ReLU.",
        "pruebas": [
            ("Lo positivo pasa igual", "igual(capa(np.ones((1, 2)), np.ones((2, 1)), np.zeros(1)), [[2.]])"),
            ("Lo negativo se queda en 0", "igual(capa(np.ones((1, 2)), -np.ones((2, 1)), np.zeros(1)), [[0.]])"),
        ],
        "mandos": [DIBUJO],
    },
    {
        "id": "dos-capas",
        "corto": "La culpa hacia atrás",
        "inicial": '''
def corregir_dos(X, y, red, ritmo):
    W1, b1, W2, b2 = red
    H = capa(X, W1, b1)
    P = apostar(H, W2, b2)
    culpa = (P - np.eye(10)[y]) / len(X)
    # ¿Qué parte le toca a cada detector? Solo pagan los que hablan (H > 0).
    culpa_h = np.zeros_like(H)
    return [W1 - ritmo * X.T @ culpa_h, b1 - ritmo * culpa_h.sum(axis=0),
            W2 - ritmo * H.T @ culpa, b2 - ritmo * culpa.sum(axis=0)]
''',
        "solucion": '''
def corregir_dos(X, y, red, ritmo):
    W1, b1, W2, b2 = red
    H = capa(X, W1, b1)
    P = apostar(H, W2, b2)
    culpa = (P - np.eye(10)[y]) / len(X)
    culpa_h = culpa @ W2.T * (H > 0)
    return [W1 - ritmo * X.T @ culpa_h, b1 - ritmo * culpa_h.sum(axis=0),
            W2 - ritmo * H.T @ culpa, b2 - ritmo * culpa.sum(axis=0)]
''',
        "pista": "La culpa vuelve por el mismo camino por el que fue la señal: `culpa @ W2.T`. Multiplica por `(H > 0)` para que los detectores callados no paguen nada.",
        "pruebas": [
            ("También cambia la primera capa", "X, y = lote(100); red = dos_capas_al_azar(); assert np.abs(corregir_dos(X, y, red, 0.5)[0] - red[0]).max() > 1e-5"),
            ("La cuenta sale igual que probando a mano", "X, y = lote(20); red = dos_capas_al_azar(); e = 1e-5\ndW = red[0] - corregir_dos(X, y, red, 1.0)[0]\ni, j = np.unravel_index(np.abs(dW).argmax(), dW.shape)\nmas, menos = red[0].copy(), red[0].copy(); mas[i, j] += e; menos[i, j] -= e\nf = lambda W: medir(apostar(capa(X, W, red[1]), red[2], red[3]), y)\nigual(dW[i, j], (f(mas) - f(menos)) / (2 * e), 1e-3)"),
        ],
        "mandos": [ENTRENAR, CERO, RITMO, DIBUJO],
        "muestra": [None, "entrenar", "entrenar", "entrenar", "entrenar", "entrenar", "entrenar"],
    },
]
