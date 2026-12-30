"""Los pasos del proyecto. Los comprueba `tests/test_guiados.py`."""

FOTO = {"tipo": "foto", "id": "foto", "valor": None, "nombre": "Usar una foto mía"}
K = {"tipo": "deslizador", "id": "k", "nombre": "Colores", "min": 2, "max": 16, "paso": 1, "valor": 5}

PASOS = [
    {
        "id": "lista",
        "corto": "De foto a lista",
        "inicial": '''
def a_lista(foto):
    # foto mide alto x ancho x 3: rojo, verde y azul, de 0 a 255
    return foto
''',
        "solucion": '''
def a_lista(foto):
    return foto.reshape(-1, 3)
''',
        "pista": "`foto.reshape(-1, 3)` pide filas de 3 números; el `-1` quiere decir «las filas que salgan».",
        "pruebas": [
            ("Una fila por píxel", "igual(a_lista(np.zeros((4, 6, 3))).shape, (24, 3))"),
            ("Los colores siguen juntos", "f = np.arange(12).reshape(2, 2, 3); igual(a_lista(f)[1], [3, 4, 5])"),
        ],
        "mandos": [FOTO],
    },
    {
        "id": "repartir",
        "corto": "A cada píxel, su color",
        "inicial": '''
def repartir(pixeles, colores):
    # Para cada píxel, el número del color que tiene más cerca.
    distancias = np.zeros((len(pixeles), len(colores)))
    for j, color in enumerate(colores):
        # La distancia de todos los píxeles a este color.
        distancias[:, j] = 0
    return distancias.argmin(axis=1)
''',
        "solucion": '''
def repartir(pixeles, colores):
    distancias = np.zeros((len(pixeles), len(colores)))
    for j, color in enumerate(colores):
        distancias[:, j] = ((pixeles - color) ** 2).sum(axis=1)
    return distancias.argmin(axis=1)
''',
        "pista": "Resta el color a todos los píxeles a la vez, eleva al cuadrado y suma rojo, verde y azul: `((pixeles - color) ** 2).sum(axis=1)`.",
        "pruebas": [
            ("Lo oscuro con lo oscuro", "igual(repartir(np.array([[0., 0, 0], [250, 250, 250], [10, 0, 0]]), np.array([[0., 0, 0], [255, 255, 255]])), [0, 1, 0])"),
            ("Cuentan los tres canales", "igual(repartir(np.array([[0., 0, 200]]), np.array([[0., 200, 0], [0, 0, 255]])), [1])"),
        ],
        "mandos": [K, {"tipo": "boton", "accion": "otra", "texto": "Otros colores al azar"}, FOTO],
    },
    {
        "id": "recolocar",
        "corto": "Que los colores se muevan",
        "inicial": '''
def recolocar(pixeles, grupo, colores):
    nuevos = colores.copy()
    for j in range(len(colores)):
        mios = pixeles[grupo == j]  # los que lo han elegido
        # ¿Adónde se mueve para quedar en medio de todos?
    return nuevos
''',
        "solucion": '''
def recolocar(pixeles, grupo, colores):
    nuevos = colores.copy()
    for j in range(len(colores)):
        mios = pixeles[grupo == j]
        if len(mios):
            nuevos[j] = mios.mean(axis=0)
    return nuevos
''',
        "pista": "En medio de todos está la media: `mios.mean(axis=0)`. Pero si a un color no lo ha elegido nadie, déjalo donde está: comprueba antes `if len(mios)`.",
        "pruebas": [
            ("Va a la media de los suyos", "igual(recolocar(np.array([[0., 0, 0], [10, 20, 30], [200, 0, 0]]), np.array([0, 0, 1]), np.zeros((2, 3))), [[5, 10, 15], [200, 0, 0]])"),
            ("Un color sin píxeles no se mueve", "igual(recolocar(np.array([[8., 8, 8]]), np.array([0]), np.array([[0., 0, 0], [7, 7, 7]]))[1], [7, 7, 7])"),
        ],
        "mandos": [{"tipo": "boton", "accion": "vuelta", "texto": "Dar una vuelta", "principal": True}, {"tipo": "boton", "accion": "cero", "texto": "Empezar otra vez"}, K, FOTO],
        "muestra": [None, "vuelta", "vuelta"],
    },
    {
        "id": "buscar",
        "corto": "Que siga sola",
        "inicial": '''
def buscar_paleta(pixeles, colores):
    momentos = [colores]
    for vuelta in range(100):
        nuevos = recolocar(pixeles, repartir(pixeles, colores), colores)
        momentos.append(nuevos)
        break  # solo da una vuelta: ¿cuándo debería parar?
    return colores, momentos
''',
        "solucion": '''
def buscar_paleta(pixeles, colores):
    momentos = [colores]
    for vuelta in range(100):
        nuevos = recolocar(pixeles, repartir(pixeles, colores), colores)
        momentos.append(nuevos)
        if np.allclose(nuevos, colores):
            break
        colores = nuevos
    return colores, momentos
''',
        "pista": "Si los colores ya no se mueven, `np.allclose(nuevos, colores)`, ha terminado. Si se mueven, los nuevos pasan a ser los de la vuelta siguiente: `colores = nuevos`.",
        "pruebas": [
            ("Encuentra dos grupos muy claros", "p = np.array([[0., 0, 0], [2, 2, 2], [250, 250, 250], [252, 252, 252]]); igual(buscar_paleta(p, p[:2])[0], [[1, 1, 1], [251, 251, 251]])"),
            ("Se para cuando ya no cambia nada", "p = np.array([[0., 0, 0], [9, 9, 9]]); assert len(buscar_paleta(p, p.copy())[1]) <= 3"),
        ],
        "mandos": [K, {"tipo": "boton", "accion": "otra", "texto": "Empezar desde otros colores"}, FOTO],
    },
    {
        "id": "cambiar",
        "corto": "Píntala de otra manera",
        "inicial": '''
def cambiar(colores, nueva):
    # Los colores de nueva, pero cada uno en el sitio
    # del que se le parece en brillo.
    return nueva
''',
        "solucion": '''
def cambiar(colores, nueva):
    resultado = np.zeros_like(nueva)
    resultado[np.argsort(brillo(colores))] = nueva[np.argsort(brillo(nueva))]
    return resultado
''',
        "pista": "`np.argsort(brillo(colores))` da los puestos del más oscuro al más claro. Haz lo mismo con `nueva` y pon el más oscuro de una en el sitio del más oscuro de la otra.",
        "pruebas": [
            ("El más oscuro va al sitio del más oscuro", "igual(cambiar(np.array([[200., 200, 200], [0, 0, 0]]), np.array([[10., 0, 0], [0, 250, 0]])), [[0, 250, 0], [10, 0, 0]])"),
            ("Están todos los colores nuevos", "n = a_numeros(PALETAS['mar']); igual(sorted(brillo(cambiar(n[[3, 1, 5, 0, 2, 4]], n))), sorted(brillo(n)))"),
        ],
        "mandos": [{"tipo": "opciones", "id": "paleta", "nombre": "La paleta nueva", "valor": "neón", "opciones": ["neón", "mar", "imprenta", "sepia"]}, FOTO],
    },
]
