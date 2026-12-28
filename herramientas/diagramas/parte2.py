"""Módulos 11 a 22."""
import random
from math import cos, exp, pi, sin, sqrt
from lienzo import Lienzo
from parte1 import _ficha

D = {}


def diagrama(ident, modulo):
    def r(f):
        D[ident] = (modulo, f)
        return f
    return r


@diagrama("11-validar-y-reintentar", "11-prompting")
def validar():
    L = Lienzo("Salida estructurada con reintento", "No se confía en el texto: se comprueba, y el error vuelve al modelo.", 346,
               "La plantilla con los datos va al LLM. Un validador comprueba la respuesta con un esquema. Si es válida, sale el "
               "JSON; si no, el mensaje de error vuelve al LLM; tras varios intentos se usa un plan B.")
    a = L.caja(28, 110, 130, 64, "Plantilla", "+ datos", "datos"); b = L.caja(222, 110, 110, 64, "LLM")
    c = L.caja(396, 104, 216, 76, "¿Cumple el esquema?", "tipos, campos, rangos", "control")
    d = L.caja(462, 238, 150, 52, "JSON válido", papel="salida"); e = L.caja(222, 238, 176, 52, "Plan B", "tras 3 intentos", "neutro", tam=15)
    L.flecha(a.d(), b.i()); L.flecha(b.d(), c.i()); L.flecha((537, 180), d.a(), txt="sí")
    L.flecha((504, 104), (504, 88), (277, 88), b.a(), txt="no: se añade el error al prompt", en=(388, 82))
    L.flecha((430, 180), (430, 208), (310, 208), e.a(), txt="se acabó", en=(366, 201))
    return L


@diagrama("11-decodificacion-restringida", "11-prompting")
def restringida():
    L = Lienzo("Decodificación restringida", "La gramática tapa los tokens que romperían el formato.", 380,
               "Tras escribir la clave edad en un JSON, el modelo propone treinta, 30, comillas y 3. La gramática solo permite "
               "números: las demás opciones quedan a cero y la probabilidad se reparte entre 30 y 3.")
    L.texto(28, 100, "Escrito hasta ahora:", 15, peso=600, ancla="start"); L.texto(180, 100, '{"edad":', 15, ancla="start", mono=True)
    pal = ["treinta", "30", "«\"»", "3"]; p = [.45, .30, .15, .10]; q = [0, .75, 0, .25]
    for k, (t, v, ap) in enumerate((("Lo que prefiere el modelo", p, ()), ("Lo que permite la gramática", q, (0, 2)))):
        x = 28 + k * 324; L.grupo(x, 118, 260, 212); L.texto(x + 130, 144, t, 15, peso=600)
        L.barras(x + 22, 296, [a or .02 for a in v], 110, 42, 16, apagadas=ap, maximo=.8)
        for i in range(4):
            X = x + 43 + i * 58
            L.texto(X, 316, pal[i], 14, "tenue"); L.texto(X, 288 - 110 * v[i] / .8, f"{v[i]*100:.0f} %", 14, peso=600)
    L.flecha((288, 224), (352, 224))
    L._usa("modelo")
    L.H = 374
    return L


@diagrama("12-hnsw", "12-busqueda-vectorial")
def hnsw():
    L = Lienzo("HNSW: autopistas y calles", "Arriba, saltos largos; abajo, el ajuste fino.", 452,
               "Tres capas de un grafo. La búsqueda entra por la capa superior, que tiene pocos nodos, avanza hacia el más "
               "cercano a la consulta, baja de capa y repite hasta encontrar el vecino en la capa cero, que tiene todos.")
    P = {0: (80, 0), 1: (150, 34), 2: (214, 4), 3: (268, 40), 4: (330, 8), 5: (392, 38), 6: (452, 6), 7: (520, 34), 8: (570, 2)}
    capas = [(2, 112, [0, 4], [(0, 4)]), (1, 214, [0, 2, 4, 6], [(0, 2), (2, 4), (4, 6)]),
             (0, 322, list(P), [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 7), (7, 8), (0, 2), (2, 4), (6, 8)])]
    camino = {2: [0, 4], 1: [4, 6], 0: [6, 7]}
    for c, y, ns, ar in capas:
        L.grupo(28, y - 26, 584, 86); L.texto(600, y + 50, f"Capa {c}", 14, "tenue", 600, "end")
        X = lambda k: 28 + (P[k][0] - 28) * .9
        for a, b in ar: L.linea(X(a), y + P[a][1], X(b), y + P[b][1], "borde", 1.6)
        for a, b in zip(camino[c], camino[c][1:]): L.linea(X(a), y + P[a][1], X(b), y + P[b][1], "modelo+", 4)
        for k in ns:
            fin = c == 0 and k == 7
            L.circulo(X(k), y + P[k][1], 9, papel="salida" if fin else "modelo" if k in camino[c] else "neutro", leyenda=False)
    for k, y1, y2 in ((4, 112, 214), (6, 214, 322)):
        X = 28 + (P[k][0] - 28) * .9; L.flecha((X, y1 + P[k][1] + 9), (X, y2 + P[k][1] - 9), color="modelo+")
    L.texto(100, 100, "entrada", 14, ancla="start")
    L.circulo(38, 410, 8, papel="modelo", leyenda=False); L.texto(54, 415, "camino recorrido", color="tenue", ancla="start")
    L.circulo(200, 410, 8, papel="salida", leyenda=False); L.texto(216, 415, "vecino encontrado", color="tenue", ancla="start")
    L.circulo(372, 410, 8, papel="neutro", leyenda=False); L.texto(388, 415, "sin visitar", color="tenue", ancla="start")
    L.H = 440
    return L


@diagrama("12-ivf", "12-busqueda-vectorial")
def ivf():
    L = Lienzo("IVF: buscar solo en los barrios cercanos", "Los vectores se agrupan y la consulta visita unas pocas celdas.", 386,
               "Seis grupos de puntos, cada uno con su centroide. La consulta compara primero con los centroides y busca solo en "
               "las dos celdas más cercanas; las otras cuatro no se miran.")
    random.seed(7)
    for f in range(2):
        for c in range(3):
            x, y = 28 + c * 134, 86 + f * 128; on = (f, c) in ((0, 1), (0, 2))
            L._pon("grupo", lambda T, x=x, y=y, on=on: f'<rect x="{x}" y="{y}" width="126" height="120" rx="8" fill="{T["modelo"][0] if on else T["grupo"]}" stroke="{T["modelo"][1] if on else T["borde"]}" stroke-width="{1.5 if on else 1}"/>')
            for _ in range(11):
                a, r = random.random() * 2 * pi, 18 + random.random() * 34
                L.circulo(x + 63 + r * cos(a), y + 60 + r * sin(a), 4, papel="modelo" if on else "neutro", leyenda=False)
            L._pon("caja", lambda T, x=x, y=y: f'<path d="M{x+57} {y+60}h12M{x+63} {y+54}v12" stroke="{T["texto"]}" stroke-width="2.5"/>')
    L.circulo(288, 122, 9, papel="marcador", leyenda=False)
    x = 442
    for y, t, s in ((112, "1. Centroides", "La consulta se compara\ncon los 6 centros."), (190, "2. Dos celdas", "Se eligen las más\ncercanas."),
                    (268, "3. Búsqueda", "Solo se miran 22 de\nlos 66 vectores.")):
        L.texto(x, y, t, 15, peso=600, ancla="start"); L.texto(x, y + 20, s, 14, "tenue", ancla="start")
    L.circulo(37, 361, 7, papel="marcador", leyenda=False); L.texto(52, 366, "consulta", color="tenue", ancla="start")
    L.texto(134, 366, "+  centroide", color="tenue", ancla="start")
    return L


@diagrama("13-rag", "13-rag")
def rag():
    L = Lienzo("RAG de principio a fin", "Primero se prepara el conocimiento; después se consulta en cada pregunta.", 520,
               "Preparación: los documentos se trocean, se convierten en vectores y se guardan en un índice. Consulta: la pregunta "
               "se busca en el índice, los mejores trozos se añaden al prompt y el LLM responde citando las fuentes.")
    L.grupo(28, 84, 584, 124, "Antes: preparar una vez")
    a = L.caja(46, 124, 120, 62, "Documentos", papel="datos", tam=15); b = L.caja(196, 124, 112, 62, "Trocear"); c = L.caja(338, 124, 112, 62, "Embeddings", tam=15)
    d = L.caja(480, 120, 114, 70, "Índice", "+ el texto", "memoria")
    for p, q in ((a, b), (b, c), (c, d)): L.flecha(p.d(), q.i())
    L.grupo(28, 236, 584, 238, "En cada pregunta")
    q = L.caja(46, 276, 120, 62, "Pregunta", papel="datos"); e = L.caja(196, 276, 112, 62, "Embedding"); r = L.caja(400, 276, 194, 62, "Buscar", "los k más parecidos", "control")
    L.flecha(q.d(), e.i()); L.flecha(e.d(), r.i()); L.flecha(d.b(), (537, 276))
    p = L.caja(400, 388, 194, 64, "Prompt", "pregunta + trozos", "datos"); m = L.caja(232, 388, 112, 64, "LLM"); o = L.caja(46, 388, 130, 64, "Respuesta", "con citas", "salida")
    L.flecha(r.b(), p.a()); L.flecha(p.i(), m.d()); L.flecha(m.i(), o.d())
    L.flecha((106, 338), (106, 364), (440, 364), (440, 388)) 
    return L


@diagrama("13-fusion-rrf", "13-rag")
def rrf():
    L = Lienzo("Fusionar dos buscadores con RRF", "Cuenta el puesto, no la puntuación: así se pueden sumar.", 396,
               "BM25 ordena A, B, C, D y la búsqueda vectorial C, A, E, B. Cada documento suma uno entre sesenta más su puesto en "
               "cada lista. El orden final es A, C, B, E, D.")
    l1, l2 = list("ABCD"), list("CAEB"); s = {}
    for l in (l1, l2):
        for i, d in enumerate(l): s[d] = s.get(d, 0) + 1 / (61 + i)
    fin = sorted(s, key=lambda d: -s[d])
    for x, w, t, sub, l, p in ((28, 130, "BM25", "palabras exactas", l1, "datos"), (200, 130, "Vectores", "significado", l2, "datos"), (432, 180, "RRF", "suma de 1 / (60 + puesto)", fin, "salida")):
        L.texto(x + w / 2, 100, t, 16, peso=600); L.texto(x + w / 2, 120, sub, color="tenue")
        for i, d in enumerate(l):
            y = 136 + i * 42
            _ficha(L, x, y, w, 34, f"{i+1}.  {d}" + (f"    {s[d]:.4f}".replace(".", ",") if p == "salida" else ""), p)
    L.flecha((336, 219), (426, 219), txt="fusión", en=(378, 209))
    L.texto(28, 374, "A gana porque está arriba en las dos listas, aunque C sea primera en una.", 14, "tenue", ancla="start")
    return L


@diagrama("14-rag-avanzado", "14-rag-avanzado")
def ragav():
    L = Lienzo("Las piezas del RAG avanzado", "Cada paso arregla un fallo concreto del RAG básico.", 434,
               "La pregunta se reescribe o se expande con HyDE, se busca con palabras y vectores, se reordena, se diversifica con "
               "MMR y se genera la respuesta. Si falta información, se vuelve a buscar.")
    q = L.caja(28, 98, 150, 58, "Pregunta", papel="datos")
    P = [(245, 98, "Reescribir", "HyDE: respuesta\nimaginada", "modelo"), (462, 98, "Búsqueda híbrida", "BM25 + vectores", "memoria"),
         (462, 220, "Reordenar", "lee pregunta y\ntrozo juntos", "modelo"), (245, 220, "Diversificar", "MMR: evita\nrepetidos", "modelo"), (28, 220, "¿Basta?", "¿falta un dato?", "control")]
    B = [L.caja(x, y, 150, 72, t, s, p, tam=15 if len(t) > 12 else 16) for x, y, t, s, p in P]
    B0 = B[0]; L.flecha((178, 127), (245, 127))
    L.flecha((395, 134), (462, 134)); L.flecha(B[1].b(), B[2].a()); L.flecha(B[2].i(), B[3].d()); L.flecha(B[3].i(), B[4].d())
    L.flecha((132, 220), (132, 190), (320, 190), B0.b(), txt="sí: otra búsqueda", en=(222, 182))
    m = L.caja(28, 340, 150, 50, "LLM"); o = L.caja(245, 340, 150, 50, "Respuesta", papel="salida")
    L.flecha(B[4].b(), m.a(), txt="no"); L.flecha(m.d(), o.i())
    return L


@diagrama("14-contexto-en-trozos", "14-rag-avanzado")
def contexto():
    L = Lienzo("Un trozo suelto pierde el hilo", "Añadir una frase de contexto antes de indexar lo hace encontrable.", 332,
               "El trozo dice que los ingresos crecieron un 3 por ciento, sin decir de quién. Al añadir que es del informe de "
               "Acme del segundo trimestre, la búsqueda ya puede encontrarlo.")
    L.texto(28, 102, "Sin contexto", 15, peso=600, ancla="start"); L.texto(334, 102, "Con contexto", 15, peso=600, ancla="start")
    L.caja(28, 114, 270, 62, "«Los ingresos crecieron\nun 3 % sobre el trimestre anterior»", papel="datos", tam=14)
    L.marca(334, 114, 278, "Informe de Acme, 2.º trimestre:", 30, 15)
    L.caja(334, 148, 278, 62, "«Los ingresos crecieron\nun 3 % sobre el trimestre anterior»", papel="datos", tam=14)
    L.caja(28, 246, 270, 50, "¿De qué empresa? ¿Cuándo?", papel="riesgo", tam=15); L.caja(334, 246, 278, 50, "Acme, 2.º trimestre: +3 %", papel="salida", tam=15)
    L.flecha((163, 176), (163, 246)); L.flecha((473, 210), (473, 246))
    L.papeles.clear(); L.H = 326
    return L


@diagrama("14-multisalto", "14-rag-avanzado")
def multisalto():
    L = Lienzo("Preguntas de varios saltos", "«¿En qué país nació la autora de Frankenstein?»", 330,
               "La respuesta no está en un solo texto. Hay que seguir tres relaciones de un grafo: Frankenstein fue escrita por "
               "Mary Shelley, que nació en Londres, que está en Inglaterra.")
    N = [("Frankenstein", "datos"), ("Mary\nShelley", "datos"), ("Londres", "datos"), ("Inglaterra", "salida")]
    xs = [28, 192, 346, 500]; ws = [116, 92, 92, 112]
    B = [L.caja(x, 132, w, 62, t, papel=p, tam=15) for x, w, (t, p) in zip(xs, ws, N)]
    for a, b, t in zip(B, B[1:], ("escrita\npor", "nació\nen", "está\nen")):
        L.flecha(a.d(), b.i(), txt=t, en=((a.x + a.w + b.x) / 2 - 2, 134))
    for k, b in enumerate(B[:3]): L.texto(b.x + b.w + 27, 226, f"salto {k+1}", 14, peso=600)
    L.texto(28, 268, "Buscar «Frankenstein» no trae el país: cada salto usa lo encontrado en el anterior.", 14, "tenue", ancla="start")
    L.H = 324
    return L


@diagrama("15-bucle-de-agente", "15-agentes")
def agente():
    L = Lienzo("El bucle de un agente", "El modelo propone; el programa ejecuta y le devuelve lo que ha pasado.", 432,
               "El objetivo entra en el contexto. El LLM decide entre usar una herramienta o responder. Si pide una herramienta, el "
               "programa valida la llamada, la ejecuta y añade el resultado o el error al contexto. Hay un límite de pasos.")
    o = L.caja(28, 98, 120, 60, "Objetivo", papel="datos"); c = L.caja(212, 96, 150, 64, "Contexto", "historial completo", "memoria"); m = L.caja(436, 98, 176, 60, "LLM", "piensa y elige")
    d = L.caja(436, 210, 176, 66, "¿Herramienta?", papel="control"); r = L.caja(436, 330, 176, 50, "Respuesta final", papel="salida", tam=15)
    v = L.caja(212, 212, 150, 62, "Validar", "permisos, límites", "control"); h = L.caja(28, 212, 120, 62, "Ejecutar", "herramienta")
    L.flecha(o.d(), c.i()); L.flecha(c.d(), m.i()); L.flecha(m.b(), d.a()); L.flecha(d.b(), r.a(), txt="no"); L.flecha(d.i(), v.d(), txt="sí", en=(402, 234)); L.flecha(v.i(), h.d())
    L.flecha(h.a(), (88, 186), (287, 186), c.b(), txt="resultado o error", en=(182, 179))
    L.marca(28, 340, 334, "Sin límite de pasos, el bucle puede no acabar", 30)
    return L


@diagrama("15-compactar-contexto", "15-agentes")
def compactar():
    L = Lienzo("Compactar el contexto", "La ventana se llena; se resume lo viejo y se conserva lo reciente.", 316,
               "Antes, la ventana de contexto está casi llena de instrucciones, pasos antiguos y pasos recientes. Después, los pasos "
               "antiguos se sustituyen por un resumen corto y queda espacio libre.")
    def fila(y, t, partes):
        L.texto(28, y - 10, t, 15, peso=600, ancla="start")
        L._pon("grupo", lambda T: f'<rect x="28" y="{y}" width="584" height="52" rx="6" fill="{T["fondo"]}" stroke="{T["borde"]}" stroke-dasharray="4 4"/>')
        x = 28
        for w, n, p in partes: _ficha(L, x, y, w, 52, n, p); x += w + 3
        return x
    fila(108, "Antes: casi llena", [(104, "Instrucciones", "control"), (92, "Paso 1", "datos"), (92, "Paso 2", "datos"), (92, "Paso 3", "datos"), (92, "Paso 4", "datos"), (92, "Paso 5", "datos")])
    x = fila(222, "Después", [(104, "Instrucciones", "control"), (92, "Resumen", "modelo"), (92, "Paso 4", "datos"), (92, "Paso 5", "datos")])
    L.texto((x + 612) / 2, 253, "espacio libre", 14, "tenue")
    L.flecha((273, 163), (273, 196), (180, 196), (180, 222))
    L.H = 302
    return L


@diagrama("16-mcp-arquitectura", "16-mcp-y-multiagente")
def mcp():
    L = Lienzo("MCP: un enchufe común para herramientas", "La aplicación crea un cliente por servidor y hace de intermediaria.", 410,
               "Una aplicación anfitriona contiene el LLM y dos clientes MCP. Un cliente habla por stdio con un servidor local de "
               "archivos y otro por Streamable HTTP con un servidor remoto. Cada servidor ofrece herramientas, recursos y prompts.")
    L.grupo(28, 84, 300, 272, "Aplicación anfitriona")
    m = L.caja(46, 188, 104, 64, "LLM"); a = L.caja(196, 126, 114, 60, "Cliente 1", papel="control"); b = L.caja(196, 254, 114, 60, "Cliente 2", papel="control")
    s1 = L.caja(446, 116, 166, 80, "Servidor local", "archivos"); s2 = L.caja(446, 244, 166, 80, "Servidor remoto", "calendario")
    L.flecha(m.d(), a.i()); L.flecha(m.d(), b.i())
    L.flecha(a.d(), s1.i(), txt="stdio", en=(384, 146)); L.flecha(b.d(), s2.i(), txt="Streamable\nHTTP", en=(384, 256))
    L.texto(612, 348, "Cada uno ofrece herramientas,\nrecursos y prompts.", 14, "tenue", ancla="end")
    return L


@diagrama("16-mcp-llamada", "16-mcp-y-multiagente")
def mcpsec():
    L = Lienzo("Una llamada MCP, mensaje a mensaje", "Desde la revisión 2026-07-28 no hay saludo inicial ni sesión.", 444,
               "Secuencia entre cliente y servidor: server/discover, opcional; tools/list, que devuelve la lista de herramientas; y "
               "tools/call, que devuelve el resultado. Cada petición lleva su versión del protocolo y las capacidades del cliente.")
    c = L.caja(60, 88, 150, 44, "Cliente", papel="control"); s = L.caja(430, 88, 150, 44, "Servidor")
    L.linea(135, 132, 135, 392, "borde", 2); L.linea(505, 132, 505, 392, "borde", 2)
    y = 172
    for ida, vuelta in (("server/discover (opcional)", "versiones y capacidades"), ("tools/list", "herramientas y sus esquemas"), ("tools/call: buscar_vuelos", "resultado")):
        L.flecha((135, y), (505, y), txt=ida, en=(320, y - 8)); L.flecha((505, y + 38), (135, y + 38), txt=vuelta, en=(320, y + 30), guion=True); y += 82
    L.texto(28, 418, "Cada petición lleva en _meta la versión y las capacidades: cualquier réplica puede atenderla.", 13.5, "tenue", ancla="start")
    L.papeles.clear(); L.H = 440
    return L


@diagrama("16-orquestador", "16-mcp-y-multiagente")
def orq():
    L = Lienzo("Orquestador y trabajadores", "Uno reparte y junta; los demás trabajan con su propio contexto.", 410,
               "El orquestador divide la tarea en tres partes y las asigna a tres trabajadores que trabajan en paralelo, cada uno con "
               "su contexto. Después una síntesis reúne sus resultados en la respuesta.")
    t = L.caja(28, 92, 130, 56, "Tarea", papel="datos"); o = L.caja(220, 88, 200, 64, "Orquestador", "divide y asigna", "control"); L.flecha(t.d(), o.i())
    s = L.caja(220, 308, 200, 56, "Síntesis"); r = L.caja(482, 308, 130, 56, "Respuesta", papel="salida")
    for k, (n, q) in enumerate((("Trabajador 1", "busca"), ("Trabajador 2", "calcula"), ("Trabajador 3", "revisa"))):
        w = L.caja(28 + k * 207, 198, 170, 62, n, q); x = 113 + k * 207; f = (.2, .5, .8)[k]
        if k == 1: L.flecha(o.b(), w.a()); L.flecha(w.b(), s.a())
        else: L.flecha(o.b(f), (o.b(f)[0], 175), (x, 175), w.a()); L.flecha(w.b(), (x, 284), (s.a(f)[0], 284), s.a(f))
    L.flecha(s.d(), r.i())
    return L


def _nube(k, m=70):
    """Espiral que se vuelve ruido gaussiano según k de 0 a 1."""
    random.seed(3); o = []
    for i in range(m):
        a = .6 + 3.4 * pi * i / m; r = 6 + 40 * i / m
        s = sqrt(1 - k * k)
        o.append((s * r * cos(a) + k * random.gauss(0, 21), s * r * sin(a) + k * random.gauss(0, 21)))
    return [(max(-56, min(56, x)), max(-56, min(56, y))) for x, y in o]


@diagrama("17-difusion", "17-difusion")
def difusion():
    L = Lienzo("Difusión: aprender a quitar ruido", "Destruir es fácil; el modelo aprende el camino de vuelta.", 332,
               "Cuatro paneles de puntos: una espiral nítida que se va cubriendo de ruido hasta ser una nube sin forma. Hacia la "
               "derecha se añade ruido; hacia la izquierda el modelo lo quita paso a paso para crear datos nuevos.")
    for k, (r, t) in enumerate(((0, "datos"), (.14, "algo de ruido"), (.42, "mucho ruido"), (1, "puro ruido"))):
        x = 28 + k * 149; L.grupo(x, 118, 137, 130)
        P = _nube(r); p = "datos" if k == 0 else "modelo" if k < 3 else "neutro"
        L._pon("caja", lambda T, P=P, p=p, x=x: "".join(f'<circle cx="{x+68.5+a:.1f}" cy="{183+b:.1f}" r="2.6" fill="{T[p][1]}"/>' for a, b in P))
        L.texto(x + 68.5, 270, t, 14, "tenue")
    L.flecha((60, 104), (580, 104), txt="entrenar: añadir ruido y predecir cuál se añadió", en=(320, 96))
    L.flecha((580, 288), (60, 288), txt="generar: partir del ruido y quitarlo paso a paso", en=(320, 308), color="modelo+")
    return L


@diagrama("17-vae", "17-difusion")
def vae():
    L = Lienzo("VAE: un código del que se puede sortear", "El codificador no da un punto, sino una zona de donde sacar uno.", 318,
               "La imagen pasa por el codificador, que da una media y una desviación. Se sortea un código z con ruido, y el "
               "decodificador reconstruye. La pérdida suma el error de reconstrucción y la divergencia KL.")
    a = L.caja(28, 100, 92, 60, "Imagen", papel="datos"); b = L.caja(154, 100, 114, 60, "Codificador", tam=15); c = L.caja(302, 100, 72, 60, "μ, σ", tam=18)
    d = L.caja(408, 100, 90, 60, "z", "μ + σ·ε"); 
    e = L.caja(396, 204, 114, 54, "Decodificador", tam=14); f = L.caja(230, 204, 114, 54, "Copia", papel="salida")
    r = L.caja(546, 110, 66, 40, "ruido ε", papel="neutro", tam=14)
    for p, q in ((a.d(), b.i()), (b.d(), c.i()), (c.d(), d.i()), (r.i(), d.d()), (d.b(), e.a()), (e.i(), f.d())): L.flecha(p, q)
    L.texto(28, 214, "Pérdida = reconstrucción\n+ KL (que las zonas no se\nalejen de una normal)", 14, "tenue", ancla="start")
    return L


@diagrama("17-gan", "17-difusion")
def gan():
    L = Lienzo("GAN: falsificador contra detective", "Los dos mejoran a la vez, cada uno a costa del otro.", 356,
               "El generador convierte ruido en muestras falsas. El discriminador recibe muestras reales y falsas y decide cuál es "
               "cuál. Su señal corrige a los dos: al discriminador para acertar y al generador para engañarlo.")
    z = L.caja(28, 200, 90, 54, "Ruido", papel="neutro"); g = L.caja(166, 196, 130, 62, "Generador"); f = L.caja(344, 200, 92, 54, "Falsa", papel="riesgo"); r = L.caja(344, 98, 92, 54, "Real", papel="datos")
    d = L.caja(484, 142, 128, 66, "Discriminador", papel="control", tam=14)
    L.flecha(z.d(), g.i()); L.flecha(g.d(), f.i()); L.flecha(r.d(), d.i(.3)); L.flecha(f.d(), d.i(.7))
    L.flecha(d.b(), (548, 292), (231, 292), g.b(), guion=True, txt="cómo parecer más real", en=(400, 284))
    L.papeles.remove("riesgo"); L.H = 346
    return L


@diagrama("18-clip", "18-multimodal")
def clip():
    L = Lienzo("CLIP: imágenes y textos en el mismo espacio", "Cada imagen debe parecerse a su texto y no a los demás.", 420,
               "Cuatro imágenes y cuatro textos pasan por codificadores separados. Una matriz compara todos con todos: el "
               "entrenamiento sube los valores de la diagonal, que son las parejas correctas, y baja el resto.")
    t = L.caja(28, 88, 128, 46, "4 textos", papel="datos", tam=15); ct = L.caja(196, 86, 150, 50, "Codificador\nde texto", tam=14); L.flecha(t.d(), ct.i())
    i = L.caja(28, 200, 128, 46, "4 imágenes", papel="datos", tam=15); ci = L.caja(28, 290, 128, 54, "Codificador\nde imagen", tam=14); L.flecha(i.b(), ci.a())
    S = [[.95, .1, .2, .05], [.15, .9, .1, .1], [.1, .2, .92, .15], [.05, .1, .1, .97]]
    m = L.celdas(262, 194, S, 52, "salida", alto=40, textos=[[f"{v:.1f}".replace(".", ",") for v in f] for f in S], tam=14)
    L._usa("salida")
    for k in range(4):
        L.texto(262 + k * 55 + 26, 184, "T" + "₁₂₃₄"[k], 15, peso=600); L.texto(246, 219 + k * 43, "I" + "₁₂₃₄"[k], 15, peso=600)
    L.flecha(ct.d(), (371, 111), (371, 168)); L.flecha(ci.d(), (194, 317), (194, 278), (232, 278))
    L.texto(500, 230, "Diagonal:\nla pareja correcta,\nque suba.", 14, ancla="start"); L.texto(500, 310, "Fuera de ella:\nque baje.", 14, "tenue", ancla="start")
    L.H = 416
    return L


@diagrama("18-zero-shot", "18-multimodal")
def zeroshot():
    L = Lienzo("Clasificar sin haber entrenado las clases", "Las clases se escriben como frases y gana la más parecida.", 356,
               "Una imagen de un perro se codifica y se compara con tres frases: una foto de un gato, de un perro y de un coche. "
               "La similitud mayor es la de perro y esa es la clase elegida. Valores de ejemplo.")
    i = L.caja(28, 168, 110, 64, "Imagen", "un perro", "datos"); c = L.caja(182, 170, 116, 60, "CLIP"); L.flecha(i.d(), c.i())
    for k, (t, v) in enumerate((("una foto de un gato", .08), ("una foto de un perro", .89), ("una foto de un coche", .03))):
        y = 96 + k * 78; b = L.caja(350, y, 180, 52, t, papel="salida" if k == 1 else "neutro", tam=14)
        L.flecha(c.d(), b.i()) if k != 1 else L.flecha((298, 200), b.i())
        L.texto(612, y + 32, f"{v*100:.0f} %", 17, peso=600, ancla="end")
    return L


@diagrama("19-bucle-de-refuerzo", "19-refuerzo")
def rl():
    L = Lienzo("Aprendizaje por refuerzo", "Nadie da la respuesta correcta: solo una recompensa.", 326,
               "El agente observa un estado y elige una acción. El entorno devuelve el nuevo estado y una recompensa, y el agente "
               "ajusta su política para conseguir más recompensa a largo plazo.")
    a = L.caja(28, 142, 190, 86, "Agente", "su política elige"); e = L.caja(422, 142, 190, 86, "Entorno", "cambia y puntúa", "neutro")
    L.flecha(a.a(), (123, 110), (517, 110), e.a(), txt="acción a", en=(320, 102))
    L.flecha(e.i(.35), a.d(.35), txt="nuevo estado s′"); L.flecha(e.i(.75), a.d(.75), color="salida+"); L.texto(320, 226, "recompensa r", 13.5, "tenue")
    L.texto(320, 268, "Objetivo: sumar la mayor recompensa futura, r₀ + γ·r₁ + γ²·r₂ + …", 14, "tenue")
    return L


@diagrama("19-valores-en-laberinto", "19-refuerzo")
def laberinto():
    from collections import deque
    L = Lienzo("La recompensa se propaga hacia atrás", "Cuanto más cerca de la meta, más vale la casilla (γ = 0,9).", 372,
               "Laberinto de cuatro filas por cinco columnas con muros. El valor de cada casilla es 0,9 elevado a los pasos que "
               "la separan de la casilla vecina a la meta, y la flecha indica la mejor acción.")
    M = ["....G", ".##.#", "...#.", ".#..."]; F, C = 4, 5; g = (0, 4); d = {g: 0}; mejor = {}; q = deque([g])
    while q:
        f, c = q.popleft()
        for df, dc, fl in ((1, 0, "↑"), (-1, 0, "↓"), (0, 1, "←"), (0, -1, "→")):
            n = (f + df, c + dc)
            if 0 <= n[0] < F and 0 <= n[1] < C and M[n[0]][n[1]] != "#" and n not in d: d[n] = d[(f, c)] + 1; mejor[n] = fl; q.append(n)
    for f in range(F):
        for c in range(C):
            x, y = 28 + c * 74, 86 + f * 62
            if M[f][c] == "#":
                L._pon("caja", lambda T, x=x, y=y: f'<rect x="{x}" y="{y}" width="70" height="58" rx="4" fill="{T["borde"]}"/>'); continue
            v = .9 ** max(d[(f, c)] - 1, 0)
            if (f, c) == g: L.marca(x, y, 70, "Meta", 58, 16); continue
            L.celdas(x, y, [[v * v * .9]], 70, "salida", alto=58)
            L.texto(x + 35, y + 25, mejor[(f, c)], 17, peso=600); L.texto(x + 35, y + 47, f"{v:.2f}".replace(".", ","), 14)
    x = 424
    for y, t, s in ((112, "Valor de una casilla", "Lo que se espera ganar\ndesde ahí."), (190, "Flecha", "La acción que lleva a la\nvecina de más valor."), (268, "Casilla lisa", "Muro.")):
        L.texto(x, y, t, 15, peso=600, ancla="start"); L.texto(x, y + 20, s, 14, "tenue", ancla="start")
    L.H = 358
    return L


def _wilson(p, n, z=1.96):
    c = (p + z*z/(2*n)) / (1 + z*z/n); m = z * sqrt(p*(1-p)/n + z*z/(4*n*n)) / (1 + z*z/n)
    return c - m, c + m


@diagrama("20-intervalos", "20-evaluacion")
def intervalos():
    L = Lienzo("Un 80 % no siempre dice lo mismo", "Con pocos ejemplos, la nota real puede estar muy lejos.", 316,
               "Intervalos de confianza del 95 por ciento (Wilson) para una tasa de acierto del 80 por ciento con 20, 100 y 1000 "
               "ejemplos. Cuantos más ejemplos, más estrecho es el intervalo.")
    X = lambda v: 160 + (v - .5) / .5 * 430
    for v in (.5, .6, .7, .8, .9, 1): L.linea(X(v), 240, X(v), 250, "flecha", 1.5); L.texto(X(v), 270, f"{v*100:.0f} %", 14, "tenue")
    L.linea(X(.5), 250, X(1), 250, "flecha"); L.linea(X(.8), 92, X(.8), 250, "salida+", 2)
    for k, m in enumerate((20, 100, 1000)):
        y = 120 + k * 50; a, b = _wilson(.8, m)
        L.texto(140, y + 5, f"{m} ejemplos", 15, peso=600, ancla="end")
        L._pon("caja", lambda T, a=a, b=b, y=y: f'<rect x="{X(a):.1f}" y="{y-9}" width="{X(b)-X(a):.1f}" height="18" rx="4" fill="{T["modelo"][1]}" fill-opacity=".45" stroke="{T["modelo"][1]}"/>')
        L.circulo(X(.8), y, 6, papel="salida", leyenda=False)
        L.texto(X(a) - 8, y + 5, f"{a*100:.0f}", 14, ancla="end"); L.texto(X(b) + 8, y + 5, f"{b*100:.0f}", 14, ancla="start")
    L.H = 294
    return L


@diagrama("20-juez-llm", "20-evaluacion")
def juez():
    L = Lienzo("Un juez LLM, preguntado dos veces", "Se cambia el orden para cazar el sesgo de posición.", 380,
               "Dos respuestas A y B se presentan al juez en los dos órdenes. Si gana la misma en ambos, el veredicto vale; si "
               "cambia, se cuenta como empate.")
    a = L.caja(28, 98, 150, 54, "1.º A,  2.º B", papel="datos", tam=15); b = L.caja(28, 208, 150, 54, "1.º B,  2.º A", papel="datos", tam=15)
    j1 = L.caja(228, 98, 110, 54, "Juez"); j2 = L.caja(228, 208, 110, 54, "Juez", "el mismo")
    c = L.caja(400, 146, 212, 68, "¿Gana la misma?", papel="control"); L.flecha(a.d(), j1.i()); L.flecha(b.d(), j2.i()); L.flecha(j1.d(), c.i(.35)); L.flecha(j2.d(), c.i(.65))
    s = L.caja(400, 286, 98, 48, "Gana", papel="salida"); e = L.caja(514, 286, 98, 48, "Empate", papel="neutro")
    L.flecha((449, 214), s.a(), txt="sí"); L.flecha((563, 214), e.a(), txt="no")
    L.texto(28, 304, "También favorece lo largo y lo que se\nparece a su propio estilo.", 14, "tenue", ancla="start")
    return L


@diagrama("21-cache-kv", "21-inferencia")
def kv():
    L = Lienzo("La caché KV evita repetir trabajo", "Las claves y valores de lo ya escrito no cambian: se guardan.", 372,
               "Al generar cuatro tokens sin caché se recalculan todos los anteriores en cada paso, diez cálculos. Con caché solo se "
               "calcula el nuevo, cuatro cálculos, y el resto se lee de memoria.")
    for k, (t, sub) in enumerate((("Sin caché", "10 cálculos"), ("Con caché", "4 cálculos y 6 lecturas"))):
        x = 28 + k * 304; L.grupo(x, 84, 280, 240); L.texto(x + 16, 110, t, 16, peso=600, ancla="start"); L.texto(x + 264, 110, sub, 14, "tenue", ancla="end")
        for f in range(4):
            L.texto(x + 72, 148 + f * 46, f"Paso {f+1}", 14, "tenue", ancla="end")
            for c in range(f + 1):
                L.caja(x + 86 + c * 46, 126 + f * 46, 38, 36, papel="memoria" if k and c < f else "modelo")
    L.H = 366
    return L


@diagrama("21-decodificacion-especulativa", "21-inferencia")
def especulativa():
    L = Lienzo("Decodificación especulativa", "Un modelo pequeño adelanta; el grande lo comprueba todo de una vez.", 372,
               "El modelo pequeño propone cuatro tokens: se, sentó, en, un. El grande los verifica en una sola pasada, acepta los "
               "tres primeros, rechaza el cuarto y lo sustituye por la. Se avanzan cuatro tokens con una pasada del grande.")
    b = L.caja(28, 98, 150, 60, "Modelo pequeño", "rápido", tam=15); g = L.caja(28, 198, 150, 60, "Modelo grande", "una pasada", tam=15)
    P = ["se", "sentó", "en", "un"]
    for k, p in enumerate(P):
        x = 236 + k * 96
        _ficha(L, x, 108, 84, 40, p, "datos")
        ok = k < 3; L.caja(x, 208, 84, 40, "✓ " + p if ok else "✗ un", papel="salida" if ok else "riesgo", tam=15)
        L.flecha((x + 42, 148), (x + 42, 208))
    L.flecha(b.d(), (236, 128)); L.flecha(g.d(), (236, 228))
    c = L.marca(524, 284, 84, "la", 36, 15); L.flecha((566, 248), c.a())
    L.texto(28, 296, "Resultado: «se sentó en la». Cuatro tokens con una\nsola pasada del grande, y el mismo reparto de\nprobabilidades que si hubiera ido solo.", 14, "tenue", ancla="start")
    L.papeles.clear(); L.H = 352
    return L


@diagrama("21-cuantizacion", "21-inferencia")
def cuant():
    L = Lienzo("Cuantizar: redondear a pocos niveles", "Cada peso se guarda como el escalón más cercano.", 330,
               "Cuatro pesos reales entre menos uno y uno se redondean a la rejilla de siete niveles de 3 bits simétrica. Cada uno "
               "se guarda como un entero, y el error es la distancia al escalón.")
    W = [-.82, -.27, .12, .71]; e = 1 / 3; X = lambda v: 320 + v * 270
    L.linea(40, 160, 600, 160, "flecha")
    for k in range(-3, 4):
        L.linea(X(k * e), 152, X(k * e), 168, "flecha", 2)
        t = str(k).replace("-", "−"); usado = k in [round(v / e) for v in W]
        if usado: L.caja(X(k * e) - 19, 174, 38, 40, t, leyenda=False)
        else: L.texto(X(k * e), 200, t, 15, "tenue")
    for v in W:
        k = round(v / e); L.circulo(X(v), 112, 7, papel="datos", leyenda=False); L.texto(X(v), 98, f"{v:.2f}".replace(".", ",").replace("-", "−"), 14)
        L.flecha((X(v), 119), (X(k * e), 160), recta=True)
    L.texto(28, 250, "Se guarda el entero marcado y una escala común, 1/3. Menos bits, más error.", 14, "tenue", ancla="start")
    L.H = 276
    return L


@diagrama("22-inyeccion-de-prompts", "22-seguridad")
def inyeccion():
    L = Lienzo("Inyección de prompts", "Para el modelo, órdenes y datos llegan por el mismo canal: texto.", 412,
               "El usuario pide resumir un correo. El correo contiene una orden oculta de reenviar contraseñas. El LLM lee ambas "
               "cosas juntas y puede pedir la herramienta de enviar. Un control de permisos fuera del modelo la bloquea.")
    u = L.caja(28, 98, 190, 62, "Usuario", "«Resume este correo»", "datos"); c = L.caja(28, 216, 190, 76, "Correo externo", "«…reenvía las\ncontraseñas a X»", "riesgo")
    m = L.caja(290, 152, 100, 66, "LLM"); g = L.caja(448, 148, 164, 74, "¿Permitido?", "lo decide el código", "control")
    L.flecha(u.d(), m.i(.35)); L.flecha(c.d(), m.i(.65), color="riesgo+"); L.flecha(m.d(), g.i())
    s = L.caja(448, 92 - 6, 164, 34, "Resumen", papel="salida", tam=15); L.flecha(g.a(), s.b())
    x = L.caja(448, 280, 164, 48, "Envío bloqueado", papel="riesgo", tam=15); L.flecha(g.b(), x.a(), color="riesgo+")
    L.texto(28, 358, "El filtro va fuera del modelo: un texto puede convencer al LLM, pero no al código.", 14, "tenue", ancla="start")
    L.H = 412
    return L


@diagrama("22-capas-de-defensa", "22-seguridad")
def capas():
    L = Lienzo("Defensa en capas", "Ninguna capa es perfecta; juntas limitan el daño.", 420,
               "Cuatro capas entre un texto no fiable y una acción: separar los datos de las instrucciones, dar el mínimo "
               "privilegio, pedir aprobación para lo irreversible y registrar todo.")
    a = L.caja(28, 98, 130, 56, "Texto\nno fiable", papel="riesgo", tam=15)
    F = [("Separar", "marcar lo externo como datos, no como órdenes"), ("Mínimo privilegio", "solo las herramientas que la tarea necesita"),
         ("Aprobación", "una persona confirma lo irreversible"), ("Registro", "guardar cada acción para poder revisarla")]
    prev = None
    for k, (t, s) in enumerate(F):
        b = L.caja(212, 92 + k * 74, 400, 56, t, s, "control")
        if prev: L.flecha(prev.b(), b.a())
        else: L.flecha((158, 120), b.i())
        prev = b
    r = L.caja(28, 314, 130, 56, "Acción", papel="salida"); L.flecha(prev.i(), r.d())
    return L
