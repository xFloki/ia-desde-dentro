"""Módulos 27 a 30."""
import random

from lienzo import Lienzo, n
from parte1 import _ficha

D = {}


def diagrama(ident, modulo):
    def r(f):
        D[ident] = (modulo, f)
        return f
    return r


def _coma(v):
    return f"{v:.1f}".replace(".", ",")


@diagrama("27-paso-de-mensajes", "27-redes-de-grafos")
def mensajes():
    L = Lienzo("Paso de mensajes en un grafo", "Cada nodo se actualiza con lo que le cuentan sus vecinos.", 402,
               "El nodo A tiene tres vecinos, B, C y D, con vectores 0,9 y 0,1; 0,6 y 0,4; 0,3 y 0,7. Su media es 0,6 y 0,4. Se "
               "mezcla a partes iguales con el vector de A, 0,2 y 0,8, y el nuevo vector de A es 0,4 y 0,6.")
    vecinos = [("B", (.9, .1)), ("C", (.6, .4)), ("D", (.3, .7))]
    propio = (.2, .8)
    media = tuple(sum(v[i] for _, v in vecinos) / 3 for i in range(2))
    nuevo = tuple((a + b) / 2 for a, b in zip(propio, media))

    def vector(x, y, v, papel):
        return L.celdas(x, y, [v], 38, papel, alto=32, textos=[[_coma(a) for a in v]], tam=14)

    for k, (nombre, v) in enumerate(vecinos):
        y = 122 + k * 62
        L.circulo(50, y, 21, nombre, "datos", 16)
        w = vector(82, y - 16, v, "datos")
        L.flecha(w.d(), (246, 184))

    m = L.caja(246, 154, 104, 60, "Media", "0,6 y 0,4")
    x = L.caja(402, 154, 104, 60, "Mezcla", "mitad y mitad")
    L.flecha(m.d(), x.i())
    L.circulo(268, 306, 21, "A", "memoria", 16)
    p = vector(300, 290, propio, "memoria")
    L.flecha(p.d(), (454, 306), x.b(), txt="lo que ya sabía", en=(462, 268), ancla="start")
    s = vector(533, 168, nuevo, "salida")
    L._usa("salida")
    L.flecha(x.d(), s.i())
    L.texto(572, 150, "A, nuevo", 15, peso=600)
    L.texto(90, 92, "Mensajes", 15, peso=600)
    L.texto(28, 354, "En una red real, los pesos de la mezcla se aprenden. Con otra ronda llega\nla información de los vecinos de los vecinos.",
            14, "tenue", ancla="start")
    L.H = 420
    return L


@diagrama("28-dos-torres", "28-recomendacion")
def torres():
    L = Lienzo("Dos torres y una segunda fase", "Primero se buscan candidatos deprisa; después se ordenan con calma.", 404,
               "La torre de la persona convierte su historial y la edad de su cuenta en un vector. La torre del artículo hace lo mismo con "
               "su texto y su categoría. El producto de los dos vectores elige unos cientos de candidatos entre todo el catálogo, y un "
               "modelo más preciso los ordena para mostrar diez.")
    filas = [("Persona", "historial,\nedad de la cuenta", (.8, .2, .6, .4)), ("Artículo", "texto,\ncategoría", (.7, .3, .5, .6))]
    prod = L.caja(488, 148, 124, 60, "Producto", "cuánto encajan")
    for k, (t, sub, v) in enumerate(filas):
        y = 92 + k * 98
        a = L.caja(28, y, 144, 74, t, sub, "datos")
        b = L.caja(210, y + 8, 106, 58, "Torre", "de la persona" if k == 0 else "del artículo")
        c = L.celdas(354, y + 25, [v], 20, "memoria", alto=24)
        L.flecha(a.d(), b.i())
        L.flecha(b.d(), c.i())
        L.flecha(c.d(), (550, y + 37), prod.a() if k == 0 else prod.b())
        L.texto(399, y + 16, "vector", 14, "tenue")
    L._usa("memoria")
    c = L.caja(458, 300, 154, 58, "Candidatos", "unos cientos", "datos")
    o = L.caja(236, 300, 164, 58, "Ordenar", "modelo más preciso", "control")
    r = L.caja(28, 300, 150, 58, "Lista final", "10 artículos", "salida")
    L.flecha((588, 208), (588, 300))
    L.flecha(c.i(), o.d())
    L.flecha(o.i(), r.d())
    return L


def _animal(L, x, y, tipo, relleno, trazo, ojos=True):
    """Silueta de 74 x 84 con centro en (x, y). `relleno` y `trazo` son funciones del tema."""
    def pinta(T):
        a = f'fill="{relleno(T)}" stroke="{trazo(T)}" stroke-width="1.6" stroke-linejoin="round"'
        o = [f'<path d="M{n(x+18)} {n(y+34)}q22 0 16 -26" fill="none" stroke="{relleno(T) if not ojos else trazo(T)}" stroke-width="5" stroke-linecap="round"/>',
             f'<path d="M{n(x-24)} {n(y+40)}q-2 -42 24 -42t24 42z" {a}/>']
        if tipo == "gato":
            o.append(f'<path d="M{n(x-22)} {n(y-14)}L{n(x-21)} {n(y-42)}L{n(x-8)} {n(y-32)}H{n(x+8)}L{n(x+21)} {n(y-42)}L{n(x+22)} {n(y-14)}'
                     f'Q{n(x+18)} {n(y+6)} {n(x)} {n(y+6)}T{n(x-22)} {n(y-14)}Z" {a}/>')
        else:
            o.append(f'<ellipse cx="{n(x)}" cy="{n(y-15)}" rx="20" ry="21" {a}/>'
                     f'<path d="M{n(x-15)} {n(y-32)}q-16 2 -14 30q10 2 14 -14z" {a}/><path d="M{n(x+15)} {n(y-32)}q16 2 14 30q-10 2 -14 -14z" {a}/>')
        if ojos:
            o += [f'<circle cx="{n(x+d)}" cy="{n(y-17)}" r="2.6" fill="{T["texto"]}"/>' for d in (-8, 8)]
            o.append(f'<ellipse cx="{n(x)}" cy="{n(y-7)}" rx="{3 if tipo == "gato" else 5}" ry="{2 if tipo == "gato" else 3.5}" fill="{T["texto"]}"/>')
        return "".join(o)
    L._pon("caja", pinta)


@diagrama("29-tareas-de-vision", "29-deteccion-y-segmentacion")
def tareas():
    L = Lienzo("Cuatro preguntas sobre la misma foto", "De «¿qué hay?» a «¿qué píxeles son de cada animal?»", 502,
               "La misma escena, dos gatos que se tapan un poco y un perro, en cuatro tareas. Clasificar: hay gato y perro. Detectar: una "
               "caja por animal. Segmentar por clases: los píxeles de los dos gatos tienen el mismo color. Segmentar por objetos: cada "
               "gato tiene el suyo.")
    escena = [("gato", 62, "datos"), ("gato", 112, "datos"), ("perro", 212, "memoria")]
    info = [("Clasificar", "¿qué hay?"), ("Detectar", "¿dónde está cada uno?"), ("Segmentar por clases", "¿de qué clase es cada píxel?"),
            ("Segmentar por objetos", "¿de qué animal es cada píxel?")]
    for k, (t, sub) in enumerate(info):
        x, y = 28 + (k % 2) * 300, 84 + (k // 2) * 208
        L.grupo(x, y, 284, 196)
        L.texto(x + 14, y + 23, t, 15, peso=600, ancla="start")
        L.texto(x + 14, y + 42, sub, 14, "tenue", ancla="start")
        for i, (tipo, dx, papel) in enumerate(escena):
            cx, cy = x + dx, y + 116
            if k == 3 and i == 1:
                papel = "salida"
            if k < 2:
                _animal(L, cx, cy, tipo, lambda T: T["fondo"], lambda T: T["neutro"][1])
            else:
                _animal(L, cx, cy, tipo, lambda T, p=papel: T[p][1], (lambda T, p=papel: T[p][1]) if k == 2 else (lambda T: T["grupo"]), ojos=False)
            if k == 1:
                izq, anc = ((cx - 30, 66), (cx - 27, 70), (cx - 33, 74))[i]
                L._pon("caja", lambda T, izq=izq, anc=anc, cy=cy, p=papel: f'<rect x="{n(izq)}" y="{n(cy-47)}" width="{anc}" height="92" rx="2" '
                       f'fill="none" stroke="{T[p][1]}" stroke-width="2.5"/>')
        pies = [[(142, "gato, perro")], [(56, "gato"), (120, "gato"), (216, "perro")], [(88, "gato"), (212, "perro")],
                [(56, "gato 1"), (120, "gato 2"), (212, "perro 1")]][k]
        for dx, p in pies:
            L.texto(x + dx, y + 182, p, 14, peso=600)
    return L


@diagrama("29-u-net", "29-deteccion-y-segmentacion")
def unet():
    L = Lienzo("U-Net: bajar, subir y no perder el detalle", "Al bajar se entiende qué hay; los atajos recuerdan dónde estaba.", 432,
               "La imagen de 64 por 64 baja a 32 por 32 y a 16 por 16 mientras los canales pasan de 16 a 32 y 64. Después sube otra vez "
               "hasta 64 por 64. Dos atajos copian los mapas de la bajada a la subida del mismo tamaño. La salida da una clase por píxel.")
    img = L.caja(28, 138, 68, 58, "Imagen", papel="datos", tam=14)
    sal = L.caja(536, 138, 76, 58, "Máscara", papel="salida", tam=14)
    b1 = L.caja(132, 117, 18, 100)
    b2 = L.caja(196, 235, 34, 58)
    f = L.caja(287, 325, 66, 32)
    a2 = L.caja(410, 235, 34, 58)
    a1 = L.caja(490, 117, 18, 100)
    L.flecha(img.d(), b1.i())
    L.flecha(b1.b(), (141, 264), b2.i())
    L.flecha(b2.b(), (213, 341), f.i())
    L.flecha(f.d(), (427, 341), a2.b())
    L.flecha(a2.d(), (499, 264), a1.b())
    L.flecha(a1.d(), sal.i())
    L.flecha(b1.d(), a1.i(), color="modelo+", txt="atajo: copiar y juntar", en=(320, 158))
    L.flecha(b2.d(), a2.i(), color="modelo+", txt="atajo", en=(320, 255))
    L.texto(141, 104, "64 × 64, 16 canales", 14, "tenue")
    L.texto(320, 287, "32 × 32, 32 canales", 14, "tenue")
    L.texto(320, 378, "16 × 16, 64 canales", 14, "tenue")
    L.texto(28, 300, "Bajar: menos lado,\nmás canales", 14, peso=600, ancla="start")
    L.texto(612, 300, "Subir: recupera\nel tamaño", 14, peso=600, ancla="end")
    return L


@diagrama("30-validacion-temporal", "30-series-temporales")
def temporal():
    L = Lienzo("Validar sin mirar al futuro", "Se entrena con el pasado y se prueba con lo que viene después.", 372,
               "Doce meses en tres cortes. En cada corte la ventana de entrenamiento crece: cinco, siete y nueve meses. Le sigue un mes de "
               "hueco y dos de prueba. Debajo, tachado, un reparto al azar que mezcla meses de prueba entre los de entrenamiento.")
    papeles = {"e": "datos", "h": "neutro", "p": "salida", ".": None}
    azar = list("eeeeeeeeeppp")
    random.Random(2).shuffle(azar)
    filas = [("Corte 1", "eeeeehpp...."), ("Corte 2", "eeeeeeehpp.."), ("Corte 3", "eeeeeeeeehpp"), ("Al azar", azar)]
    paso, x0 = 41, 122
    for m in range(12):
        L.texto(x0 + m * paso + 19, 98, str(m + 1), 14, "tenue")
    L.texto(28, 98, "Mes", 14, "tenue", ancla="start")
    for k, (t, meses) in enumerate(filas):
        y = 110 + k * 48 + (22 if k == 3 else 0)
        L.texto(28, y + 23, t, 15, peso=600, ancla="start")
        for m, c in enumerate(meses):
            if papeles[c]:
                _ficha(L, x0 + m * paso, y, 38, 34, "", papeles[c])
    y = 110 + 3 * 48 + 22 + 17
    L._pon("texto", lambda T: f'<path d="M{x0-6} {y}H{x0+12*paso+3}" stroke="{T["riesgo"][1]}" stroke-width="4" stroke-linecap="round"/>')
    L.texto(x0, y + 40, "✗ Entrena con meses posteriores a los de prueba: la nota suele salir inflada.", 14, ancla="start")
    x = 28
    for p, t, w in (("datos", "Entrenamiento", 122), ("neutro", "Hueco, no se usa", 140), ("salida", "Prueba", 70)):
        _ficha(L, x, 350, 17, 13, "", p)
        L.texto(x + 24, 361, t, 13.5, "tenue", ancla="start")
        x += w + 12
    L.H = 382
    return L
