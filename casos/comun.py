"""Lo que comparten las escenas de los casos: hablar con la página y describir lo que se ve.

`sintoma(opcion)` y cada `pista_<id>(opcion)` devuelven `ver(frase, vista, vista...)`. Las vistas las dibujan
docs/js/casos-vistas.js y docs/js/guiado-vistas.js.
"""

import base64
import json

COMA, POR_CIENTO = ",", " %"


def num(x, decimales=1) -> str:
    return f"{x:.{decimales}f}".replace(".", COMA)


def pct(x, decimales=0) -> str:
    return num(100 * x, decimales) + POR_CIENTO


def largo(x) -> str:
    """Un número entero con todas sus cifras, de tres en tres."""
    return f"{x:,.0f}".replace(",", " ").replace("-", "−")


def ver(frase, *vistas) -> dict:
    return dict(frase=frase, vistas=list(vistas))


def tabla(columnas, filas, titulo="", marcadas=()) -> dict:
    return dict(tipo="tabla", titulo=titulo, columnas=list(columnas), filas=[[str(x) for x in f] for f in filas],
                marcadas=[int(i) for i in marcadas])


def charla(*mensajes, titulo="") -> dict:
    """Mensajes (quién, texto, clase). Clase: "yo", "ia", "mal" o "nota"."""
    return dict(tipo="charla", titulo=titulo, mensajes=[list(m) for m in mensajes])


def curvas(titulo, x, *series, equis=None, tope=None, base=0) -> dict:
    """Varias líneas. Cada serie es (nombre, valores)."""
    return dict(tipo="curvas", titulo=titulo, x=x, equis=None if equis is None else [float(e) for e in equis], tope=tope, base=base,
                series=[dict(nombre=n, valores=[None if v is None or not np.isfinite(v) else round(float(v), 4) for v in vs]) for n, vs in series])


def puntos(titulo, x, y, *grupos, linea=None) -> dict:
    """Una nube. Cada grupo es (nombre, [(x, y), ...]); `linea`, otra lista de puntos."""
    lista = lambda ps: [[round(float(a), 3), round(float(b), 3)] for a, b in ps]  # noqa: E731
    return dict(tipo="puntos", titulo=titulo, x=x, y=y, grupos=[dict(nombre=n, puntos=lista(ps)) for n, ps in grupos],
                linea=None if linea is None else lista(linea))


def texto(titulo, *trozos) -> dict:
    """Trozos de texto (rótulo, texto). Lo que va entre [[ y ]] sale marcado."""
    return dict(tipo="texto", titulo=titulo, trozos=[list(t) for t in trozos])


def barras(titulo, filas, elegida=None) -> dict:
    """Filas (nombre, valor, texto)."""
    return dict(tipo="barras", titulo=titulo, filas=[[n, float(v), t] for n, v, t in filas], elegida=elegida)


def rejilla(titulo, dibujos, pie="") -> dict:
    """Imágenes pequeñas en gris. Cada dibujo es (nombre, matriz de 0 a 1)."""
    return dict(tipo="rejilla", titulo=titulo, pie=pie, dibujos=[dict(nombre=n, ancho=int(np.shape(m)[1]), alto=int(np.shape(m)[0]), pixeles=base64.b64encode(
        (np.clip(m, 0, 1) * 255).round().astype(np.uint8).tobytes()).decode()) for n, m in dibujos])


def mapa_de_pesos(titulo, pesos) -> dict:
    p = np.asarray(pesos, float)
    return dict(tipo="mapas", titulo=titulo, lado=int(p.shape[0]), lista=[["", (p / np.abs(p).max()).round(3).ravel().tolist()]])


def sintoma_json(opcion: str) -> str:
    return json.dumps(sintoma(json.loads(opcion)), ensure_ascii=False)
