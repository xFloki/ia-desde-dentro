"""Lienzo mínimo para dibujar diagramas en SVG, solo con la biblioteca estándar."""
import re
from base64 import b64encode
from html import escape
from pathlib import Path

from tokens import MONO, NOMBRES, RADIO, SANS, TEMAS


TRADUCE: dict[str, str] = {}  # español: inglés. Lo llena generar.py cuando hace la versión inglesa


def tr(txt):
    if not TRADUCE or txt in TRADUCE: return TRADUCE.get(txt, txt)
    # números y comillas sueltos: 0,5 y 45 % y «t» pasan a 0.5, 45% y "t"
    return re.sub(r"(\d) %", r"\1%", re.sub(r"(\d),(\d\d?\b|\d{4}\b)", r"\1.\2", txt)).translate({171: '"', 187: '"'})


class Caja:
    def __init__(s, x, y, w, h):
        s.x, s.y, s.w, s.h = x, y, w, h

    # Anclas: d(erecha), i(zquierda), a(rriba), b(ajo). `f` desliza a lo largo del lado (0..1).
    def d(s, f=.5): return (s.x + s.w, s.y + s.h * f)
    def i(s, f=.5): return (s.x, s.y + s.h * f)
    def a(s, f=.5): return (s.x + s.w * f, s.y)
    def b(s, f=.5): return (s.x + s.w * f, s.y + s.h)


def n(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def figura(T, papel, x, y, w, h, grosor=1.5):
    """La forma de cada papel: hoja, bloque, cilindro, hexágono, cápsula o recuadro discontinuo."""
    r, t = T[papel]
    a = f'fill="{r}" stroke="{t}" stroke-width="{grosor}" stroke-linejoin="round"'
    if papel == "datos":
        c = min(12, h * .3)
        return (f'<path d="M{n(x)} {n(y)}H{n(x+w-c)}L{n(x+w)} {n(y+c)}V{n(y+h)}H{n(x)}Z" {a}/>'
                f'<path d="M{n(x+w-c)} {n(y)}V{n(y+c)}H{n(x+w)}" fill="none" stroke="{t}" stroke-width="{grosor}" stroke-linejoin="round"/>')
    if papel == "memoria":
        e = min(7, h * .2)
        return (f'<path d="M{n(x)} {n(y+e)}V{n(y+h-e)}A{n(w/2)} {n(e)} 0 0 0 {n(x+w)} {n(y+h-e)}V{n(y+e)}" {a}/>'
                f'<ellipse cx="{n(x+w/2)}" cy="{n(y+e)}" rx="{n(w/2)}" ry="{n(e)}" {a}/>')
    if papel == "control":
        c = min(14, h * .3)
        return (f'<path d="M{n(x+c)} {n(y)}H{n(x+w-c)}L{n(x+w)} {n(y+h/2)}L{n(x+w-c)} {n(y+h)}'
                f'H{n(x+c)}L{n(x)} {n(y+h/2)}Z" {a}/>')
    rr = min(h / 2, 26) if papel == "salida" else 1 if papel == "riesgo" else min(RADIO, h / 4)
    g = ' stroke-dasharray="6 3"' if papel == "riesgo" and h > 20 else ""
    return f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="{n(rr)}" {a}{g}/>'


ANCHOS = {"datos": 34, "modelo": 104, "memoria": 53, "control": 110, "salida": 60, "riesgo": 41}  # de la leyenda
ANCHOS_EN = {"datos": 34, "modelo": 146, "memoria": 38, "control": 126, "salida": 44, "riesgo": 30}
FUENTE = b64encode((Path(__file__).parent / "gabarito-diagramas.woff2").read_bytes()).decode()


class Lienzo:
    """Un diagrama. Las órdenes se guardan y se pintan una vez por tema."""

    def __init__(s, titulo, idea, alto, desc, ancho=640):
        titulo, idea, desc = tr(titulo), tr(idea), tr(desc)
        s.titulo, s.idea, s.W, s.H, s.desc = titulo, idea, ancho, alto, desc
        s.capas = {"grupo": [], "flecha": [], "caja": [], "texto": []}
        s.papeles = []
        s.discontinua = None
        s.texto(28, 38, titulo, 19, peso=700, ancla="start")
        s.texto(28, 61, idea, 14, color="tenue", ancla="start")

    # ---- piezas ----
    def _pon(s, capa, f): s.capas[capa].append(f)

    def _usa(s, papel):
        if papel in NOMBRES and papel not in s.papeles:
            s.papeles.append(papel)

    def _t(s, x, y, txt, tam, color, peso, ancla, mono):
        fam = f' font-family="{MONO}"' if mono else ""
        ps = f' font-weight="{peso}"' if peso != 400 else ""
        return lambda T: (f'<text x="{n(x)}" y="{n(y)}" font-size="{tam}" text-anchor="{ancla}"'
                          f' fill="{s._c(T, color)}"{ps}{fam}>{escape(txt)}</text>')

    @staticmethod
    def _c(T, color):
        if color.endswith("+"): return T[color[:-1]][1]
        if color.endswith("-"): return T[color[:-1]][0]
        v = T.get(color, color)
        return v[1] if isinstance(v, tuple) else v

    def texto(s, x, y, txt, tam=14, color="texto", peso=400, ancla="middle", mono=False):
        for k, linea in enumerate(tr(txt).split("\n")):
            s._pon("texto", s._t(x, y + k * tam * 1.38, linea, tam, color, peso, ancla, mono))

    def caja(s, x, y, w, h, titulo="", sub="", papel="modelo", mono=False, tam=16, leyenda=True):
        """Caja con la forma de su papel: hoja, bloque, cilindro, hexágono o cápsula."""
        if leyenda: s._usa(papel)
        titulo, sub = tr(titulo), tr(sub)
        forma = lambda T: figura(T, papel, x, y, w, h)
        L1 = titulo.split("\n") if titulo else []
        L2 = sub.split("\n") if sub else []
        ts = min(tam - 1, 14)
        alto = len(L1) * tam * 1.25 + len(L2) * ts * 1.32 + (3 if L1 and L2 else 0)
        cy = y + h / 2 - alto / 2 + (6 if papel == "memoria" else 0)
        piezas = []
        for l in L1:
            piezas.append(s._t(x + w/2, cy + tam * .97, l, tam, "texto", 600, "middle", mono)); cy += tam * 1.25
        if L1 and L2: cy += 3
        for l in L2:
            piezas.append(s._t(x + w/2, cy + ts * .97, l, ts, "tenue", 400, "middle", mono)); cy += ts * 1.32
        s._pon("caja", lambda T: '<g class="c">' + forma(T) + "".join(p(T) for p in piezas) + "</g>")
        return Caja(x, y, w, h)

    def grupo(s, x, y, w, h, nombre="", color="tenue"):
        s._pon("grupo", lambda T: f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="8" '
                                  f'fill="{T["grupo"]}" stroke="{T["borde"]}"/>')
        if nombre: s.texto(x + 16, y + 24, nombre, 14, color=color, peso=600, ancla="start")
        return Caja(x, y, w, h)

    def marca(s, x, y, w, txt, h=28, tam=14):
        """Marcador amarillo: «mira aquí». Uno por diagrama como mucho."""
        t = s._t(x + w / 2, y + h / 2 + tam * .35, tr(txt), tam, "#16213D", 600, "middle", False)
        s._pon("caja", lambda T: f'<g class="c"><rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="4" '
                                 f'fill="{T["marcador"][0]}"/>{t(T)}</g>')
        return Caja(x, y, w, h)

    def circulo(s, x, y, r, txt="", papel="modelo", tam=13, mono=False, leyenda=True):
        if leyenda: s._usa(papel)
        t = s._t(x, y + tam * .35, tr(txt), tam, "texto", 600, "middle", mono) if txt else lambda T: ""
        s._pon("caja", lambda T: f'<g class="c"><circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{T[papel][0]}" '
                                 f'stroke="{T[papel][1]}" stroke-width="1.5"/>{t(T)}</g>')
        return Caja(x - r, y - r, 2 * r, 2 * r)

    def linea(s, x1, y1, x2, y2, color="borde", grosor=1.5, guion=""):
        g = f' stroke-dasharray="{guion}"' if guion else ""
        s._pon("flecha", lambda T: f'<path class="l" d="M{n(x1)} {n(y1)}L{n(x2)} {n(y2)}" stroke="{s._c(T, color)}" '
                                   f'stroke-width="{grosor}" fill="none"{g}/>')

    def flecha(s, *pts, txt="", en=None, guion=False, color="flecha", ancla="middle", recta=False):
        """Flecha ortogonal por `pts`. Con dos puntos desalineados dobla a mitad de camino en x."""
        pts = list(pts)
        if len(pts) == 2 and not recta:
            (x1, y1), (x2, y2) = pts
            if abs(x1 - x2) > .5 and abs(y1 - y2) > .5:
                m = (x1 + x2) / 2
                pts = [(x1, y1), (m, y1), (m, y2), (x2, y2)]
        # hueco antes de la caja de destino
        (xa, ya), (xb, yb) = pts[-2], pts[-1]
        L = max(((xb-xa)**2 + (yb-ya)**2) ** .5, 1e-6)
        ux, uy = (xb-xa)/L, (yb-ya)/L
        fin = (xb - ux * 3, yb - uy * 3)
        base = (fin[0] - ux * 8, fin[1] - uy * 8)
        ruta = [*pts[:-1], base]
        d = f"M{n(ruta[0][0])} {n(ruta[0][1])}"
        for k in range(1, len(ruta) - 1):
            p, q, r = ruta[k-1], ruta[k], ruta[k+1]
            l1 = max(abs(q[0]-p[0]) + abs(q[1]-p[1]), 1e-6); l2 = max(abs(r[0]-q[0]) + abs(r[1]-q[1]), 1e-6)
            c = min(8, l1/2, l2/2)
            e = (q[0] - (q[0]-p[0])/l1*c, q[1] - (q[1]-p[1])/l1*c)
            f = (q[0] + (r[0]-q[0])/l2*c, q[1] + (r[1]-q[1])/l2*c)
            d += f"L{n(e[0])} {n(e[1])}Q{n(q[0])} {n(q[1])} {n(f[0])} {n(f[1])}"
        d += f"L{n(base[0])} {n(base[1])}"
        px, py = -uy * 4.5, ux * 4.5
        punta = (f"M{n(fin[0])} {n(fin[1])}L{n(base[0]+px)} {n(base[1]+py)}"
                 f"L{n(base[0]-px)} {n(base[1]-py)}Z")
        g = ' stroke-dasharray="5 4"' if guion else ""
        s._pon("flecha", lambda T: f'<path class="f" d="{d}" stroke="{s._c(T, color)}" stroke-width="1.6" fill="none"{g}/>'
                                   f'<path d="{punta}" fill="{s._c(T, color)}"/>')
        if txt:
            txt = tr(txt)
            if en is None:
                k = max(range(len(pts)-1), key=lambda k: abs(pts[k+1][0]-pts[k][0]) + abs(pts[k+1][1]-pts[k][1]))
                (x1, y1), (x2, y2) = pts[k], pts[k+1]
                if abs(y1-y2) < .5:
                    en = ((x1+x2)/2 - (4 if k == len(pts)-2 else 0) * (1 if x2 > x1 else -1), y1 - 8 - 17 * txt.count("\n"))
                else:
                    en, ancla = ((x1 + 9), (y1+y2)/2 + 4), "start"
            s.texto(*en, txt, 13.5, color="tenue", ancla=ancla)

    def celdas(s, x, y, valores, lado=24, papel="modelo", alto=None, textos=None, hueco=3, tam=12, mono=True):
        """Matriz de celdas; cada valor 0..1 es la intensidad y None es una celda tachada."""
        alto = alto or lado
        fs, cs = len(valores), len(valores[0])
        def pinta(T):
            r, t = T[papel]; o = ['<g class="m">']
            for i, fila in enumerate(valores):
                for j, v in enumerate(fila):
                    X, Y = x + j * (lado + hueco), y + i * (alto + hueco)
                    if v is None:
                        o.append(f'<rect x="{n(X)}" y="{n(Y)}" width="{n(lado)}" height="{n(alto)}" rx="3" fill="none" '
                                 f'stroke="{T["borde"]}" stroke-dasharray="2 3"/>')
                    else:
                        o.append(f'<rect x="{n(X)}" y="{n(Y)}" width="{n(lado)}" height="{n(alto)}" rx="3" fill="{r}"/>'
                                 f'<rect x="{n(X)}" y="{n(Y)}" width="{n(lado)}" height="{n(alto)}" rx="3" fill="{t}" '
                                 f'fill-opacity="{n(v*.6)}" stroke="{t}" stroke-opacity=".55"/>')
            return "".join(o) + "</g>"
        s._pon("caja", pinta)
        if textos:
            for i, fila in enumerate(textos):
                for j, v in enumerate(fila):
                    if v != "":
                        s.texto(x + j*(lado+hueco) + lado/2, y + i*(alto+hueco) + alto/2 + tam*.36, v, tam, mono=mono)
        return Caja(x, y, cs*(lado+hueco) - hueco, fs*(alto+hueco) - hueco)

    def barras(s, x, y, valores, alto=80, ancho=22, hueco=8, papel="modelo", etiquetas=None, apagadas=(), maximo=None):
        """Barras con la base en `y`. Las `apagadas` se dibujan solo con contorno."""
        m = maximo or max(valores)
        def pinta(T):
            t = T[papel][1]; o = ['<g class="m">']
            for k, v in enumerate(valores):
                h = max(alto * v / m, 1.5); X = x + k * (ancho + hueco)
                est = (f'fill="none" stroke="{T["tenue"]}" stroke-dasharray="3 3"' if k in apagadas
                       else f'fill="{t}"')
                o.append(f'<rect x="{n(X)}" y="{n(y-h)}" width="{ancho}" height="{n(h)}" rx="2" {est}/>')
            return "".join(o) + "</g>"
        s._pon("caja", pinta)
        w = len(valores) * (ancho + hueco) - hueco
        s.linea(x - 4, y, x + w + 4, y, "borde")
        for k, e in enumerate(etiquetas or []):
            s.texto(x + k * (ancho + hueco) + ancho / 2, y + 18, e, 13.5, color="tenue")
        return Caja(x, y - alto, w, alto)

    def curva(s, puntos, papel="modelo", grosor=2.5, guion=""):
        """Curva suave (Catmull-Rom) por los puntos dados."""
        p = [puntos[0], *puntos, puntos[-1]]
        d = f"M{n(p[1][0])} {n(p[1][1])}"
        for k in range(1, len(p) - 2):
            a, b, c, e = p[k-1], p[k], p[k+1], p[k+2]
            d += (f"C{n(b[0]+(c[0]-a[0])/6)} {n(b[1]+(c[1]-a[1])/6)} {n(c[0]-(e[0]-b[0])/6)} "
                  f"{n(c[1]-(e[1]-b[1])/6)} {n(c[0])} {n(c[1])}")
        g = f' stroke-dasharray="{guion}"' if guion else ""
        s._pon("caja", lambda T: f'<path d="{d}" fill="none" stroke="{s._c(T, papel)}" stroke-width="{grosor}" '
                                 f'stroke-linecap="round"{g}/>')

    # ---- salida ----
    def svg(s, tema, ident):
        T = TEMAS[tema]
        o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s.W} {s.H}" width="{s.W}" height="{s.H}" role="img" '
             f'aria-labelledby="{ident}-t {ident}-d" font-family="{SANS}">',
             f'<style>@font-face{{font-family:Gabarito;font-weight:400 700;src:url(data:font/woff2;base64,{FUENTE})}}</style>',
             f'<title id="{ident}-t">{escape(s.titulo)}</title><desc id="{ident}-d">{escape(s.desc)}</desc>',
             f'<rect x=".5" y=".5" width="{s.W-1}" height="{s.H-1}" rx="10" fill="{T["fondo"]}" stroke="{T["borde"]}"/>']
        for capa in ("grupo", "flecha", "caja", "texto"):
            o += [f(T) for f in s.capas[capa]]
        # leyenda: solo los papeles que aparecen
        x, y = 28, s.H - 22
        for p in [p for p in NOMBRES if p in s.papeles]:
            o.append(figura(T, p, x, y - 11, 17, 13, 1.3)
                     + f'<text x="{x+24}" y="{y}" font-size="13.5" fill="{T["tenue"]}">{tr(NOMBRES[p])}</text>')
            x += 24 + (ANCHOS_EN if TRADUCE else ANCHOS)[p] + 18
        if s.discontinua:
            o.append(f'<path d="M{x} {y-4}h26" stroke="{T["flecha"]}" stroke-width="1.6" stroke-dasharray="5 4"/>'
                     f'<text x="{x+33}" y="{y}" font-size="13.5" fill="{T["tenue"]}">{escape(tr(s.discontinua))}</text>')
        return "\n".join(o) + "\n</svg>\n"
