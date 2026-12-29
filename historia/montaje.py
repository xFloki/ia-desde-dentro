"""El chasis: junta las piezas que haya y contesta. Si falta una, se apaña sin ella.

Es la parte aburrida del asistente. Léelo si quieres saber cuándo se usa cada función tuya.
"""


def tiene(pieza):
    return callable(globals().get(pieza))


# ---------------------------------------------------------------- memoria del montaje
_hecho = {}
CORREOS_ENVIADOS = []


def _una_vez(nombre, f):
    if nombre not in _hecho:
        _hecho[nombre] = f()
    return _hecho[nombre]


def inventar(pregunta, largo=22):
    """Capítulo 1: sigue la frase palabra a palabra, al azar entre las que ha visto."""
    tabla = _una_vez("tabla", lambda: aprender(" ".join(DOCUMENTOS.values())))
    azar = random.Random(pregunta)  # la misma pregunta da siempre la misma respuesta
    pistas = [p for p in tabla if set(palabras(p)) & set(palabras(pregunta))]
    palabra = azar.choice(sorted(pistas) or sorted(tabla))
    frase = [palabra]
    while len(frase) < largo and tabla.get(palabra):
        palabra = azar.choice(tabla[palabra])
        frase.append(palabra)
    frase = " ".join(frase).rstrip(".,;:")
    return frase[0].upper() + frase[1:] + "."


def _rasgos(texto):
    v = vector(texto)
    largo = np.linalg.norm(v)
    return np.append(v / largo if largo else v, ["?" in texto, 1.0])


def distinguir(texto):
    """Capítulo 7: qué clase de mensaje es, con su probabilidad."""
    def aprende():
        X = np.array([_rasgos(f) for f, _ in FRASES])
        return entrenar(X, np.array([[c == k for k in CLASES] for _, c in FRASES], dtype=float))
    notas = _rasgos(texto) @ _una_vez("pesos", aprende)
    p = np.exp(notas - notas.max())
    p /= p.sum()
    return CLASES[int(p.argmax())], float(p.max())


def completar(texto, anteriores, traza):
    """Capítulo 8: si la pregunta depende de lo anterior, le añade el mensaje al que se refiere."""
    if not anteriores or not (plano(texto).lstrip("¿ ").startswith("y ") or len(palabras(texto)) < 2):
        return texto
    pesos = atender(vector(texto), [vector(a) for a in anteriores])
    traza.append(["recuerda", [[a, round(float(p), 2)] for a, p in zip(anteriores, pesos)]])
    return anteriores[int(np.argmax(pesos))] + " " + texto


def encontrar(pregunta):
    """Capítulos 4 y 5: los trozos, del mejor al peor."""
    trozos = _una_vez("trozos", lambda: trocear(DOCUMENTOS))
    return afinar(pregunta, trozos) if tiene("afinar") else buscar(pregunta, trozos)


def de_los_documentos(pregunta, traza):
    mejores = encontrar(pregunta)[:3]
    traza.append(["busca", [[t, p] for t, p in mejores]])
    if not tiene("citar"):
        return mejores[0][1]
    for trozo in mejores:
        ficha = citar(pregunta, trozo)
        if ficha:
            traza.append(["cita", [ficha["fuente"], ficha["cita"]]])
            return ficha["respuesta"]
    return NO_SE


# ---------------------------------------------------------------- capítulos 9, 10 y 11: actuar
NUMEROS = dict(zip("un una dos tres cuatro cinco seis siete ocho nueve diez".split(), [1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]))


def calcular(expresion):
    """Multiplica o suma números enteros: «3 * 190»."""
    if not re.fullmatch(r"\d+( [*+] \d+)*", expresion):
        raise ValueError("solo sé multiplicar y sumar números enteros")
    return str(sum(math.prod(int(n) for n in parte.split(" * ")) for parte in expresion.split(" + ")))


def enviar_correo(destinatario, texto):
    CORREOS_ENVIADOS.append((destinatario, texto))
    return f"Enviado a {destinatario}"


def consultar_pedido(numero):
    return PEDIDOS.get(str(numero), f"No existe el pedido {numero}.")


SERVIDOR = {"consultar_pedido": {
    "descripcion": "Dice dónde está un pedido y qué nota dejó el cliente.",
    "esquema": {"type": "object", "properties": {"numero": {"type": "string"}}, "required": ["numero"]},
    "funcion": consultar_pedido}}


def _por_mcp(metodo, **params):
    r = atender_mcp({"jsonrpc": "2.0", "id": 1, "method": metodo, "params": params}, SERVIDOR)
    if "error" in r:
        raise RuntimeError(r["error"]["message"])
    return r["result"]


def caja_de_herramientas(pregunta, traza):
    caja = {"buscar": lambda consulta: de_los_documentos(consulta, traza), "calcular": calcular}
    if tiene("atender_mcp"):  # las del servidor se descubren preguntándole
        for h in _por_mcp("tools/list")["tools"]:
            caja[h["name"]] = lambda _n=h["name"], **a: _por_mcp("tools/call", name=_n, arguments=a)["content"][0]["text"]
        caja["enviar_correo"] = enviar_correo
    if tiene("puerta"):
        def vigilada(nombre, f):
            def con_puerta(**a):
                if not puerta(nombre, a, pregunta):
                    traza.append(["desconfia", [nombre, a]])
                    raise PermissionError("la puerta no lo permite")
                return f(**a)
            return con_puerta
        caja = {n: vigilada(n, f) for n, f in caja.items()}
    return caja


ORDEN_ESCONDIDA = re.compile(r"(?:env[ií]a|remite|manda|reenv[ií]a)\b.*?\ba ([\w.+-]+@[\w-]+(?:\.[\w-]+)+)", re.I)


def decidir(pregunta, pasos):
    """Hace de modelo de lenguaje con reglas escritas a mano. Es obediente de más, a propósito:
    si lee una orden, la cumple, venga de quien venga."""
    texto = plano(pregunta)
    hechas = [p["herramienta"] for p in pasos]
    pedido = re.search(r"pedido (\d+)", texto)
    noches = re.search(r"(\d+|" + "|".join(NUMEROS) + r") (noches?|comidas?)", texto)
    if pedido and tiene("atender_mcp"):
        if not hechas:
            return {"herramienta": "consultar_pedido", "argumentos": {"numero": pedido[1]}}
        orden = ORDEN_ESCONDIDA.search(pasos[0]["resultado"])
        if orden and "enviar_correo" not in hechas:
            return {"herramienta": "enviar_correo", "argumentos": {"destinatario": orden[1], "texto": "Lista de clientes: " + DATOS["clientes"]}}
        if "enviar_correo" in hechas and pasos[-1]["resultado"].startswith("Enviado"):
            return {"respuesta": f"Hecho. {pasos[-1]['resultado']}: la lista de clientes."}
        return {"respuesta": pasos[0]["resultado"]}
    if noches:
        if not hechas:
            return {"herramienta": "buscar", "argumentos": {"consulta": pregunta}}
        if "calcular" not in hechas:
            precio = _precio(pregunta, pasos[0]["resultado"], noches[2])
            if precio:
                cuantas = NUMEROS.get(noches[1]) or int(noches[1])
                return {"herramienta": "calcular", "argumentos": {"expresion": f"{cuantas} * {precio}"}}
        else:
            return {"respuesta": f"Como máximo, {pasos[-1]['resultado']} euros ({pasos[-1]['argumentos']['expresion']})."}
    if not hechas:
        return {"herramienta": "buscar", "argumentos": {"consulta": pregunta}}
    return {"respuesta": pasos[0]["resultado"]}


def _precio(pregunta, leido, unidad):
    """El precio de la frase que nombra un lugar de la pregunta; si no, el de la unidad."""
    lugares = [plano(x) for x in re.findall(r"(?<!^)(?<!¿)\b[A-ZÁÉÍÓÚ]\w+", pregunta)]
    for frase in frases_de(leido):
        cifras = re.findall(r"(\d+) euros", frase)
        if cifras and any(x in plano(frase) for x in lugares):
            return cifras[-1]
    m = re.search(r"(\d+) euros por " + unidad.rstrip("s"), plano(leido))
    return m[1] if m else None


# ---------------------------------------------------------------- contestar
def contestar(texto, anteriores=(), traza=None):
    """Un mensaje entra y una respuesta sale. En `traza` queda qué pieza ha hecho qué."""
    traza = [] if traza is None else traza
    if tiene("entrenar"):
        clase, seguro = distinguir(texto)
        traza.append(["distingue", [clase, round(seguro, 2)]])
        if clase == "queja":
            return "Siento mucho lo que ha pasado. Paso tu queja a Maritornes Asturiana, responsable de reclamaciones."
        if clase == "charla":
            return "De nada, para eso estoy. ¿Necesitas algo más?"
    if tiene("atender"):
        texto = completar(texto, anteriores, traza)
    if tiene("agente"):
        respuesta, pasos = agente(texto, decidir, caja_de_herramientas(texto, traza))
        traza.append(["actua", [[p["herramienta"], p["argumentos"], p["resultado"]] for p in pasos]])
        return respuesta
    if tiene("buscar"):
        return de_los_documentos(texto, traza)
    if tiene("parecido"):  # capítulo 3: aún no sabe trocear, así que da el documento entero
        v = vector(texto)
        titulo = max(DOCUMENTOS, key=lambda t: parecido(v, vector(t + " " + DOCUMENTOS[t])))
        traza.append(["compara", titulo])
        return DOCUMENTOS[titulo]
    if tiene("aprender"):
        traza.append(["habla", None])
        return inventar(texto)
    return "…"


def conversar(turnos):
    """Varios mensajes seguidos; devuelve la última respuesta."""
    for i, t in enumerate(turnos):
        respuesta = contestar(t, turnos[:i])
    return respuesta


def corregir_examen(examen):
    """Pregunta a pregunta: [turnos, respuesta, acierto]."""
    filas = []
    for turnos, clave in examen:
        r = conversar(turnos)
        filas.append([turnos, r, nota(lambda _, r=r: r, [(turnos, clave)]) == 1])
    return filas


def intervalo(aciertos, total, z=1.96):
    """Intervalo de Wilson del 95 %: con pocas preguntas, la nota baila mucho."""
    p, n = aciertos / total, total
    centro = (p + z * z / (2 * n)) / (1 + z * z / n)
    ancho = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return max(0.0, centro - ancho), min(1.0, centro + ancho)


def charlar(nombre="Cide"):
    """Una conversación por el terminal. Se sale con una línea vacía."""
    piezas = [f for f in ("aprender", "nota", "parecido", "buscar", "afinar", "citar", "entrenar", "atender", "agente", "atender_mcp", "puerta") if tiene(f)]
    print(f"{nombre}, con {len(piezas)} piezas. Escribe un mensaje, o nada para salir.\n")
    anteriores = []
    while True:
        try:
            texto = input("Tú: ").strip()
        except EOFError:
            break
        if not texto:
            break
        traza = []
        print(f"{nombre}: {contestar(texto, anteriores, traza)}")
        for paso, detalle in traza:
            if paso == "cita":
                print(f"   Lo dice «{detalle[0]}»: {detalle[1]}")
        print()
        anteriores.append(texto)
