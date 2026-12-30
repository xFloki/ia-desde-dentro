"""La web en otros idiomas. El español es el original y no hay que cambiar nada en él.

Los textos largos se traducen al lado: `README.md` tiene su `README.en.md`. Los demás, con
diccionarios «texto en español: texto en inglés» en `herramientas/web/en/`:

    web.json          lo que escribe construir_web.py, la portada, el temario y los .json de web/
    js/comun.json     textos que se repiten en varios archivos de JavaScript
    js/labs/rag.json  textos de docs/labs/rag.js, y así con cada archivo. Una clave que empieza por
                      «código:» cambia un trozo de código, no un texto: un artículo, una expresión regular
    datos/clip.json   textos de docs/datos/clip.json; la copia traducida va a docs/en/datos/

construir_web.py genera la web en español y después la inglesa en docs/en/, con los mismos nombres
de archivo. Lo que no esté traducido sale en español. Para saber qué falta:

    python herramientas/construir_web.py --faltan
"""

from __future__ import annotations

import html
import json
import posixpath
import re
from functools import lru_cache
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
DOCS = RAIZ / "docs"
DICCIONARIOS = RAIZ / "herramientas" / "web" / "en"
WEB = "https://xfloki.github.io/ia-desde-dentro/"
CARPETAS_JS = ("js", "labs", "animaciones")  # se copian traducidas; el resto de docs/ se comparte

actual = "es"


def usar(idioma: str) -> None:
    global actual
    actual = idioma


def fuente(ruta: Path) -> Path:
    """El README en el idioma actual o, si no está traducido, el original."""
    otra = ruta.with_name(f"{ruta.stem}.{actual}.md")
    return otra if actual != "es" and otra.exists() else ruta


def traducir_codigo(codigo: str) -> str:
    """Los comentarios y los nombres de las comprobaciones del modo historia (herramientas/web/en/historia.json)."""
    if actual != "es":
        for original, traducido in leer("historia.json").items():
            codigo = codigo.replace(original, traducido)
    return codigo


# ---------------------------------------------------------------- diccionarios

def llano(texto: str) -> str:
    return " ".join(html.unescape(texto).split())


@lru_cache(None)
def leer(nombre: str) -> dict[str, str]:
    ruta = DICCIONARIOS / nombre
    return json.loads(ruta.read_text(encoding="utf-8")) if ruta.exists() else {}


@lru_cache(None)
def frases() -> tuple[dict[str, str], list[tuple[re.Pattern, str]]]:
    """Las frases exactas y las que llevan huecos, como «Módulo {n} de {total}»."""
    exactas, con_huecos = {}, []
    for es, en in leer("web.json").items():
        if re.search(r"\{\w+\}", es):
            trozos = re.split(r"\{(\w+)\}", llano(es))
            patron = "".join(f"(?P<{t}>.+?)" if i % 2 else re.escape(t) for i, t in enumerate(trozos))
            con_huecos.append((re.compile(patron, re.S), en))
        else:
            exactas[llano(es)] = en
    return exactas, con_huecos


def buscar(texto: str) -> str | None:
    exactas, con_huecos = frases()
    clave = llano(texto)
    if clave in exactas:
        return exactas[clave]
    for patron, en in con_huecos:
        if m := patron.fullmatch(clave):
            return re.sub(r"\{(\w+)\}", lambda h: traducir(html.escape(m[h[1]], quote=False)), en)
    return None


def traducir(texto: str) -> str:
    if actual == "es" or not texto.strip():
        return texto
    return buscar(texto) or texto


def traducir_todo(dato):
    """Lo mismo para un JSON entero: cambia los valores y deja las claves."""
    if isinstance(dato, str):
        return traducir(dato)
    if isinstance(dato, list):
        return [traducir_todo(x) for x in dato]
    if isinstance(dato, dict):
        return {k: traducir_todo(v) for k, v in dato.items()}
    return dato


# ---------------------------------------------------------------- HTML

NO_TOCAR = re.compile(r"(<(script|pre|svg|math|code|style)\b.*?</\2>)", re.S)
BLOQUES = re.compile(r"(<(p|h[1-6]|li|dt|dd|legend|summary|label|figcaption|button)\b[^>]*>)(.*?)(</\2>)", re.S)
ATRIBUTOS = re.compile(r'(\s(?:aria-label|alt|title|placeholder|content|data-nombre|data-frase|data-tema)=")([^"]+)(")')


def traducir_html(texto: str) -> str:
    def bloque(m):
        nuevo = buscar(m[3]) if "<" in m[3] else None  # con enlaces dentro, la frase se traduce entera
        return m[1] + nuevo + m[4] if nuevo else m[0]

    def suelto(m):
        nuevo = buscar(m[2]) if m[2].strip() else None
        if nuevo is None:
            return m[0]
        antes, despues = re.match(r"\s*", m[2])[0], re.search(r"\s*$", m[2])[0]
        return m[1] + antes + nuevo + despues + m[3]

    def atributo(m):
        nuevo = buscar(m[2])
        return m[0] if nuevo is None else m[1] + html.escape(html.unescape(nuevo)) + m[3]

    texto = BLOQUES.sub(bloque, texto)
    trozos = NO_TOCAR.split(texto)  # texto, bloque protegido, su etiqueta, texto...
    for i in range(0, len(trozos), 3):
        t = re.sub(r"(^|>)([^<>]+)(<|$)", suelto, trozos[i])
        trozos[i] = re.sub(r"<[a-z][^>]*>", lambda m: ATRIBUTOS.sub(atributo, m[0]), t)
    return "".join(t for i, t in enumerate(trozos) if i % 3 != 2)


def compartir(pagina: str, texto: str, generados: set[str]) -> str:
    """En docs/en/ solo está lo que cambia. Lo demás (estilos, datos) se toma de docs/."""
    carpeta = posixpath.dirname(pagina)
    base = "../" * pagina.count("/")

    def url(m):
        destino = m[2].split("#")[0]
        if not destino or re.match(r"[a-z]+:", destino):
            return m[0]
        ruta = posixpath.normpath(posixpath.join(carpeta, destino))
        propio = ruta in generados or ruta.startswith(("diagramas/", "clips/"))  # lo que tiene versión inglesa
        return m[0] if propio else f"{m[1]}{base}../{ruta}{m[2][len(destino):]}{m[3]}"
    return re.sub(r'(\s(?:href|src)=")([^"]+)(")', url, texto)


OTRO = {"es": ("en", "EN", "Read this page in English"), "en": ("es", "ES", "Leer esta página en español")}


def terminar(pagina: str, texto: str, generados: set[str]) -> str:
    """Pone el selector y las etiquetas de idioma. En inglés, además, traduce y ajusta los enlaces."""
    if not pagina.endswith(".html"):
        return texto
    ingles = actual == "en"
    if ingles:
        texto = traducir_html(texto).replace('<html lang="es">', '<html lang="en">', 1)
        texto = compartir(pagina, texto, generados)
        original = pagina.split("/")
        if len(original) == 2:
            nombre = original[1].removesuffix(".html")
            md = RAIZ / original[0] / (f"{nombre}.md" if original[0] == "guias" else f"{nombre}/README.md")
            if md.exists() and fuente(md) == md:
                texto = re.sub(r'<article class="cuerpo">',
                               '<article class="cuerpo"><p class="ficha">This page has not been translated yet, '
                               'so it is shown in Spanish.</p><div lang="es">', texto, count=1)
                texto = texto.replace("</article>", "</div></article>", 1)
    codigo, letras, frase = OTRO[actual]
    subir = "../" * (pagina.count("/") + ingles)
    enlace = (f'<a class="idioma" href="{subir}{"" if ingles else "en/"}{pagina}" lang="{codigo}" hreflang="{codigo}">'
              f'<span aria-hidden="true">{letras}</span><span class="oculto">{frase}</span></a>\n  ')
    texto = texto.replace('<button class="tema"', enlace + '<button class="tema"', 1)
    gemelas = "".join(f'<link rel="alternate" hreflang="{i}" href="{WEB}{c}{pagina}">'
                      for i, c in (("es", ""), ("en", "en/"), ("x-default", "")))
    return texto.replace("</head>", gemelas + "\n</head>", 1)


# ---------------------------------------------------------------- JavaScript

def cadenas(js: str):
    """Recorre un archivo y da (inicio, fin, comilla) de cada cadena, sin contar comentarios ni
    expresiones regulares. Las plantillas salen enteras y después lo que llevan dentro de ${}."""
    salida = []

    def codigo(i: int, hasta_llave: bool) -> int:
        nivel, previo = 0, ""
        while i < len(js):
            c = js[i]
            if js.startswith("//", i):
                i = js.find("\n", i) if "\n" in js[i:] else len(js)
                continue
            if js.startswith("/*", i):
                i = js.index("*/", i) + 2
                continue
            if c in "\"'":
                j = i + 1
                while js[j] != c:
                    j += 2 if js[j] == "\\" else 1
                salida.append((i, j + 1, c))
                i, previo = j + 1, c
                continue
            if c == "`":
                hueco = len(salida)
                salida.append(None)
                j = i + 1
                while js[j] != "`":
                    if js[j] == "\\":
                        j += 2
                    elif js.startswith("${", j):
                        j = codigo(j + 2, True)
                    else:
                        j += 1
                salida[hueco] = (i, j + 1, "`")
                i, previo = j + 1, "`"
                continue
            if c == "/" and (previo in "(,=:[!&|?{};+-*%<>~^" or re.search(r"\b(return|typeof|case)\s*$", js[max(0, i - 12):i])):
                j, clase = i + 1, False
                while js[j] != "/" or clase:
                    clase = js[j] == "[" or (clase and js[j] != "]")
                    j += 2 if js[j] == "\\" else 1
                i, previo = j + 1, "/r"
                continue
            if hasta_llave and c in "{}":
                if c == "}" and nivel == 0:
                    return i + 1
                nivel += 1 if c == "{" else -1
            if not c.isspace():
                previo = c
            i += 1
        return i

    codigo(0, False)
    return salida


def traducir_js(nombre: str, js: str, perdidos: list[str] | None = None) -> str:
    textos = {**leer("js/comun.json"), **leer(f"js/{nombre.removesuffix('.js')}.json")}
    salida, fin = [], 0
    for a, b, comilla in cadenas(js):
        if a < fin:
            continue  # va dentro de una plantilla ya traducida
        nuevo = textos.get(js[a + 1:b - 1])
        if nuevo is None:
            continue
        nuevo = re.sub(rf"(?<!\\){comilla}", "\\" + comilla, nuevo) if comilla != "`" else nuevo
        salida += [js[fin:a], comilla, nuevo, comilla]
        fin = b
    js = "".join(salida) + js[fin:]
    for es, en in textos.items():
        if es.startswith("código:"):
            if perdidos is not None and es.removeprefix("código:") not in js:
                perdidos.append(es.removeprefix("código:"))
            js = js.replace(es.removeprefix("código:"), en)
    js = PORCIENTO.sub("%", js)
    subir = "../" * nombre.count("/")
    js = js.replace(f'"{subir}datos/', f'"{subir}../datos/').replace(f"`{subir}datos/", f"`{subir}../datos/")
    for ruta in (DICCIONARIOS / "datos").glob("*.json"):
        js = js.replace(f"{subir}../datos/{ruta.name}", f"{subir}datos/{ruta.name}")
    return js


PORCIENTO = re.compile(r"(?<=\}) %(?=[^\n]*`)|(?<=\")(?: |\\u00a0)%(?=\")")  # «69 %» en español, «69%» en inglés


def datos() -> dict[str, str]:
    """Los .json de docs/datos/ que llevan textos a la vista, traducidos."""
    def cambia(x, textos):
        if isinstance(x, str):
            return textos.get(x, x)
        if isinstance(x, list):
            entera = textos.get(json.dumps(x, ensure_ascii=False)) if len(x) < 5 else None  # ["una", "manzana"]
            return json.loads(entera) if entera else [cambia(y, textos) for y in x]
        if isinstance(x, dict):
            return {textos.get(k, k): cambia(v, textos) for k, v in x.items()}
        return x
    salida = {}
    for ruta in sorted((DICCIONARIOS / "datos").glob("*.json")):
        original = json.loads((DOCS / "datos" / ruta.name).read_text(encoding="utf-8"))
        salida[f"datos/{ruta.name}"] = json.dumps(cambia(original, leer(f"datos/{ruta.name}")), ensure_ascii=False, separators=(",", ":")) + "\n"
    return salida


def guiones() -> dict[str, str]:
    """Todo el JavaScript de docs/ que hay que copiar a docs/en/, ya traducido."""
    return {n: traducir_js(n, (DOCS / n).read_text(encoding="utf-8")) for n in nombres_js()}


def nombres_js() -> list[str]:
    return sorted(p.relative_to(DOCS).as_posix() for c in CARPETAS_JS for p in (DOCS / c).rglob("*.js")
                  if "pruebas" not in p.parts and p.name != "temario.js")


# ---------------------------------------------------------------- qué falta

ESPANOL = re.compile(r"[áéíóúñ¿¡«]|\b(el|la|los|las|un|una|de|del|que|con|para|por|se|en|es|más|cada|sin|y|su)\b", re.I)


def faltan(paginas_en: dict[str, str]) -> list[str]:
    lista = []
    for md in [RAIZ / "README.md", *(RAIZ / "guias").glob("*.md"), *RAIZ.glob("*/*/README.md")]:
        if ".en." not in md.name and not {"herramientas", "docs"} & set(md.relative_to(RAIZ).parts) and not md.with_name(md.stem + ".en.md").exists():
            lista.append(f"{md.relative_to(RAIZ).as_posix()}: sin traducir")
    vistos = set()
    for pagina, texto in paginas_en.items():
        if not pagina.endswith(".html") or 'class="cuerpo"><p class="ficha">This page' in texto:
            continue
        for i, trozo in enumerate(NO_TOCAR.split(texto)):
            for t in re.findall(r">([^<>]+)<", trozo) + [a[1] for a in ATRIBUTOS.findall(trozo)] if i % 3 == 0 else ():
                t = llano(t)
                if len(ESPANOL.findall(t)) >= 1 + (len(t) > 40) and t not in vistos and "español" not in t:
                    vistos.add(t)
                    lista.append(f"{pagina}: {t[:160]}")
    for nombre in nombres_js():
        js = (DOCS / nombre).read_text(encoding="utf-8")
        textos = {**leer("js/comun.json"), **leer(f"js/{nombre.removesuffix('.js')}.json")}
        perdidos: list[str] = []
        traducir_js(nombre, js, perdidos)
        lista += [f"{nombre}: ya no está este código: {c[:140]}" for c in perdidos]
        hechas = [(a, b) for a, b, _ in cadenas(js) if js[a + 1:b - 1] in textos]
        for a, b, _ in cadenas(js):
            t = js[a + 1:b - 1]
            if t not in textos and ESPANOL.search(re.sub(r"\$\{.*?\}", "", t)) and not any(x < a and b < y for x, y in hechas):
                lista.append(f"{nombre}: {t[:160]}")
    return lista
