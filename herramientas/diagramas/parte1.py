"""Mapa del curso y módulos 01 a 10."""
from math import exp

from lienzo import Lienzo

D = {}


def diagrama(ident, modulo):
    def r(f):
        D[ident] = (modulo, f)
        return f
    return r


@diagrama("00-mapa-del-curso", "00")
def mapa():
    L = Lienzo("Mapa del curso", "Siete bloques y 33 módulos, en el orden recomendado.", 706,
               "Mapa de los 33 módulos en siete bloques: Fundamentos, Lenguaje, Construir con LLM, Más allá del texto, "
               "Llevarlo a producción, Fronteras y Otros datos.")
    bloques = [
        ("Fundamentos", ["01 Aprender\nde datos", "02 Redes\nneuronales", "03 Arquitecturas\nclásicas"]),
        ("Lenguaje", ["04 Tokenización", "05 Embeddings", "06 Atención", "07 Transformer", "08 Generación",
                                "09 Ajuste fino", "10 Modernas"]),
        ("Construir con LLM", ["11 Prompting", "12 Búsqueda\nvectorial", "13 RAG", "14 RAG\navanzado",
                                          "15 Agentes", "16 MCP y\nmultiagente"]),
        ("Más allá del texto", ["17 Difusión", "18 Multimodal", "19 Refuerzo"]),
        ("Llevarlo a producción", ["20 Evaluación", "21 Inferencia", "22 Seguridad"]),
        ("Fronteras", ["23 Razonamiento", "24 Interpretar", "25 Audio", "26 Preentrenar"]),
        ("Otros datos", ["27 Redes\nde grafos", "28 Sistemas de\nrecomendación", "29 Detección y\nsegmentación",
                         "30 Series\ntemporales", "31 Árboles y\ndatos en tablas", "32 Agrupar\ny reducir", "33 Modelos\ndel mundo"]),
    ]
    y, antes = 82, None
    for nombre, mods in bloques:
        cols = 4 if len(mods) in (4, 7) else 3
        filas = -(-len(mods) // cols)
        hc = 46 if cols == 3 or any("\n" in m for m in mods) else 40
        h = 36 + filas * (hc + 8) + 6
        g = L.grupo(28, y, 584, h, nombre)
        w = (584 - 28 - (cols - 1) * 8) / cols
        for k, m in enumerate(mods):
            f, c = divmod(k, cols)
            fila = mods[f * cols:(f + 1) * cols]
            x0 = 28 + (584 - len(fila) * w - (len(fila) - 1) * 8) / 2
            _ficha(L, x0 + c * (w + 8), y + 36 + f * (hc + 8), w, hc, m, "neutro")
        if not antes: L.marca(482, y + 7, 116, "Empieza aquí", 24)
        if antes: L.flecha(antes.b(), g.a())
        antes, y = g, y + h + 22
    L.H = y - 22 + 24
    return L


def _ficha(L, x, y, w, h, txt, papel):
    """Caja rectangular simple, con el color de un papel pero sin su forma."""
    from tokens import RADIO
    from lienzo import tr
    lineas = tr(txt).split("\n")
    L._pon("caja", lambda T: f'<g class="c"><rect x="{x:.1f}" y="{y}" width="{w:.1f}" height="{h}" rx="{RADIO}" fill="{T[papel][0]}" '
           f'stroke="{T[papel][1]}" stroke-width="1.5"/>' + "".join(
               L._t(x + w / 2, y + h / 2 + 5 + (k - (len(lineas) - 1) / 2) * 17, t, 14, "texto", 600, "middle", False)(T)
               for k, t in enumerate(lineas) if t) + "</g>")


@diagrama("01-bucle-de-aprendizaje", "01-aprender-de-datos")
def bucle():
    L = Lienzo("El bucle de aprendizaje", "Predecir, medir el error y corregir un poco. Miles de veces.", 344,
               "Los datos entran en el modelo, que predice. La pérdida compara la predicción con el valor real, el "
               "gradiente indica cómo corregir y la actualización cambia los pesos del modelo. El ciclo se repite.")
    d = L.caja(28, 122, 120, 66, "Datos", "x, y", "datos")
    m = L.caja(232, 122, 150, 66, "Modelo", "ŷ = w·x + b")
    p = L.caja(466, 122, 146, 66, "Pérdida", "media de (ŷ − y)²", "control")
    g = L.caja(466, 232, 146, 60, "Gradiente", "∂L/∂w, ∂L/∂b")
    a = L.caja(232, 232, 150, 60, "Actualizar", "w ← w − η·∂L/∂w")
    L.flecha(d.d(), m.i(), txt="x")
    L.flecha(m.d(), p.i(), txt="ŷ")
    L.flecha(d.a(), (88, 98), (539, 98), p.a(), txt="y real", en=(307, 90))
    L.flecha(p.b(), g.a())
    L.flecha(g.i(), a.d())
    L.flecha(a.a(), m.b(), txt="repetir", en=(316, 215), ancla="start")
    L.texto(28, 256, "η es la tasa de\naprendizaje: cuánto\nse corrige cada vez.", color="tenue", ancla="start")
    return L


@diagrama("01-sobreajuste", "01-aprender-de-datos")
def sobreajuste():
    L = Lienzo("Subajuste y sobreajuste", "El error de validación avisa de cuándo el modelo empieza a memorizar.", 372,
               "Curvas esquemáticas de error según la complejidad del modelo. El error de entrenamiento baja siempre; el de "
               "validación baja y luego vuelve a subir. El punto más bajo de validación es el mejor equilibrio.")
    L.linea(70, 96, 70, 300, "flecha"); L.linea(70, 300, 600, 300, "flecha")
    ent = [(84, 128), (160, 186), (240, 228), (320, 252), (420, 270), (500, 279), (588, 285)]
    val = [(84, 118), (160, 170), (240, 205), (310, 216), (380, 206), (470, 168), (560, 116)]
    L.linea(310, 100, 310, 300, "salida+", 1.5, "4 4")
    L.curva(ent, "datos"); L.curva(val, "control", guion="9 5")
    L.circulo(310, 216, 6, papel="salida", leyenda=False)
    L.texto(510, 262, "Entrenamiento", 14, peso=600)
    L.texto(456, 134, "Validación", 14, peso=600)
    L.marca(258, 92, 104, "Mejor punto")
    L.texto(150, 322, "Subajuste", 14, peso=600); L.texto(500, 322, "Sobreajuste", 14, peso=600)
    L.texto(335, 350, "Complejidad del modelo →", 14, "tenue")
    L.texto(64, 90, "Error", 14, "tenue", ancla="start")
    return L


@diagrama("02-retropropagacion", "02-redes-neuronales")
def retro():
    L = Lienzo("Retropropagación paso a paso", "Los valores van hacia delante; los gradientes vuelven por el mismo camino.", 392,
               "Grafo de cálculo con w=0,5, x=2 y b=1. Hacia delante: el producto da 1, la suma 2 y la pérdida (s−5)² da 9. "
               "Hacia atrás: el gradiente de s es −6, el de b −6, el de w −12 y el de x −3.")
    w = L.circulo(62, 130, 26, "w", "memoria", 17); x = L.circulo(62, 226, 26, "x", "datos", 17)
    m = L.circulo(210, 178, 26, "×", tam=20); b = L.circulo(210, 278, 26, "b", "memoria", 17)
    s = L.circulo(358, 178, 26, "+", tam=20); p = L.caja(466, 151, 130, 54, "L = (s − 5)²", papel="control", tam=15)
    L.flecha(w.d(), (120, 130), (120, 168), (185, 168)); L.flecha(x.d(), (120, 226), (120, 188), (185, 188))
    L.flecha(m.d(), s.i()); L.flecha(b.d(), (358, 278), s.b()); L.flecha(s.d(), p.i())
    def v(x, y, val, grad, **k):
        L.texto(x, y, val, 14, "texto", 600, **k); L.texto(x, y + 18, grad, 14, "tenue", **k)
    v(150, 104, "0,5", "grad −12"); v(62, 270, "2", "grad −3")
    v(282, 146 - 12, "p = 1", "grad −6"); v(210, 322, "1", "grad −6")
    v(424, 134, "s = 2", "grad −6"); v(531, 224, "L = 9", "grad 1")
    L.texto(400, 268, "Regla de la cadena:", 14, "texto", 600, "start")
    L.texto(400, 288, "∂L/∂w = ∂L/∂p · x\n= −6 · 2 = −12", 14, "tenue", ancla="start")
    return L


@diagrama("02-perceptron-multicapa", "02-redes-neuronales")
def mlp():
    L = Lienzo("Perceptrón multicapa", "Cada capa mezcla con pesos y aplica una función no lineal.", 390,
               "Red con dos entradas, dos capas ocultas de cuatro neuronas y una salida. Cada neurona se conecta con todas "
               "las de la capa siguiente. El número de neuronas es solo un ejemplo.")
    cols = [(80, [168, 228], "datos"), (240, [108, 168, 228, 288], "modelo"), (400, [108, 168, 228, 288], "modelo"),
            (560, [198], "salida")]
    for (x1, a, _), (x2, b, _) in zip(cols, cols[1:]):
        for i in a:
            for j in b: L.linea(x1 + 19, i, x2 - 19, j, "borde", 1.4)
    for x, ys, p in cols:
        for y in ys: L.circulo(x, y, 19, "", p)
    for x, t in ((80, "Entrada x"), (240, "Capa oculta 1"), (400, "Capa oculta 2"), (560, "Salida ŷ")):
        L.texto(x, 332, t, 14, peso=600)
    return L


@diagrama("03-red-convolucional", "03-arquitecturas-clasicas")
def cnn():
    L = Lienzo("Red convolucional", "Un filtro pequeño recorre la imagen y busca el mismo patrón en todas partes.", 396,
               "Una imagen pasa por una convolución que produce mapas de rasgos, un agrupamiento que los reduce y una capa "
               "densa que da la clase. El filtro mira una ventana de tres por tres píxeles.")
    img = [[0, .1, .9, .9, .1, 0], [0, .9, .1, .1, .9, 0], [0, 0, 0, .2, .9, 0], [0, 0, .2, .9, .1, 0],
           [0, .2, .9, .1, 0, 0], [0, .9, .9, .9, .9, 0]]
    L._usa("datos"); g = L.celdas(28, 112, img, 20, "datos", hueco=2)
    L._pon("texto", lambda T: f'<rect x="48" y="110" width="68" height="68" rx="4" fill="none" stroke="{T["control"][1]}" stroke-width="3"/>')
    L._usa("control")
    L.texto(93, 268, "Imagen", 15, peso=600); L.texto(93, 288, "ventana de 3 × 3", color="tenue")
    def pila(x, y, lado, k, papel="modelo"):
        for i in range(k):
            L.caja(x + i * 9, y + i * 9, lado, lado, papel=papel)
        return x + (k - 1) * 9 + lado
    f = pila(226, 120, 84, 4); L.flecha((160, 178), (223, 178), txt="filtros", en=(190, 168))
    L.texto(282, 268, "Mapas de rasgos", 15, peso=600); L.texto(282, 288, "uno por filtro", color="tenue")
    h = pila(396, 141, 42, 4); L.flecha((f, 178), (396, 178), txt="", en=None)
    L.texto(430, 268, "Agrupar", 15, peso=600); L.texto(430, 288, "menos tamaño", color="tenue")
    c = L.caja(520, 148, 92, 60, "Clase", "«2»", "salida"); L.flecha((h, 178), c.i())
    L.texto(566, 268, "Capa densa", 15, peso=600); L.texto(566, 288, "decide", color="tenue")
    L.texto(28, 330, "Los pesos del filtro se comparten en toda la imagen: por eso necesita\nmuchos menos parámetros que una red densa.",
            color="tenue", ancla="start")
    L.H = 408
    return L


@diagrama("03-red-recurrente", "03-arquitecturas-clasicas")
def rnn():
    L = Lienzo("Red recurrente, desplegada en el tiempo", "La misma celda se repite y pasa su memoria al paso siguiente.", 354,
               "Las palabras el, gato y duerme entran una a una en la misma celda. Cada celda recibe además el estado oculto "
               "anterior y produce el siguiente estado y una salida.")
    ant = L.caja(28, 172, 74, 50, "h₀", papel="memoria", tam=17)
    for k, p in enumerate(("el", "gato", "duerme")):
        x = 156 + k * 164
        c = L.caja(x, 168, 110, 58, "Celda", "mismos W")
        e = L.caja(x + 10, 262, 90, 38, p, papel="datos", tam=15); o = L.caja(x + 15, 92, 80, 38, "y" + "₁₂₃"[k], papel="salida")
        L.flecha(ant.d(), c.i(), txt="" if k == 0 else "h" + "₁₂"[k - 1]); L.flecha(e.a(), c.b()); L.flecha(c.a(), o.b())
        ant = c
    return L


@diagrama("03-puerta-recurrente", "03-arquitecturas-clasicas")
def puerta():
    L = Lienzo("Una puerta decide qué recordar", "La actualización de una GRU mezcla lo viejo y lo nuevo según z.", 342,
               "En una GRU, la puerta z, entre 0 y 1, pondera el estado anterior por uno menos z y el estado candidato por z. "
               "La suma es el nuevo estado. Si z es 0, la memoria pasa intacta.")
    h = L.caja(28, 98, 140, 56, "Estado anterior", "h", "memoria", tam=15); c = L.caja(28, 220, 140, 56, "Candidato", "h̃")
    z = L.caja(222, 158, 110, 58, "Puerta z", "de 0 a 1", "control")
    a = L.circulo(395, 126, 21, "×", tam=18); b = L.circulo(395, 248, 21, "×", tam=18); s = L.circulo(470, 187, 21, "+", tam=18)
    n = L.caja(524, 159, 88, 56, "Nuevo\nestado", papel="memoria", tam=15)
    L.flecha(h.d(), a.i()); L.flecha(c.d(), b.i())
    L.flecha(z.d(), (395, 187), a.b(), txt="1 − z", en=(404, 172), ancla="start"); L.flecha((370, 187), (395, 187), b.a(), txt="z", en=(404, 218), ancla="start")
    L.flecha(a.d(), (470, 126), s.a()); L.flecha(b.d(), (470, 248), s.b()); L.flecha(s.d(), n.i())
    return L


@diagrama("03-autoencoder", "03-arquitecturas-clasicas")
def ae():
    L = Lienzo("Autoencoder", "Comprimir y reconstruir obliga a quedarse con lo esencial.", 366,
               "La entrada de ocho valores pasa por un codificador hasta un código de dos valores y un decodificador la "
               "reconstruye. La pérdida compara la reconstrucción con la entrada.")
    import random; random.seed(4)
    y0, cols = 190, [(44, 8, "datos"), (170, 5, "modelo"), (296, 2, "memoria"), (422, 5, "modelo"), (548, 8, "salida")]
    ent = [round(random.random(), 2) for _ in range(8)]
    for x, k, p in cols:
        L._usa(p); v = ent if k == 8 else [random.random() for _ in range(k)]
        L.celdas(x, y0 - (k * 23 - 3) / 2, [[a] for a in v], 48, p, alto=20)
    for x in (92, 218, 344, 470): L.flecha((x + 8, y0), (x + 76, y0))
    for x, t in ((68, "Entrada"), (194, "Codificador"), (320, "Código"), (446, "Decodificador"), (572, "Copia")):
        L.texto(x, 304, t, 14 if t == "Decodificador" else 15, peso=600)
    L.texto(320, 160, "cuello de botella", color="tenue")
    return L


@diagrama("04-fusiones-bpe", "04-tokenizacion")
def bpe():
    L = Lienzo("BPE: unir el par más frecuente", "Se parte de símbolos sueltos y se fusiona, una y otra vez.", 388,
               "Ejemplo con el texto casa cama capa. Primero se une c con a, que aparece tres veces, y sale ca. "
               "Después se une a con el espacio, que aparece dos veces. El vocabulario crece con cada fusión.")
    filas = [("Símbolos sueltos", list("casa␣cama␣capa"), ""),
             ("Fusión 1: c + a → ca", None, "el par aparece 3 veces"), ("Fusión 2: a + ␣ → a␣", None, "el par aparece 2 veces")]
    def une(t, a, b):
        o, i = [], 0
        while i < len(t):
            if i + 1 < len(t) and t[i] == a and t[i+1] == b: o.append(a + b); i += 2
            else: o.append(t[i]); i += 1
        return o
    t0 = filas[0][1]; t1 = une(t0, "c", "a"); t2 = une(t1, "a", "␣")
    for k, (t, nuevo) in enumerate(((t0, None), (t1, "ca"), (t2, "a␣"))):
        y = 112 + k * 88
        L.texto(28, y - 12, filas[k][0], 15, peso=600, ancla="start")
        L.texto(612, y - 12, f"{len(t)} tokens", 14, "tenue", ancla="end")
        x = 28
        for s in t:
            w = 38 * len(s) + 3.5 * (len(s) - 1)
            _ficha(L, x, y, w, 38, s, "datos" if len(s) == 1 else "modelo")
            x += w + 3.5
    L.texto(28, 352, "Frecuente → un solo token. Raro → varios trozos. Nunca hay palabras desconocidas.", 14, "tenue", ancla="start")
    L.H = 376
    return L


@diagrama("05-de-texto-a-vectores", "05-embeddings")
def emb():
    L = Lienzo("De texto a embeddings", "Palabras con vecinos parecidos acaban con vectores parecidos.", 344,
               "Un corpus se convierte en una tabla de coocurrencias, se pondera con PPMI, se comprime con SVD y se obtiene un "
               "vector por palabra que se compara con la similitud coseno.")
    a = L.caja(28, 96, 160, 72, "Corpus", "frases reales", "datos")
    b = L.caja(240, 96, 160, 72, "Contar", "¿quién aparece\ncerca de quién?")
    c = L.caja(452, 96, 160, 72, "Ponderar", "PPMI: quita lo\nque es azar")
    d = L.caja(452, 222, 160, 72, "Comprimir", "SVD: de miles a\npocas columnas")
    e = L.caja(240, 222, 160, 72, "Vectores", "uno por palabra", "memoria")
    f = L.caja(28, 222, 160, 72, "Comparar", "similitud coseno", "salida")
    for p, q in ((a.d(), b.i()), (b.d(), c.i()), (c.b(), d.a()), (d.i(), e.d()), (e.i(), f.d())): L.flecha(p, q)
    return L


@diagrama("05-similitud-coseno", "05-embeddings")
def coseno():
    L = Lienzo("Similitud coseno", "Importa hacia dónde apunta el vector, no lo largo que es.", 362,
               "Vectores en dos dimensiones. Gato y perro forman un ángulo pequeño y su coseno es alto; gato y tren forman "
               "un ángulo grande y su coseno es bajo. Es un ejemplo ilustrativo.")
    from math import cos, radians, sin
    ox, oy = 66, 306
    L.linea(ox, 92, ox, oy); L.linea(ox, oy, 350, oy)
    def fin(ang, r): return ox + r * cos(radians(ang)), oy - r * sin(radians(ang))
    for ang, r, t, p in ((62, 200, "perro", "modelo"), (48, 236, "gato", "modelo"), (8, 250, "tren", "datos")):
        x, y = fin(ang, r); L.flecha((ox, oy), (x, y), recta=True, color=p + "+"); L.texto(x + 8, y - 4, t, 16, peso=600, ancla="start")
    def arco(a1, a2, r, p): L.curva([fin(a1 + (a2 - a1) * k / 8, r) for k in range(9)], p, 2)
    arco(48, 62, 96, "salida"); arco(8, 48, 66, "control")
    x = 384
    L.texto(x, 120, "gato y perro", 16, peso=600, ancla="start")
    L.texto(x, 142, f"ángulo 14° → coseno {cos(radians(14)):.2f}".replace(".", ","), 14, "texto", 400, "start")
    L.texto(x, 182, "gato y tren", 16, peso=600, ancla="start")
    L.texto(x, 204, f"ángulo 40° → coseno {cos(radians(40)):.2f}".replace(".", ","), 14, "texto", 400, "start")
    L.texto(x, 252, "cos(a, b) = a·b / (|a|·|b|)", 14, ancla="start")
    L.texto(x, 278, "1: misma dirección\n0: sin relación", 14, "tenue", ancla="start")
    L.H = 336
    return L


@diagrama("06-atencion-qkv", "06-atencion")
def qkv():
    L = Lienzo("Atención: consulta, clave y valor", "Cada token pregunta, compara con las claves y mezcla los valores.", 560,
               "Los tokens X se proyectan en consultas Q, claves K y valores V. Q por K traspuesta se divide entre la raíz de d, "
               "se aplica la máscara causal y softmax para obtener los pesos, que multiplican a V y dan la salida.")
    x = L.caja(232, 84, 176, 48, "Tokens X", papel="datos")
    q = L.caja(28, 172, 170, 62, "Q = X·W_Q", "qué busco"); k = L.caja(235, 172, 170, 62, "K = X·W_K", "qué ofrezco")
    v = L.caja(442, 172, 170, 62, "V = X·W_V", "qué aporto")
    L.flecha(x.b(.2), (267.2, 152), (113, 152), q.a()); L.flecha(x.b(), k.a()); L.flecha(x.b(.8), (372.8, 152), (527, 152), v.a())
    s = L.caja(78, 274, 278, 50, "Parecido: Q·Kᵀ / √d"); L.flecha(q.b(), (113, 274)); L.flecha(k.b(), (320, 274))
    m = L.caja(78, 354, 278, 50, "Máscara causal", papel="control"); L.flecha(s.b(), m.a())
    f = L.caja(78, 434, 278, 50, "Softmax → pesos"); L.flecha(m.b(), f.a())
    r = L.caja(442, 428, 170, 62, "Salida", "pesos · V", "salida"); L.flecha(f.d(), r.i()); L.flecha(v.b(), r.a())
    L.texto(372, 374, "tapa el\nfuturo", color="tenue", ancla="start")
    L.H = 536
    return L


@diagrama("06-mascara-causal", "06-atencion")
def mascara():
    L = Lienzo("La máscara causal", "Cada palabra solo puede mirar hacia atrás y a sí misma.", 392,
               "Matriz de pesos de atención para el gato negro duerme. Las celdas por encima de la diagonal están tapadas. "
               "Cada fila suma uno. Los pesos son un ejemplo.")
    P = ["El", "gato", "negro", "duerme"]
    A = [[1.0], [.3, .7], [.1, .6, .3], [.1, .5, .1, .3]]
    vals = [[(f[j] if j < len(f) else None) for j in range(4)] for f in A]
    tx = [[(f"{f[j]:.1f}".replace(".", ",") if j < len(f) else "") for j in range(4)] for f in A]
    L._usa("modelo"); L.celdas(120, 132, vals, 70, "modelo", alto=46, textos=tx, tam=15, hueco=4)
    for j, p in enumerate(P):
        L.texto(155 + j * 74, 122, p, 14, peso=600); L.texto(108, 160 + j * 50, p, 14, peso=600, ancla="end")
    L.texto(268, 98, "a quién mira", 14, "tenue"); L.texto(108, 122, "quién mira", 14, "tenue", ancla="end")
    L.texto(440, 160, "«duerme» se apoya\nsobre todo en «gato».", 14, ancla="start")
    L.texto(440, 224, "Celda punteada:\nes futuro, peso 0.", 14, "tenue", ancla="start")
    L.texto(440, 288, "Cada fila suma 1.", 14, "tenue", ancla="start")
    L.H = 380
    return L


@diagrama("07-transformer", "07-transformer")
def transformer():
    L = Lienzo("Un GPT por dentro", "La atención comunica los tokens; la red densa procesa cada uno por separado.", 690,
               "De abajo arriba: tokens, embedding con posición, N bloques con normalización, atención con máscara causal, suma "
               "residual, normalización, red densa y suma residual; al final, normalización, capa lineal y softmax que dan la "
               "probabilidad del siguiente token.")
    cx, w = 210, 230
    x = cx - w / 2
    p = L.caja(x, 84, w, 46, "Siguiente token", papel="salida")
    o = L.caja(x, 154, w, 50, "Norma + lineal + softmax", tam=15)
    g = L.grupo(28, 228, 364, 318)
    L.texto(612 - 196, 256, "Bloque × N", 17, peso=700, ancla="start")
    s2 = L.circulo(cx, 256, 15, "+", tam=17); ff = L.caja(x, 292, w, 42, "Red densa (MLP)"); n2 = L.caja(x, 350, w, 32, "Normalización", papel="neutro", tam=14)
    s1 = L.circulo(cx, 412, 15, "+", tam=17); at = L.caja(x, 446, w, 42, "Atención causal"); n1 = L.caja(x, 502, w, 32, "Normalización", papel="neutro", tam=14)
    e = L.caja(x, 572, w, 46, "Embedding + posición") 
    for a, b in ((o, p), (s2, o), (ff, s2), (n2, ff), (s1, n2), (at, s1), (n1, at), (e, n1)): L.flecha(a.a(), b.b())
    # conexiones residuales
    L.flecha((cx, 553), (56, 553), (56, 412), s1.i()); L.flecha((cx, 390), (56, 390), (56, 256), s2.i())
    t = L.caja(x, 642, w, 42, "Tokens de entrada", papel="datos"); L.flecha(t.a(), e.b())
    for y, a, b in ((286, "Piensa por separado", "Transforma cada token\ncon una red pequeña."),
                    (356, "Camino residual", "Suma la entrada a la\nsalida: el gradiente\nllega a las primeras\ncapas."),
                    (466, "Comunica", "Cada token recoge\ninformación de los\nanteriores.")):
        L.texto(416, y + 16, a, 15, peso=600, ancla="start"); L.texto(416, y + 36, b, 14, "tenue", ancla="start")
    L.H = 734
    return L


def _softmax(z, T=1):
    e = [exp(a / T) for a in z]; return [a / sum(e) for a in e]


@diagrama("08-muestreo", "08-generacion")
def muestreo():
    L = Lienzo("Del modelo a la siguiente palabra", "«El gato se sentó en la…»", 420,
               "Tres pasos: las probabilidades del modelo; con temperatura 0,7 se concentran en las opciones altas; con top-k "
               "igual a 3 se descartan las demás y se reparte de nuevo la probabilidad. Al final se sortea una palabra.")
    pal = ["silla", "mesa", "cama", "luna"]; z = [2.2, 1.7, 1.2, .3]
    p1 = _softmax(z); p2 = _softmax(z, .7); s = sum(p2[:3]); p3 = [v / s for v in p2[:3]] + p2[3:]
    L._usa("modelo")
    for k, (t, sub, v, ap) in enumerate((("1. Probabilidades", "temperatura 1", p1, ()), ("2. Temperatura 0,7", "más concentradas", p2, ()),
                                         ("3. Top-k = 3", "fuera el resto", p3, (3,)))):
        x = 28 + k * 200
        L.grupo(x, 84, 184, 250); L.texto(x + 92, 110, t, 15, peso=600); L.texto(x + 92, 130, sub, color="tenue")
        L.barras(x + 12, 300, v, 118, 32, 10, etiquetas=None, apagadas=ap, maximo=.66)
        for i, q in enumerate(v):
            X = x + 28 + i * 42
            L.texto(X, 319, pal[i], 13.5, "tenue")
            L.texto(X, 300 - 118 * q / .66 - 6, "0" if i in ap else f"{q*100:.0f}", 13, peso=600)
    r = L.caja(220, 356, 200, 40, "Sorteo → «mesa»", papel="salida", tam=15)
    L.flecha((520, 334), (520, 376), r.d())
    L.texto(28, 380, "Porcentajes de ejemplo", color="tenue", ancla="start")
    L.H = 440
    return L


@diagrama("08-bucle-autorregresivo", "08-generacion")
def autorregresivo():
    L = Lienzo("Generar es repetir", "El modelo escribe un token, lo añade al texto y vuelve a empezar.", 306,
               "El contexto entra en el modelo, que da probabilidades. Se elige un token, se añade al contexto y se repite "
               "hasta que sale el token de fin o se alcanza el límite.")
    a = L.caja(28, 98, 140, 64, "Contexto", "tokens hasta ahora", "datos"); b = L.caja(222, 98, 130, 64, "Modelo", "probabilidades")
    c = L.caja(406, 98, 206, 64, "Muestreo", "elige un token", "control")
    d = L.caja(406, 206, 206, 50, "Fin o límite → texto", papel="salida", tam=15)
    L.flecha(a.d(), b.i()); L.flecha(b.d(), c.i()); L.flecha(c.b(), d.a())
    L.flecha((440, 162), (440, 184), (98, 184), a.b(), txt="añadir el token y repetir", en=(240, 204))
    return L


@diagrama("09-lora", "09-ajuste-fino")
def lora():
    L = Lienzo("LoRA: ajustar sin tocar el modelo", "Los pesos grandes se congelan y se entrena un desvío pequeño.", 408,
               "La entrada x pasa por la matriz congelada W y, en paralelo, por dos matrices pequeñas A y B entrenables de rango r. "
               "Las dos salidas se suman. Con d igual a 4096 y r igual a 8, W tiene 16,8 millones de números y A más B 65.536.")
    x = L.caja(28, 170, 84, 54, "x", papel="datos", tam=18)
    w = L.caja(200, 92, 200, 92, "W", "d × d · congelada", "neutro", tam=20)
    a = L.caja(200, 232, 84, 64, "A", "r × d", "modelo", tam=18); b = L.caja(316, 232, 84, 64, "B", "d × r", "modelo", tam=18)
    s = L.circulo(470, 197, 20, "+", tam=18); y = L.caja(524, 170, 88, 54, "Salida", papel="salida")
    L.flecha(x.d(), w.i()); L.flecha(x.d(), a.i()); L.flecha(a.d(), b.i())
    L.flecha(w.d(), (470, 138), s.a()); L.flecha(b.d(), (470, 264), s.b(), txt="· α/r", en=(434, 256)); L.flecha(s.d(), y.i())
    L.marca(228, 308, 144, "solo esto cambia")
    L.texto(28, 366, f"Ejemplo con d = 4096 y r = 8:  W tiene {4096**2/1e6:.1f} millones de pesos;".replace(".", ",")
            + "\nA y B juntas, 65.536, el 0,4 %.", 14, "tenue", ancla="start")
    L.H = 444
    return L


@diagrama("09-dpo", "09-ajuste-fino")
def dpo():
    L = Lienzo("DPO: aprender de preferencias", "Sube la respuesta elegida y baja la rechazada, sin alejarse del original.", 392,
               "Cada ejemplo tiene una pregunta, una respuesta preferida y otra rechazada. El modelo que se entrena y una copia "
               "congelada de referencia puntúan ambas, y la pérdida DPO actualiza solo el modelo entrenado.")
    p = L.caja(28, 178, 128, 58, "Pregunta", papel="datos"); b = L.caja(28, 98, 128, 54, "Preferida", papel="salida", tam=15); m = L.caja(28, 262, 128, 54, "Rechazada", papel="riesgo", tam=15)
    t = L.caja(236, 114, 170, 66, "Modelo", "se entrena"); r = L.caja(236, 236, 170, 66, "Referencia", "copia congelada", "memoria")
    d = L.caja(480, 172, 132, 70, "Pérdida DPO", papel="control", tam=15)
    L.linea(156, 125, 192, 125, "flecha"); L.linea(156, 207, 192, 207, "flecha"); L.linea(156, 289, 192, 289, "flecha"); L.linea(192, 125, 192, 289, "flecha")
    L.flecha((192, 147), t.i()); L.flecha((192, 269), r.i())
    L.flecha(t.d(), d.i(.35)); L.flecha(r.d(), d.i(.65))
    L.flecha(d.a(), (546, 96), (321, 96), t.a(), guion=True, txt="actualiza", en=(436, 88))
    L.papeles.remove("riesgo")
    L.H = 366
    return L


@diagrama("10-mezcla-de-expertos", "10-arquitecturas-modernas")
def moe():
    L = Lienzo("Mezcla de expertos (MoE)", "Muchos expertos disponibles, pero cada token solo usa unos pocos.", 366,
               "Un token entra en un enrutador que elige dos de cuatro expertos, con pesos 0,7 y 0,3. La salida es la suma "
               "ponderada de los dos; el resto no se calcula.")
    t = L.caja(28, 176, 90, 50, "Token", papel="datos"); r = L.caja(160, 168, 122, 66, "Enrutador", "elige 2", "control")
    s = L.circulo(496, 201, 19, "+", tam=18); L.flecha(t.d(), r.i())
    for k in range(4):
        y = 92 + k * 58; on = k in (0, 2)
        e = L.caja(334, y, 120, 44, f"Experto {k+1}", papel="modelo" if on else "neutro", tam=15)
        if on:
            L.flecha(r.d(), e.i(), txt="0,7" if k == 0 else "0,3", en=(318, y + 14 if k == 0 else y + 38), ancla="middle")
            L.flecha(e.d(), (496, y + 22), s.a()) if k == 0 else L.flecha(e.d(), (466, y + 22), (466, 201), s.i())
    o = L.caja(548, 180, 64, 42, "Salida", papel="salida", tam=14); L.flecha(s.d(), o.i())
    L.texto(28, 344 - 12, "Sin color, los expertos que este token no usa: ocupan memoria, pero no cálculo.", 14, "tenue", ancla="start")
    L.H = 380
    return L


@diagrama("10-atencion-agrupada", "10-arquitecturas-modernas")
def gqa():
    L = Lienzo("Compartir claves y valores", "Menos cabezas K y V significa menos memoria al generar.", 344,
               "Comparación con ocho cabezas de consulta. En la atención multicabeza hay ocho pares K y V; en la agrupada, GQA, "
               "dos; en la de una sola consulta, MQA, uno. La caché ocupa 8, 2 y 1 partes respectivamente.")
    for i, (t, sub, g) in enumerate((("Multicabeza", "8 pares K, V", 8), ("Agrupada (GQA)", "2 pares K, V", 2), ("Única (MQA)", "1 par K, V", 1))):
        x = 28 + i * 200
        L.grupo(x, 84, 184, 206); L.texto(x + 92, 110, t, 15, peso=600)
        qs = [x + 22 + k * 20 for k in range(8)]; ks = [sum(qs[j * 8 // g:(j + 1) * 8 // g]) / (8 // g) for j in range(g)]
        for k, q in enumerate(qs): L.linea(q, 150, ks[k * g // 8], 210, "tenue", 1.2)
        for q in qs: L.circulo(q, 146, 7.5, papel="modelo", leyenda=False)
        for k in ks: L.circulo(k, 214, 7.5, papel="memoria", leyenda=False)
        L.texto(x + 92, 252, sub, 14, peso=600)
        L.texto(x + 92, 274, f"caché: {'completa' if g == 8 else '1/4' if g == 2 else '1/8'}", 14, "tenue")
    L.circulo(38, 316, 7.5, papel="modelo", leyenda=False); L.texto(54, 321, "Consulta Q", color="tenue", ancla="start")
    L.circulo(158, 316, 7.5, papel="memoria", leyenda=False); L.texto(174, 321, "Clave y valor K, V", color="tenue", ancla="start")
    return L
