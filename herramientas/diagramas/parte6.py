"""Las guías y las cosas que conoce «Dibuja y lo adivina»."""
import json
from pathlib import Path

from lienzo import Lienzo, n

D = {}
DIBUJO = Path(__file__).resolve().parents[2] / "proyectos" / "adivina-mi-dibujo"


def diagrama(ident, modulo):
    def r(f):
        D[ident] = (modulo, f)
        return f
    return r


@diagrama("guia-tipos-de-ia", "guia-empieza-aqui")
def tipos():
    L = Lienzo("Unas dentro de otras", "Todo lo de dentro es también lo de fuera. Al revés, no.", 440,
               "Cuatro recuadros, uno dentro de otro. Inteligencia artificial: también reglas escritas a mano, como un ajedrez "
               "clásico. Dentro, aprendizaje automático: aprende de ejemplos, como un filtro de correo basura. Dentro, redes "
               "neuronales: capas de cuentas sencillas, como la que adivina dibujos. Dentro, modelos de lenguaje: continúan un "
               "texto, como los que hay en ChatGPT.")
    capas = (("Inteligencia artificial", "También reglas escritas a mano: un ajedrez clásico", "datos"),
             ("Aprendizaje automático", "Aprende de ejemplos: un filtro de correo basura", "memoria"),
             ("Redes neuronales", "Capas de cuentas sencillas: la que adivina dibujos", "modelo"),
             ("Modelos de lenguaje", "Continúan un texto: el que hay dentro de ChatGPT", "salida"))
    for k, (nombre, ejemplo, papel) in enumerate(capas):
        x, y, w, h = 28 + k * 22, 84 + k * 78, 584 - k * 44, 328 - k * 86
        L._pon("grupo", lambda T, x=x, y=y, w=w, h=h, papel=papel: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" '
                                                                 f'fill="{T[papel][0]}" stroke="{T[papel][1]}" stroke-width="1.5"/>')
        L.texto(x + 18, y + 28, nombre, 17, peso=600, ancla="start")
        L.texto(x + 18, y + 50, ejemplo, 14, ancla="start")
    return L


@diagrama("guia-entrenar-y-usar", "guia-empieza-aqui")
def entrenar():
    L = Lienzo("Entrenar y usar", "Se entrena una vez. Se usa todas las veces que quieras.", 466,
               "Entrenar, una vez: muchos ejemplos pasan por la red, se mide cuánto falla, se corrigen sus números y se repite. El "
               "resultado es un archivo de números. Usar, cada vez: tu dibujo entra en la red, que usa ese archivo sin cambiarlo, "
               "y sale una respuesta.")
    L.grupo(28, 84, 584, 164, "Entrenar: una vez")
    a = L.caja(48, 130, 136, 62, "Ejemplos", "con su nombre", "datos")
    b = L.caja(238, 130, 156, 62, "Red", "responde")
    c = L.caja(448, 130, 144, 62, "¿Ha fallado?", "se mide cuánto", "control")
    L.flecha(a.d(), b.i())
    L.flecha(b.d(), c.i())
    L.flecha(c.b(), (520, 222), (316, 222), b.b(), guion=True, txt="se corrigen un poco sus números", en=(420, 240))
    L.grupo(28, 268, 584, 146, "Usar: cada vez")
    d = L.caja(48, 318, 136, 62, "Tu dibujo", "", "datos")
    e = L.caja(238, 318, 156, 62, "La misma red", "números fijos")
    f = L.caja(448, 318, 144, 62, "Gato, 87 %", "", "salida")
    L.flecha(d.d(), e.i())
    L.flecha(e.d(), f.i())
    return L


@diagrama("adivina-cincuenta-cosas", "adivina-mi-dibujo")
def cincuenta():
    cosas = json.loads((DIBUJO / "cosas.json").read_text(encoding="utf-8"))
    muestras = json.loads((DIBUJO / "muestras.json").read_text(encoding="utf-8"))
    L = Lienzo("Las cincuenta cosas que conoce", "Un dibujo de verdad de cada una, hecho por alguien que jugaba.", 760,
               "Cincuenta dibujos sencillos hechos a mano, cada uno con su nombre debajo: avión, manzana, plátano, bicicleta, "
               "pájaro, libro, mariposa, cactus, vela, coche, castillo, gato y así hasta cincuenta.")
    orden = sorted(cosas, key=lambda c: cosas[c][1].translate(str.maketrans("áéíóú", "aeiou")))
    for k, cosa in enumerate(orden):
        f, c = divmod(k, 8)
        x, y = 28 + c * 73 + (219 if f == 6 else 0), 84 + f * 94
        d = "".join("M" + "L".join(f"{n(x + 10 + a * .53)} {n(y + b * .53)}" for a, b in t) for t in muestras[cosa])
        L._pon("caja", lambda T, d=d: f'<path d="{d}" fill="none" stroke="{T["texto"]}" stroke-width="1.8" '
                                     f'stroke-linecap="round" stroke-linejoin="round"/>')
        L.texto(x + 36.5, y + 70, cosas[cosa][1].replace("muñeco ", "muñeco\n"), 13)
    return L
