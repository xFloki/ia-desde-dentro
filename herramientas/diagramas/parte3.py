"""Módulos 23 a 26 y ampliaciones de los anteriores."""
from math import cos, hypot, pi, radians, sin

from lienzo import Lienzo
from parte1 import _ficha

D = {}


def diagrama(ident, modulo):
    def r(f):
        D[ident] = (modulo, f)
        return f
    return r


@diagrama("23-mejor-de-n", "23-razonamiento")
def mejor():
    L = Lienzo("Pensar varias veces y elegir", "Más intentos ayudan solo si se sabe reconocer el bueno.", 440,
               "A la pregunta 17 por 6 el modelo genera cuatro intentos: 102, 96, 102 y 112. Se puede votar, y gana 102 por repetirse, "
               "o puntuar cada intento con un verificador. Si el modelo se equivoca siempre igual, votar empeora.")
    q = L.caja(28, 172, 116, 60, "17 × 6", papel="datos", tam=18); m = L.caja(184, 172, 100, 60, "LLM")
    L.flecha(q.d(), m.i())
    for k, r in enumerate(("102", "96", "102", "112")):
        y = 92 + k * 58; b = L.caja(332, y, 92, 44, r, papel="datos"); L.flecha(m.d(), b.i()); L.linea(424, y + 22, 446, y + 22, "flecha", 1.6)
    L.linea(446, 114, 446, 288, "flecha", 1.6)
    v = L.caja(472, 98, 140, 60, "Votar", "102 sale 2 veces", "control"); w = L.caja(472, 244, 140, 60, "Verificar", "comprueba 17·6", "control")
    s = L.caja(497, 178, 90, 46, "102", papel="salida", tam=18)
    L.flecha((446, 128), v.i()); L.flecha((446, 274), w.i()); L.flecha(v.b(), s.a()); L.flecha(w.a(), s.b())
    L.texto(28, 348, "Votar falla cuando el modelo repite siempre el mismo error. Verificar falla\ncuando el verificador puntúa mal.", 14, "tenue", ancla="start")
    L.H = 418
    return L


@diagrama("23-grpo", "23-razonamiento")
def grpo():
    L = Lienzo("GRPO: aprender comparando intentos", "Cada respuesta se compara con la media de su grupo.", 398,
               "El modelo genera cuatro respuestas a un problema. Dos aciertan y reciben recompensa 1, y dos fallan y reciben 0. La "
               "media es 0,5, así que las buenas valen más 0,5 y se refuerzan, y las malas menos 0,5 y se debilitan.")
    m = L.caja(28, 172, 108, 64, "Modelo", "4 intentos")
    for x, t in ((232, "Respuesta"), (368, "Recompensa"), (530, "Menos la media (0,5)")): L.texto(x, 98, t, 14, peso=600)
    for k, ok in enumerate((1, 0, 0, 1)):
        y = 114 + k * 50; b = L.caja(184, y, 96, 38, f"Intento {k+1}", papel="datos", tam=14); L.flecha(m.d(), b.i())
        r = L.caja(332, y, 72, 38, str(ok), papel="control"); L.flecha(b.d(), r.i())
        s = L.caja(456, y, 156, 38, "+0,5: reforzar" if ok else "−0,5: debilitar", papel="salida" if ok else "riesgo", tam=14); L.flecha(r.d(), s.i())
    L.flecha((534, 302), (534, 332), (82, 332), m.b(), guion=True, txt="actualizar el modelo", en=(300, 324))
    L.papeles.remove("riesgo"); L.H = 380
    return L


@diagrama("24-lente-de-logits", "24-interpretabilidad")
def lente():
    L = Lienzo("La lente de logits", "Se aplica la salida final a cada capa para ver cuándo aparece la respuesta.", 414,
               "El texto el caballero andan pasa por cuatro capas. Tras cada una se aplica la misma capa de salida y se lee la letra más "
               "probable: espacio, d, t y t. La probabilidad de t sube del 4 al 81 por ciento. Valores de ejemplo.")
    t = L.caja(28, 344, 190, 44, "«el caballero andan…»", papel="datos", tam=14); ant = t
    L.texto(306, 98, "Misma salida final", 14, peso=600); L.texto(500, 98, "Probabilidad de «t»", 14, peso=600)
    for k, (l, p) in enumerate((("␣", .04), ("d", .11), ("t", .46), ("t", .81))):
        y = 280 - k * 56; c = L.caja(58, y, 130, 40, f"Capa {k+1}", tam=15); L.flecha(ant.a(), c.b()); ant = c
        r = L.caja(270, y, 72, 40, f"«{l}»", papel="salida" if l == "t" else "neutro"); L.flecha(c.d(), r.i())
        L._pon("caja", lambda T, y=y, p=p: f'<rect x="400" y="{y+11}" width="160" height="18" rx="3" fill="{T["grupo"]}" stroke="{T["borde"]}"/>'
               f'<rect x="400" y="{y+11}" width="{160*p:.1f}" height="18" rx="3" fill="{T["salida"][1]}"/>')
        L.texto(612, y + 25, f"{p*100:.0f} %", 14, peso=600, ancla="end")
    L.texto(250, 371, "Valores de ejemplo.", 14, "tenue", ancla="start")
    L.H = 440
    return L


@diagrama("24-superposicion", "24-interpretabilidad")
def superposicion():
    L = Lienzo("Superposición: más ideas que neuronas", "Si los rasgos casi nunca coinciden, comparten espacio.", 384,
               "Dos planos con dos neuronas como ejes. Con rasgos frecuentes solo caben dos, en ángulo recto y sin mezclarse. Con rasgos "
               "raros caben cinco, repartidos en un pentágono, a cambio de algo de interferencia.")
    for k, (t, sub, ang, nota) in enumerate((("Rasgos frecuentes", "2 rasgos, cada uno en su eje", (0, 90), "sin interferencia"),
                                             ("Rasgos raros", "5 rasgos en las mismas 2 neuronas", tuple(90 + 72 * i for i in range(5)), "algo de interferencia"))):
        x = 28 + k * 304; cx, cy = x + 140, 224; L.grupo(x, 84, 280, 266)
        L.texto(cx, 110, t, 16, peso=600); L.texto(cx, 130, sub, 14, "tenue")
        L.linea(cx - 84, cy, cx + 84, cy, "borde"); L.linea(cx, cy - 80, cx, cy + 80, "borde")
        for a in ang: L.flecha((cx, cy), (cx + 76 * cos(radians(a)), cy - 76 * sin(radians(a))), recta=True, color="modelo+")
        L.texto(cx, 334, nota, 14, peso=600)
    L.H = 374
    return L


@diagrama("24-autoencoder-disperso", "24-interpretabilidad")
def sae():
    L = Lienzo("Autoencoder disperso", "Separa la mezcla: muchas casillas y solo unas pocas encendidas.", 374,
               "Seis activaciones mezcladas de un modelo pasan por un codificador a una capa más ancha de dieciséis casillas, de las que solo "
               "dos se encienden, y un decodificador las reconstruye. Cada casilla encendida se puede estudiar como un rasgo.")
    v = [.7, .4, .9, .55, .3, .8]; L._usa("datos"); L._usa("salida")
    a = L.celdas(44, 128, [[x] for x in v], 48, "datos", alto=22); s = L.celdas(548, 128, [[x * .95] for x in v], 48, "salida", alto=22)
    f = [0] * 16; f[4], f[11] = 1, .75
    c = L.celdas(268, 100, [[f[2 * i], f[2 * i + 1]] for i in range(8)], 50, "modelo", alto=22); L._usa("modelo")
    cy = 128 + a.h / 2
    L.flecha((92, cy), (268, cy), txt="codificar", en=(178, cy - 9)); L.flecha((371, cy), (548, cy), txt="decodificar", en=(458, cy - 9))
    L.texto(68, 322, "Activaciones", 15, peso=600); L.texto(320, 322, "Rasgos: 2 de 16 activos", 15, peso=600); L.texto(560, 322, "Copia", 15, peso=600)
    L.H = 372
    return L


@diagrama("24-cabeza-de-induccion", "24-interpretabilidad")
def induccion():
    L = Lienzo("Cabeza de inducción", "«Esto ya lo he visto: después venía…»", 330,
               "Secuencia K, 7, M, 2, K. En la segunda K, la cabeza busca dónde apareció antes K, mira al símbolo que la siguió, el 7, y "
               "lo propone como siguiente.")
    S = ["K", "7", "M", "2", "K"]
    for k, t in enumerate(S): _ficha(L, 28 + k * 84, 158, 72, 50, t, "datos")
    r = L.caja(488, 158, 124, 50, "¿7?", papel="salida"); L.flecha((436, 183), r.i())
    L.flecha((400, 158), (400, 112), (148, 112), (148, 158), color="modelo+", txt="2. mira a lo que venía después", en=(274, 102))
    L.flecha((400, 208), (400, 250), (64, 250), (64, 208), guion=True, txt="1. busca dónde salió antes la misma letra", en=(232, 270))
    L.texto(550, 232, "3. lo repite", 14, "tenue")
    L.papeles.clear(); L.H = 296
    return L


@diagrama("25-del-sonido-al-espectrograma", "25-audio")
def espectro():
    L = Lienzo("Del sonido al espectrograma", "Se corta la onda en ventanas y se mide qué frecuencias hay en cada una.", 486,
               "Arriba, la onda de cinco notas, con una ventana marcada. A cada ventana se le aplica la transformada de Fourier. Abajo, el "
               "espectrograma: el tiempo va en horizontal, la frecuencia en vertical, y cada nota deja una franja a su altura.")
    notas = [1, 2, 3, 2, 4]; N, V, B = 720, 48, 9  # muestras, por ventana, bandas
    onda, fase = [], 0
    for i in range(N):
        fase += 2 * pi * notas[i * 5 // N] / V; onda.append(sin(fase) + .25 * sin(2 * fase))
    X = lambda i: 84 + i / N * 528
    pts = " ".join(f"{X(i):.1f},{130 - 28 * onda[i]:.1f}" for i in range(N))
    L.texto(28, 134, "Onda", 15, peso=600, ancla="start")
    L._pon("caja", lambda T: f'<polyline points="{pts}" fill="none" stroke="{T["datos"][1]}" stroke-width="1.8" stroke-linejoin="round"/>')
    ven = N // V; k0 = 7; w = 528 / ven
    L._pon("grupo", lambda T: f'<rect x="{84+k0*w:.1f}" y="88" width="{w:.1f}" height="84" rx="3" fill="{T["marcador"][0]}" fill-opacity=".55"/>')
    M = []
    for b in range(B, 0, -1):
        fila = []
        for k in range(ven):
            s = onda[k * V:(k + 1) * V]
            fila.append(hypot(sum(v * cos(2 * pi * b * j / V) for j, v in enumerate(s)), sum(v * sin(2 * pi * b * j / V) for j, v in enumerate(s))) / (V / 2))
        M.append(fila)
    mx = max(map(max, M)); M = [[min(1, v / mx) for v in f] for f in M]
    xc = 84 + (k0 + .5) * w
    f = L.caja(xc - 95, 202, 190, 44, "Fourier de la ventana", tam=15); L.flecha((xc, 172), f.a()); L.flecha(f.b(), (xc, 276))
    L.celdas(84, 278, M, w - 2, "salida", alto=15, hueco=2); L._usa("datos"); L._usa("salida")
    L.texto(28, 296, "agudo", 14, "tenue", ancla="start"); L.texto(28, 430, "grave", 14, "tenue", ancla="start")
    L.texto(612, 456, "tiempo →", 14, "tenue", ancla="end")
    L.H = 484
    return L


@diagrama("25-ctc", "25-audio")
def ctc():
    L = Lienzo("CTC: de muchos instantes a pocas letras", "El símbolo vacío separa las letras dobles de las largas.", 356,
               "El modelo da un símbolo por instante: c, c, a, vacío, l, vacío, l, e, e. Primero se unen los repetidos seguidos y después "
               "se quitan los vacíos. Queda calle, con sus dos eles, porque había un vacío entre ellas.")
    s = list("cca·l·lee"); u = [c for i, c in enumerate(s) if not i or c != s[i - 1]]; r = [c for c in u if c != "·"]
    for y, t, l, p in ((106, "1. Un símbolo por instante de audio", s, "datos"), (188, "2. Unir los repetidos seguidos", u, "modelo"), (270, "3. Quitar los vacíos", r, "salida")):
        L.texto(28, y - 10, t, 15, peso=600, ancla="start")
        for k, c in enumerate(l): _ficha(L, 28 + k * 66, y, 56, 38, "" if c == "·" else c, "neutro" if c == "·" else p)
    L.texto(400, 288, "La casilla sin letra es\nel vacío.", 14, "tenue", ancla="start")
    L.H = 332
    return L


@diagrama("26-preparar-los-datos", "26-preentrenamiento-y-escala")
def datos():
    L = Lienzo("Antes de entrenar: limpiar", "La calidad del corpus se decide aquí, no en el modelo.", 336,
               "Las páginas web pasan por extracción de texto, filtros de calidad e idioma, eliminación de duplicados y tokenización "
               "antes de llegar al preentrenamiento.")
    a = L.caja(28, 98, 160, 70, "Web, libros, código", "en bruto", "datos", tam=15); b = L.caja(240, 98, 160, 70, "Extraer", "solo el texto"); c = L.caja(452, 98, 160, 70, "Filtrar", "calidad e idioma", "control")
    d = L.caja(452, 216, 160, 70, "Deduplicar", "copias casi iguales", "control"); e = L.caja(240, 216, 160, 70, "Tokenizar", "y barajar"); f = L.caja(28, 216, 160, 70, "Preentrenar", papel="salida")
    for p, q in ((a.d(), b.i()), (b.d(), c.i()), (c.b(), d.a()), (d.i(), e.d()), (e.i(), f.d())): L.flecha(p, q)
    L.H = 340
    return L


@diagrama("26-repartir-el-computo", "26-preentrenamiento-y-escala")
def reparto():
    L = Lienzo("¿Más parámetros o más datos?", "Con el mismo cómputo, lo mejor está en un punto intermedio.", 368,
               "Curva esquemática del error según el tamaño del modelo con un presupuesto de cómputo fijo. Con pocos parámetros el modelo "
               "se queda corto; con demasiados, no hay cómputo para suficientes datos. El mínimo está entre los dos extremos.")
    L.linea(70, 100, 70, 290, "flecha"); L.linea(70, 290, 600, 290, "flecha"); L.texto(64, 92, "Error", 14, "tenue", ancla="start")
    L.linea(330, 126, 330, 290, "salida+", 1.5, "4 4")
    L.curva([(96, 128), (170, 184), (250, 222), (330, 234), (410, 222), (490, 184), (574, 122)], "modelo")
    L.circulo(330, 234, 6, papel="salida", leyenda=False); L.marca(262, 98, 136, "Reparto óptimo")
    L.texto(96, 256, "Modelo pequeño,\nmuchos datos", 14, ancla="start"); L.texto(580, 256, "Modelo enorme,\npocos datos", 14, ancla="end")
    L.texto(335, 316, "Parámetros, con el cómputo total fijo →", 14, "tenue")
    L.H = 340
    return L


@diagrama("26-paralelismo", "26-preentrenamiento-y-escala")
def paralelismo():
    L = Lienzo("Repartir el entrenamiento entre GPU", "Tres formas de partir el trabajo, que se suelen combinar. Cada barra es una capa.", 372,
               "Paralelismo de datos: cada GPU tiene el modelo entero y ve datos distintos. De tubería: cada GPU tiene unas capas y pasa el "
               "resultado a la siguiente. De tensores: cada capa se parte entre las GPU.")
    info = (("Por datos", "Modelo entero en cada\nGPU, datos distintos"), ("Por capas", "Cada GPU, unas capas;\nse pasan el resultado"), ("Por tensores", "Cada capa, partida\nentre las GPU"))
    for i, (t, s) in enumerate(info):
        x = 28 + i * 200; L.grupo(x, 84, 184, 252); L.texto(x + 92, 110, t, 16, peso=600); L.texto(x + 92, 296, s, 14, "tenue")
        for g in range(2):
            gx = x + 12 + g * 84
            L._pon("grupo", lambda T, gx=gx: f'<rect x="{gx}" y="126" width="76" height="142" rx="6" fill="{T["fondo"]}" stroke="{T["neutro"][1]}"/>')
            L.texto(gx + 38, 146, f"GPU {g+1}", 14, "tenue")
            for c in range(4):
                y = 156 + c * 26
                if i == 1 and (c < 2) != (g == 0): continue
                if i == 2: L.celdas(gx + (26 if g == 0 else 0), y, [[.25]], 50, "modelo", alto=20)
                else: L.celdas(gx + 8, y, [[.25]], 60, "modelo", alto=20)
        if i == 1: L.flecha((x + 80, 192), (x + 134, 192), (x + 134, 208))
    L.papeles.clear(); L._usa("modelo")
    L.H = 378
    return L


@diagrama("23-cadena-de-pasos", "23-razonamiento")
def cadena():
    L = Lienzo("Escribir los pasos da más cómputo", "Cada token escrito es otra pasada por el modelo.", 330,
               "Problema: tres cajas de doce huevos, se rompen cinco. Al responder de golpe el modelo dice 36, que está mal. Escribiendo los "
               "pasos calcula 3 por 12 igual a 36, y 36 menos 5 igual a 31, que es correcto.")
    q = L.caja(28, 150, 154, 76, "3 cajas de 12", "se rompen 5 huevos", "datos")
    L.texto(224, 96, "De golpe", 15, peso=600, ancla="start"); L.texto(224, 206, "Paso a paso", 15, peso=600, ancla="start")
    m = L.caja(500, 108, 112, 50, "✗ 36", papel="riesgo", tam=18, leyenda=False); L.flecha(q.d(.3), (203, q.d(.3)[1]), (203, 133), m.i())
    a = L.caja(224, 218, 112, 50, "3 · 12 = 36", tam=15); b = L.caja(362, 218, 112, 50, "36 − 5 = 31", tam=15); c = L.caja(500, 218, 112, 50, "✓ 31", papel="salida", tam=18)
    L.flecha(q.d(.7), (203, q.d(.7)[1]), (203, 243), a.i()); L.flecha(a.d(), b.i()); L.flecha(b.d(), c.i())
    L.H = 318
    return L


@diagrama("25-de-voz-a-texto", "25-audio")
def voz():
    L = Lienzo("De voz a texto", "El sonido se convierte en una imagen, y la imagen en palabras.", 332,
               "La onda se transforma en un espectrograma mel, un codificador transformer lo resume y un decodificador escribe el texto token "
               "a token, mirando al codificador con atención cruzada. Es el esquema de Whisper.")
    a = L.caja(28, 98, 130, 66, "Onda", "16 kHz", "datos")
    b = L.caja(220, 98, 160, 66, "Espectrograma", "escala mel"); c = L.caja(442, 98, 170, 66, "Codificador", "transformer")
    d = L.caja(442, 220, 170, 66, "Decodificador", "un token cada vez"); e = L.caja(220, 220, 160, 66, "«hola, mundo»", papel="salida", tam=15)
    L.flecha(a.d(), b.i()); L.flecha(b.d(), c.i()); L.flecha(c.b(), d.a(), txt="atención cruzada", en=(516, 196), ancla="end"); L.flecha(d.i(), e.d())
    return L


@diagrama("01-boosting", "01-aprender-de-datos")
def boosting():
    L = Lienzo("Boosting: corregir lo que falta", "Cada árbol pequeño aprende el error que dejaron los anteriores.", 344,
               "Para predecir el valor 10, el primer árbol aporta 7 y faltan 3; el segundo aporta 2 y falta 1; el tercero aporta 0,7 y falta "
               "0,3. La predicción es la suma: 9,7.")
    X = lambda v: 148 + v * 38
    ant = 0
    for k, (v, falta) in enumerate(((7, "faltan 3"), (2, "falta 1"), (.7, "faltan 0,3"))):
        y = 96 + k * 54
        L.texto(28, y + 23, f"Árbol {k+1}", 15, peso=600, ancla="start")
        _ficha(L, X(0), y, X(ant) - X(0), 34, "", "neutro") if ant else None
        _ficha(L, X(ant), y, v * 38, 34, f"+{v}".replace(".", ","), "modelo") if v > 1 else _ficha(L, X(ant), y, v * 38, 34, "", "modelo")
        ant += v
        L.texto(604, y + 23, falta, 14, "tenue", ancla="end")
    L.linea(X(10), 88, X(10), 286, "salida+", 2, "5 4")
    y = 262; L.texto(28, y + 23, "Suma", 15, peso=600, ancla="start"); _ficha(L, X(0), y, 9.7 * 38, 34, "9,7", "salida")
    L.texto(604, y + 23, "real: 10", 14, "tenue", ancla="end"); L.H = 322
    return L


@diagrama("14-reordenar", "14-rag-avanzado")
def reordenar():
    L = Lienzo("Primero rápido, después fino", "Lo caro solo se aplica a los pocos que pasan el primer filtro.", 330,
               "De un millón de trozos, una búsqueda vectorial rápida deja cien. Un modelo de reordenación, más lento, lee cada uno junto a la "
               "pregunta y deja cinco para el prompt.")
    a = L.caja(28, 98, 120, 160, "1 000 000", "de trozos", "memoria"); b = L.caja(182, 146, 120, 64, "Búsqueda", "rápida")
    c = L.caja(336, 128, 76, 100, "100", "trozos", "datos"); d = L.caja(442, 146, 98, 64, "Reordenar", "preciso", tam=15)
    e = L.caja(566, 152, 46, 52, "5", papel="salida", tam=18)
    for p, q in ((a, b), (b, c), (c, d), (d, e)): L.flecha(p.d(), q.i())
    L.texto(242, 234, "compara vectores\nya calculados", 14, "tenue"); L.texto(491, 234, "lee pregunta y\ntrozo juntos", 14, "tenue")
    L.H = 324
    return L


@diagrama("14-maxsim", "14-rag-avanzado")
def maxsim():
    L = Lienzo("MaxSim: comparar palabra a palabra", "Cada palabra de la pregunta busca su mejor pareja en el trozo.", 356,
               "Tabla de parecidos entre las palabras precio, billete, tren y las palabras coste, del, pasaje, ferroviario. El máximo de cada "
               "fila es 0,8, 0,9 y 0,7, y la puntuación del trozo es su suma: 2,4. Valores de ejemplo.")
    P, Q = ["precio", "billete", "tren"], ["coste", "del", "pasaje", "ferrov."]
    V = [[.8, .1, .3, .1], [.2, .1, .9, .3], [.1, .0, .3, .7]]
    L.celdas(118, 118, [[v if v == max(f) else v * .4 for v in f] for f in V], 78, "modelo", alto=46, hueco=4, tam=15, textos=[[f"{v:.1f}".replace(".", ",") for v in f] for f in V])
    for j, q in enumerate(Q): L.texto(157 + j * 82, 106, q, 14, peso=600)
    L.texto(530, 106, "máximo", 14, peso=600)
    for i, p in enumerate(P):
        y = 118 + i * 50; L.texto(104, y + 28, p, 14, peso=600, ancla="end")
        L.caja(494, y + 3, 72, 40, f"{max(V[i]):.1f}".replace(".", ","), papel="control", tam=15); L.flecha((446, y + 23), (494, y + 23))
    s = L.caja(470, 288, 120, 38, "suma: 2,4", papel="salida", tam=15); L.flecha((530, 261), s.a()); L._usa("modelo")
    L.texto(118, 302, "Pregunta en las filas, trozo en las columnas.", 14, "tenue", ancla="start")
    L.H = 366
    return L


@diagrama("15-habilidades", "15-agentes")
def habilidades():
    L = Lienzo("Habilidades en tres niveles", "El agente solo carga lo que necesita en cada momento.", 340,
               "Nivel 1: el nombre y la descripción de cada habilidad están siempre en el contexto. Nivel 2: las instrucciones se leen si la tarea "
               "encaja. Nivel 3: los archivos y scripts se abren solo cuando hacen falta.")
    N = [("1. Nombre y descripción", "siempre en el contexto", 300, "unas líneas"), ("2. Instrucciones", "si la tarea encaja con la descripción", 360, "unas páginas"),
         ("3. Archivos y scripts", "solo cuando un paso los pide", 420, "sin límite práctico")]
    prev = None
    for k, (t, s, w, c) in enumerate(N):
        b = L.caja(28, 90 + k * 76, w, 66 if k == 2 else 56, t, s, ("datos", "datos", "memoria")[k]); L.texto(612, 123 + k * 76, c, 14, "tenue", ancla="end")
        if prev: L.flecha((178, prev.y + 56), (178, b.y))
        prev = b
    L.H = 362
    return L


@diagrama("17-flow-matching", "17-difusion")
def flujo():
    import random
    L = Lienzo("Flow matching: ir en línea recta", "El modelo aprende la dirección que lleva del ruido a los datos.", 344,
               "A la izquierda, puntos de ruido; a la derecha, puntos de datos en un círculo. Cada pareja se une con una recta y el modelo aprende la "
               "velocidad en cada punto del camino. Para generar se sigue esa velocidad en unos pocos pasos.")
    random.seed(5); cy = 184
    for k in range(9):
        a = 2 * pi * k / 9 + .2
        x0, y0 = 112 + max(-46, min(46, random.gauss(0, 24))), cy - 72 + k * 18
        x1, y1 = 520 + 50 * cos(a), cy + 66 * sin(a)
        if k in (0, 4, 8): L.flecha((x0 + 5, y0), (x1, y1), recta=True, color="modelo+")
        else: L.linea(x0, y0, x1, y1, "borde", 1.4)
        L.circulo(x0, y0, 5, papel="neutro", leyenda=False); L.circulo(x1, y1, 5, papel="datos", leyenda=False)
    L.texto(112, 282, "Ruido (t = 0)", 15, peso=600); L.texto(520, 282, "Datos (t = 1)", 15, peso=600)
    L.texto(28, 314, "Entrenar: velocidad objetivo = dato − ruido.  Generar: seguirla en pocos pasos.", 14, "tenue", ancla="start")
    L.H = 336
    return L


@diagrama("18-imagen-en-un-llm", "18-multimodal")
def parches():
    L = Lienzo("Cómo ve una imagen un LLM", "La imagen se corta en parches y cada parche se vuelve un token más.", 358,
               "Una imagen se corta en nueve parches. Un codificador visual y una proyección los convierten en tokens que se colocan junto a los "
               "tokens de la pregunta. El LLM lee la secuencia completa y responde.")
    I = [[.2, .5, .2], [.4, .95, .5], [.7, .8, .7]]
    L.celdas(28, 100, I, 34, "datos", hueco=5); L._usa("datos"); L.texto(84, 236, "9 parches", 14, "tenue")
    c = L.caja(188, 118, 176, 76, "Codificador visual", "+ proyección"); L.flecha((145, 156), c.i())
    L.texto(412, 106, "Tokens de la imagen", 14, peso=600, ancla="start")
    L.celdas(412, 118, [[v for f in I for v in f]], 19, "datos", alto=34, hueco=3); L.texto(412, 180, "Tokens de la pregunta", 14, peso=600, ancla="start")
    x = 412
    for t, w in (("¿Qué", 48), ("animal", 60), ("es?", 40)): _ficha(L, x, 192, w, 34, t, "datos"); x += w + 4
    L.flecha((364, 140), (408, 140))
    m = L.caja(412, 262, 194, 50, "LLM"); L.flecha((509, 226), m.a()); r = L.caja(188, 262, 176, 50, "«Un perro»", papel="salida"); L.flecha(m.i(), r.d())
    return L


@diagrama("22-triada-peligrosa", "22-seguridad")
def triada():
    L = Lienzo("La tríada peligrosa", "Con las tres a la vez, un texto ajeno puede sacar tus datos.", 382,
               "Un agente que lee contenido no fiable, accede a datos privados y puede comunicarse con el exterior permite que una instrucción "
               "oculta robe información. Quitar cualquiera de las tres piezas corta el ataque.")
    a = L.caja(28, 98, 178, 66, "Texto no fiable", "webs, correos", "riesgo"); b = L.caja(231, 98, 178, 66, "Datos privados", "archivos, claves", "memoria"); c = L.caja(434, 98, 178, 66, "Salida al exterior", "enviar, publicar", "control")
    g = L.caja(231, 214, 178, 60, "Agente"); L.flecha(a.b(), (117, 244), g.i()); L.flecha(b.b(), g.a()); L.flecha(c.b(), (523, 244), g.d())
    r = L.caja(28, 306, 178, 44, "Robo de datos", papel="riesgo", tam=15); L.flecha(g.b(), (320, 328), r.d(), color="riesgo+")
    L.marca(368, 310, 244, "Quita una y el ataque se corta", 36)
    L.H = 392
    return L
