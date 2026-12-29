"""Módulos 31 a 33."""
import random
from math import atan2, cos, radians, sin

from lienzo import Lienzo, n

D = {}


def diagrama(ident, modulo):
    def r(f):
        D[ident] = (modulo, f)
        return f
    return r


@diagrama("31-arbol-de-decision", "31-arboles-y-tablas")
def arbol():
    L = Lienzo("Un árbol de decisión", "¿Seguirá abonada al gimnasio? Dos preguntas bastan para una respuesta.", 402,
               "De 200 personas, 120 van cuatro veces al mes o más. De ellas, con seis meses de alta o más siguen 72 de 80, el 90 por "
               "ciento; con menos, 26 de 40, el 65. De las 80 que van menos, con doce meses o más siguen 18 de 30, el 60 por ciento; con "
               "menos, 10 de 50, el 20, y el árbol predice que se irán. Datos de ejemplo.")
    r = L.caja(210, 88, 220, 58, "¿4 visitas al mes o más?", "200 personas", "control", tam=15)
    a = L.caja(62, 194, 220, 58, "¿6 meses de alta o más?", "120 personas", "control", tam=15)
    b = L.caja(358, 194, 220, 58, "¿12 meses de alta o más?", "80 personas", "control", tam=15)
    L.flecha(r.b(.3), (276, 170), (172, 170), a.a())
    L.flecha(r.b(.7), (364, 170), (468, 170), b.a())
    L.texto(224, 163, "sí", 14, "tenue")
    L.texto(416, 163, "no", 14, "tenue")
    hojas = [("Sigue", 72, 80), ("Sigue", 26, 40), ("Sigue", 18, 30), ("Se va", 10, 50)]
    for k, (t, s, m) in enumerate(hojas):
        x = 28 + k * 150
        h = L.caja(x, 300, 134, 60, t, f"siguen {s} de {m}", "salida")
        padre = a if k < 2 else b
        sale = padre.b(.25 if k % 2 == 0 else .75)
        cx = h.a()[0]
        if abs(cx - sale[0]) > 1:
            L.flecha(sale, (sale[0], 276), (cx, 276), h.a())
        else:
            L.flecha(sale, h.a())
        L.texto(cx + (-9 if k % 2 == 0 else 9), 293, "sí" if k % 2 == 0 else "no", 14, "tenue", ancla="end" if k % 2 == 0 else "start")
        L.texto(cx, 382, f"{100 * s / m:.0f} %", 16, peso=600)
    L.H = 438
    return L


def _arbolito(L, x, y, papel="modelo"):
    """Árbol de tres niveles de 56 x 52 con la raíz en (x, y)."""
    for dx in (-17, 17):
        L.linea(x, y, x + dx, y + 24, "flecha", 1.4)
        for d2 in (-8, 8):
            L.linea(x + dx, y + 24, x + dx + d2, y + 46, "flecha", 1.4)
            L.circulo(x + dx + d2, y + 46, 5, papel=papel, leyenda=False)
        L.circulo(x + dx, y + 24, 5, papel=papel, leyenda=False)
    L.circulo(x, y, 6, papel=papel, leyenda=False)


@diagrama("31-bosque-y-potenciacion", "31-arboles-y-tablas")
def bosque():
    L = Lienzo("Bosque o potenciación", "Muchos árboles que votan, o árboles en fila que se corrigen.", 412,
               "A la izquierda, un bosque: cuatro árboles independientes, cada uno con una muestra distinta de los datos, votan sí, no, sí y "
               "sí, y gana sí. A la derecha, la potenciación: el valor real es 10; el primer árbol predice 7, el segundo aprende el error, 3, "
               "y aporta 2, y el tercero aprende el error que queda, 1, y aporta 0,7. La suma es 9,7.")
    L.grupo(28, 84, 284, 296)
    L.texto(170, 110, "Bosque", 16, peso=600)
    L.texto(170, 130, "independientes, a la vez", 14, "tenue")
    for k, v in enumerate(("sí", "no", "sí", "sí")):
        x = 68 + k * 68
        _arbolito(L, x, 158)
        L.texto(x, 230, v, 15, peso=600)
        L.linea(x, 240, x, 262, "flecha", 1.6)
    L.linea(68, 262, 272, 262, "flecha", 1.6)
    s = L.caja(100, 300, 140, 54, "Gana «sí»", "3 votos de 4", "salida")
    L.flecha((170, 262), s.a())
    L.grupo(328, 84, 284, 296)
    L.texto(470, 110, "Potenciación", 16, peso=600)
    L.texto(470, 130, "en fila, valor real: 10", 14, "tenue")
    for k, (v, falta) in enumerate((("7", "faltan 3"), ("+2", "falta 1"), ("+0,7", "faltan 0,3"))):
        x = 378 + k * 92
        _arbolito(L, x, 158)
        L.texto(x, 230, v, 15, peso=600)
        L.texto(x, 250, falta, 14, "tenue")
        L.linea(x, 258, x, 274, "flecha", 1.6)
        if k < 2:
            L.flecha((x + 32, 182), (x + 62, 182))
    t = L.caja(400, 300, 140, 54, "Suma: 9,7", papel="salida")
    L.linea(378, 274, 562, 274, "flecha", 1.6)
    L.flecha((470, 274), t.a())
    L.papeles.clear()
    L.H = 400
    return L


@diagrama("32-pca", "32-agrupar-y-reducir")
def pca():
    L = Lienzo("PCA: quedarse con la dirección que más varía", "De dos números por punto a uno solo, perdiendo lo menos posible.", 392,
               "Una nube de puntos alargada en diagonal. El primer eje sigue la dirección en la que más varía. Cada punto se proyecta sobre "
               "ese eje: su posición a lo largo es lo que se guarda, y la distancia hasta el eje, en línea discontinua, lo que se pierde.")
    random.seed(11)
    cx, cy, ang = 216, 214, radians(28)
    ux, uy = cos(ang), -sin(ang)
    nube = []
    for k in range(13):
        t, d = -138 + k * 23 + random.uniform(-6, 6), (-1) ** k * random.uniform(12, 46)
        nube.append((cx + t * ux + d * uy, cy + t * uy - d * ux))
    # el eje se calcula de verdad: la dirección de mayor varianza de la nube
    cx, cy = (sum(p[i] for p in nube) / len(nube) for i in (0, 1))
    sxx = sum((x - cx) ** 2 for x, _ in nube)
    syy = sum((y - cy) ** 2 for _, y in nube)
    sxy = sum((x - cx) * (y - cy) for x, y in nube)
    ang = atan2(2 * sxy, sxx - syy) / 2
    ux, uy = cos(ang), sin(ang)
    L.grupo(28, 84, 376, 264)
    L.flecha((cx - 172 * ux, cy - 172 * uy), (cx + 176 * ux, cy + 176 * uy), recta=True, color="salida+")
    for x, y in nube:
        t = (x - cx) * ux + (y - cy) * uy
        px, py = cx + t * ux, cy + t * uy
        L.linea(x, y, px, py, "tenue", 1.3, "3 3")
        L.circulo(x, y, 5.5, papel="datos", leyenda=False)
        L.circulo(px, py, 4, papel="salida", leyenda=False)
    L.texto(396, 108, "eje principal", 14, peso=600, ancla="end")
    for y, t, s in ((112, "Dato original", "Dos números: x e y."), (178, "Proyección", "Un número: su posición\nen el eje. Se guarda."),
                    (262, "Línea discontinua", "Lo que se pierde: la\ndistancia hasta el eje.")):
        L.texto(446, y, t, 15, peso=600, ancla="start")
        L.texto(446, y + 20, s, 14, "tenue", ancla="start")
    L.circulo(430, 107, 5.5, papel="datos", leyenda=False)
    L.circulo(430, 173, 4, papel="salida", leyenda=False)
    L.linea(422, 257, 438, 257, "tenue", 1.6, "3 3")
    L.H = 368
    return L


@diagrama("33-modelo-del-mundo", "33-modelos-del-mundo")
def mundo():
    L = Lienzo("Imaginar antes de actuar", "Se prueban planes en el modelo y solo se ejecuta el primer paso.", 466,
               "La observación entra en un modelo que predice el estado siguiente. Con él se imaginan tres planes de tres acciones, con "
               "resultados 3, 8 y 5. Se elige el plan 2, se ejecuta solo su primera acción en el mundo real y lo que pasa de verdad vuelve "
               "como observación y como dato para mejorar el modelo.")
    o = L.caja(28, 168, 132, 64, "Observación", "cómo está todo", "datos", tam=15)
    m = L.caja(200, 160, 132, 80, "Modelo", "predice el\nestado siguiente")
    L.flecha(o.d(), m.i())
    L.texto(464, 100, "Planes imaginados", 15, peso=600)
    for k, r in enumerate((3, 8, 5)):
        y = 118 + k * 60
        if k == 1:
            L._pon("grupo", lambda T, y=y: f'<rect x="372" y="{n(y-8)}" width="240" height="50" rx="8" fill="{T["salida"][0]}" stroke="{T["salida"][1]}" stroke-width="1.5"/>')
        for j in range(3):
            c = L.circulo(396 + j * 48, y + 17, 11, papel="modelo", leyenda=False)
            if j:
                L.flecha((396 + (j - 1) * 48 + 11, y + 17), c.i())
        L.texto(600, y + 22, f"vale {r}", 15, peso=600, ancla="end")
    L.linea(332, 200, 352, 200, "flecha", 1.6)
    L.linea(352, 135, 352, 255, "flecha", 1.6)
    for k in range(3):
        L.flecha((352, 135 + k * 60), (372 if k == 1 else 385, 135 + k * 60))
    e = L.caja(414, 330, 156, 62, "Primera acción", "del plan elegido", "control", tam=15)
    w = L.caja(200, 330, 156, 62, "Mundo real", "pasa lo que pasa", "neutro")
    L.flecha((612, 195), (625, 195), (625, 304), (492, 304), e.a(), txt="se elige el mejor", en=(556, 296))
    L.flecha(e.i(), w.d())
    L.flecha(w.i(), (94, 361), o.b(), txt="nueva observación", en=(28, 384), ancla="start")
    L.flecha((266, 330), m.b(), guion=True, txt="dato para aprender", en=(256, 290), ancla="end")
    L.H = 438
    return L
