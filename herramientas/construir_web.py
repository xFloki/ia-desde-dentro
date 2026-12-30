"""Genera la web de docs/ a partir de los README de los módulos.

    pip install -e ".[web]"
    python herramientas/construir_web.py
    python -m http.server -d docs

Los README mandan: lo que se lee en GitHub y en la web sale del mismo texto. Aquí solo se
traducen las marcas (preguntas, diagramas, animaciones y laboratorios) a piezas interactivas.
"""

from __future__ import annotations

import html
import json
import posixpath
import re
import sys
import textwrap
import unicodedata
from pathlib import Path

import idiomas
import markdown
import practicas
import sala_de_casos
import taller_guiado
from latex2mathml.converter import convert as a_mathml

RAIZ = Path(__file__).resolve().parents[1]
DOCS = RAIZ / "docs"
PLANTILLAS = RAIZ / "herramientas" / "web"
GITHUB = "https://github.com/xFloki/ia-desde-dentro"
WEB = "https://xfloki.github.io/ia-desde-dentro/"
TEMARIO = json.loads((PLANTILLAS / "temario.json").read_text(encoding="utf-8"))


def temario() -> dict:
    """Bloques y rutas, en el idioma actual."""
    return idiomas.traducir_todo(TEMARIO)


def sin_tildes(texto: str) -> str:
    plano = unicodedata.normalize("NFD", texto).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", plano.lower()).strip("-")


def sin_etiquetas(texto: str) -> str:
    return re.sub(r"<[^>]+>", "", texto)


# ---------------------------------------------------------------- código con color

MARCA = '<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 4h26v7H3zM3 13h17v7H3zM3 22h9v7H3z"/></svg>'

CLAVES = ("and as assert async await break class continue def del elif else except finally for from "
          "if import in is lambda not or pass raise return try while with yield None True False").split()
PIEZAS = re.compile(
    r"(?P<c>#[^\n]*)|(?P<s>[rfb]?\"\"\".*?\"\"\"|[rfb]?\"[^\"\n]*\"|[rfb]?'[^'\n]*')"
    r"|(?P<n>\b\d[\d_.]*(?:e-?\d+)?\b)|(?P<k>\b(?:" + "|".join(CLAVES) + r")\b)", re.S)


def colorear(codigo: str) -> str:
    salida, fin = [], 0
    for m in PIEZAS.finditer(codigo):
        salida.append(html.escape(codigo[fin:m.start()], quote=False))
        texto = html.escape(m[0], quote=False)
        salida.append(texto if m["s"] else f'<span class="cod-{m.lastgroup}">{texto}</span>')
        fin = m.end()
    return "".join(salida) + html.escape(codigo[fin:], quote=False)


# ---------------------------------------------------------------- de README a HTML

class Pagina:
    """Convierte un Markdown del repositorio. `carpeta` es donde está; `base`, cómo se vuelve a docs/."""

    def __init__(self, carpeta: str, base: str = "../"):
        self.carpeta, self.base = carpeta, base
        self.guardado: list[str] = []
        self.labs: list[str] = []
        self.animaciones = 0
        self.preguntas = 0

    # Los trozos especiales se sustituyen por una palabra clave y se devuelven al final.
    def guardar(self, trozo: str) -> str:
        self.guardado.append(trozo)
        return f"QZBLOQUE{len(self.guardado) - 1}ZQ"

    def enlace(self, url: str) -> str:
        if url.startswith(WEB):
            return self.base + url[len(WEB):].removeprefix(f"{idiomas.actual}/")
        if re.match(r"[a-z]+:|#", url):
            return url
        ruta, _, ancla = url.partition("#")
        destino = posixpath.normpath(posixpath.join(self.carpeta, ruta))
        if not (RAIZ / destino).exists():
            raise SystemExit(f"Enlace roto en {self.carpeta}: {url}")
        almohadilla = "#" + sin_tildes(ancla) if ancla else ""
        if m := re.fullmatch(r"modulos/([^/]+)(/README(?:\.en)?\.md)?", destino):
            return f"{self.base}modulos/{m[1]}.html{almohadilla}"
        if m := re.fullmatch(r"guias/([^/.]+)(?:\.en)?\.md", destino):
            return f"{self.base}guias/{m[1]}.html{almohadilla}"
        if m := re.fullmatch(r"proyectos/([^/]+)(/README(?:\.en)?\.md)?", destino):
            return f"{self.base}proyectos/{m[1]}.html{almohadilla}"
        if m := re.fullmatch(r"historia/([^/]+)(/README(\.en)?\.md)?", destino):
            return f"{self.base}historia/{'index' if m[1].startswith('README') else m[1]}.html{almohadilla}"
        if m := re.fullmatch(r"guiados/([^/]+)(/README(\.en)?\.md)?", destino):
            return f"{self.base}guiados/{'index' if m[1].startswith('README') else m[1]}.html{almohadilla}"
        if m := re.fullmatch(r"casos/([^/]+)(/README(\.en)?\.md)?", destino):
            return f"{self.base}casos/{'index' if m[1].startswith('README') else m[1]}.html{almohadilla}"
        if destino.startswith("docs/") and not destino.endswith(".md"):
            return self.base + destino[5:]
        tipo = "tree" if (RAIZ / destino).is_dir() else "blob"
        return f"{GITHUB}/{tipo}/main/{destino}" + ("#" + ancla if ancla else "")

    def bloque_codigo(self, m: re.Match) -> str:
        sangria, lenguaje, codigo = m[1], m[2], textwrap.dedent(m[3])
        if lenguaje == "bash":
            trozo = f'<pre class="terminal" tabindex="0"><code>{html.escape(codigo.rstrip(), quote=False)}</code></pre>'
        elif lenguaje == "python":
            trozo = f'<pre tabindex="0"><code>{colorear(codigo.rstrip())}</code></pre>'
        else:
            trozo = f'<pre tabindex="0"><code>{html.escape(codigo.rstrip(), quote=False)}</code></pre>'
        return f"\n{sangria}{self.guardar(trozo)}\n"

    def formula(self, m: re.Match) -> str:
        return "\n\n" + self.guardar(
            '<div class="formula" tabindex="0" role="group" aria-label="Fórmula">'
            f"{a_mathml(m[1].strip(), display='block')}</div>") + "\n\n"

    def diagrama(self, m: re.Match) -> str:
        nombre = re.search(r"diagramas/([\w-]+)-claro\.svg", m[0])[1]
        alt = re.search(r'alt="([^"]*)"', m[0])[1]
        ruta = f"{self.base}diagramas/{nombre}"
        ancho, alto = medidas(DOCS / ("en" if idiomas.actual == "en" else "") / "diagramas" / f"{nombre}-claro.svg")
        def imagen(tema):
            return (f'<img class="solo-{tema}" src="{ruta}-{tema}.svg" alt="{alt}" width="{ancho}" '
                    f'height="{alto}" loading="lazy">')
        return "\n\n" + self.guardar(
            f'<figure class="diagrama"><div class="diagrama-vista" tabindex="0" role="group" aria-label="Diagrama">'
            f"{imagen('claro')}{imagen('oscuro')}</div></figure>") + "\n\n"

    def animacion(self, m: re.Match) -> str:
        self.animaciones += 1
        imagen = re.search(r'alt="([^"]*)" src="[^"]*?(animaciones/gif/[^"]+)"', m[2])
        ident = ' id="animacion"' if self.animaciones == 1 else ""
        return "\n\n" + self.guardar(
            f'<ia-animacion nombre="{m[1]}"{ident}></ia-animacion>'
            f'<noscript><img src="{self.base}{imagen[2]}" alt="{imagen[1]}"></noscript>') + "\n\n"

    def laboratorio(self, m: re.Match) -> str:
        self.labs.append(m[1])
        frase = re.search(r"\*\*(?:Laboratorio|Lab)\.\*\* \[([^\]]+)\]", m[2])[1]
        return (f"\n\n### Laboratorio\n\n{frase}.\n\n" + self.guardar(
            f'<figure class="lamina" data-lab="{m[1]}"><p>Este laboratorio necesita JavaScript.</p></figure>')
            + "\n\n")

    def pregunta(self, m: re.Match) -> str:
        self.preguntas += 1
        nombre, cuerpo = f"p{self.preguntas}", m[2]
        enunciado = re.search(r"\*\*(.+?)\*\*\s*\n", cuerpo)[1]
        opciones = re.findall(r"^- \*\*([A-E])\.\*\* (.+)$", cuerpo, re.M)
        letra, respuesta = re.search(
            r"<summary>[^<]*</summary>\s*\*\*([A-E])\.\*\*\s*(.+?)\s*</details>", cuerpo, re.S).groups()
        if letra not in dict(opciones):
            raise SystemExit(f"{self.carpeta}: la respuesta {letra} no está entre las opciones")
        filas = "".join(
            f'<label class="opcion"><input type="radio" name="{nombre}" value="{a.lower()}">'
            f"<span>{self.en_linea(t)}</span></label>" for a, t in opciones)
        final = m[1].strip() == "final"
        intro = "" if final else "Antes de seguir, apuesta. "
        revela = ' data-revela="al-acertar"' if final else ""
        return "\n\n" + self.guardar(
            f'<fieldset class="pregunta-caja" data-correcta="{letra.lower()}"{revela}>'
            f"<legend>{intro}{self.en_linea(enunciado)}</legend>"
            f'<div class="opciones">{filas}</div>'
            f'<div class="respuesta">{self.convertir(respuesta)}</div></fieldset>') + "\n\n"

    def desplegable(self, m: re.Match) -> str:
        cuerpo = self.convertir(textwrap.dedent(m[3]))
        return f"{m[1]}{self.guardar(f'<details><summary>{m[2]}</summary>{cuerpo}</details>')}"

    def en_linea(self, texto: str) -> str:
        return re.sub(r"^<p>|</p>$", "", self.convertir(texto).strip())

    def convertir(self, texto: str) -> str:
        texto = re.sub(r"^( *)```(\w*)\n(.*?)^ *```[ ]*$", self.bloque_codigo, texto, flags=re.S | re.M)
        # Lo que va entre comillas invertidas no se toca: puede llevar $ o < >.
        texto = re.sub(r"(?<!`)`([^`\n]+)`(?!`)",
                       lambda m: self.guardar(f"<code>{html.escape(m[1], quote=False)}</code>"), texto)
        texto = re.sub(r"\$\$(.+?)\$\$", self.formula, texto, flags=re.S)
        texto = re.sub(r"(?<![\\$\w])\$([^$\n]+?)\$(?!\d)", lambda m: self.guardar(a_mathml(m[1])), texto)
        texto = re.sub(r"<!-- pregunta: (\w+) -->(.*?)<!-- /pregunta -->", self.pregunta, texto, flags=re.S)
        texto = re.sub(r"<!-- animacion: ([\w-]+) -->(.*?)<!-- /animacion -->", self.animacion, texto, flags=re.S)
        texto = re.sub(r"<!-- laboratorio: ([\w-]+) -->(.*?)<!-- /laboratorio -->", self.laboratorio, texto, flags=re.S)
        texto = re.sub(r"<picture>.*?</picture>", self.diagrama, texto, flags=re.S)
        texto = re.sub(r"^( *)<details><summary>(.*?)</summary>(.*?)</details>", self.desplegable, texto,
                       flags=re.S | re.M)
        # Avisos de GitHub: > [!IMPORTANT]
        texto = re.sub(r"^> \[!\w+\]\n", "", texto, flags=re.M)
        # Python-Markdown pide cuatro espacios en las listas; GitHub se conforma con dos o tres.
        texto = re.sub(r"^ {2,3}(?=\S)", "    ", texto, flags=re.M)

        cuerpo = markdown.markdown(texto, extensions=["tables", "sane_lists"])
        cuerpo = re.sub(r'(<a href=")([^"]+)"', lambda m: f'{m[1]}{self.enlace(html.unescape(m[2]))}"', cuerpo)
        cuerpo = re.sub(r"<table>.*?</table>", lambda m: tabla(m[0]), cuerpo, flags=re.S)
        while "QZBLOQUE" in cuerpo:
            cuerpo = re.sub(r"<p>QZBLOQUE(\d+)ZQ</p>", self.devolver_bloque, cuerpo)
            cuerpo = re.sub(r"QZBLOQUE(\d+)ZQ", lambda m: self.guardado[int(m[1])], cuerpo)
        return re.sub(r"(\d) (%|€|KB|MB|GB)", "\\1\u00a0\\2", cuerpo)  # la cifra y su unidad, juntas

    def devolver_bloque(self, m: re.Match) -> str:
        trozo = self.guardado[int(m[1])]
        return f"<p>{trozo}</p>" if trozo.startswith(("<code", "<math")) else trozo


def medidas(svg: Path) -> tuple[int, int]:
    caja = re.search(r'viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"', svg.read_text(encoding="utf-8")[:2000])
    return round(float(caja[1])), round(float(caja[2]))


NUMERO = re.compile(r"[-+−×~≈<>]?\s*[\d.,]+(\s*(%|s|ms|×|x|MB|GB|KB|M|€|\$|min|h|bits?))?|[-–—]")


def tabla(texto: str) -> str:
    """Envuelve la tabla para que se desplace sola y alinea las columnas de cifras."""
    filas = re.findall(r"<tr>(.*?)</tr>", texto, re.S)
    celdas = [re.findall(r"<t[hd][^>]*>(.*?)</t[hd]>", f, re.S) for f in filas]
    cifras = {i for i in range(len(celdas[0]))
              if len(celdas) > 1 and all(NUMERO.fullmatch(sin_etiquetas(c[i]).strip()) for c in celdas[1:])}
    def fila(m):
        i = -1
        def celda(c):
            nonlocal i
            i += 1
            clase = ' class="num"' if i in cifras else ""
            alcance = ' scope="col"' if c[1] == "th" else ""
            return f"<{c[1]}{clase}{alcance}>"
        return re.sub(r"<(th|td)[^>]*>", celda, m[0])
    texto = re.sub(r"<tr>.*?</tr>", fila, texto, flags=re.S)
    texto = re.sub(r"<th[^>]*>\s*</th>", "<td></td>", texto)  # una cabecera vacía no se puede leer en voz alta
    return f'<div class="tabla" tabindex="0" role="group" aria-label="Tabla">{texto}</div>'


# ---------------------------------------------------------------- páginas

def poner_ids(cuerpo: str) -> tuple[str, list[tuple[str, str]]]:
    vistos, indice = set(), []
    def titulo(m):
        ident = base = sin_tildes(html.unescape(sin_etiquetas(m[2])))
        n = 2
        while ident in vistos:
            ident, n = f"{base}-{n}", n + 1
        vistos.add(ident)
        if m[1] == "2" or ident == "laboratorio":
            indice.append((ident, sin_etiquetas(m[2])))
        return f'<h{m[1]} id="{ident}">{m[2]}</h{m[1]}>'
    cuerpo = re.sub(r"<h([23])>(.*?)</h\1>", titulo, cuerpo, flags=re.S)
    # Tablas y diagramas se anuncian con el título de su apartado.
    apartado = ""
    def nombrar(m):
        nonlocal apartado
        if m[1]:
            apartado = html.escape(html.unescape(sin_etiquetas(re.sub(r"<math.*?</math>", "", m[1]))).strip())
            return m[0]
        return f'aria-label="{m[2]}: {apartado}"' if apartado else m[0]
    return re.sub(r'<h[23] id="[^"]*">(.*?)</h[23]>|aria-label="(Tabla|Diagrama)"', nombrar, cuerpo), indice


def dibujo(nombre: str) -> str:
    """El dibujo de un laboratorio, un proyecto o una guía. Usa los colores del tema."""
    ruta = PLANTILLAS / "miniaturas" / f"{nombre}.svg"
    return ruta.read_text(encoding="utf-8").strip() if ruta.exists() else ""


def cabecera(titulo: str, texto: str = "", rotulo: str = "", ventana: str = "") -> str:
    """La banda amarilla. La ventana oscura enseña lo que hay dentro: un dibujo o un índice."""
    numero = f'<p class="numero">{rotulo}</p>' if rotulo else ""
    if ventana.startswith("<svg"):
        ventana = f'<div class="ventana noche" aria-hidden="true">{ventana}</div>'
    clase = "ancho con-ventana" if ventana else "ancho"
    return f'<header class="cabecera"><div class="{clase}"><div class="titular">{numero}<h1>{titulo}</h1>\n{texto}</div>{ventana}</div></header>'


def vecino(destino: str, rotulo: str, titulo: str, lab: str = "") -> str:
    return f'<a href="{destino}">{dibujo(lab) if lab else ""}<span>{rotulo}</span><b>{titulo}</b></a>'


def armazon(titulo, descripcion, contenido, base="", modulo="", actual="", estilos=(), guiones=()) -> str:
    def nav(destino, texto, extra=""):
        aqui = ' aria-current="page"' if destino == actual else ""
        return f'<a href="{base}{destino}"{extra}{aqui}>{texto}</a>'
    css = "".join(f'<link rel="stylesheet" href="{base}estilo/{e}.css">' for e in ("tokens", "componentes", *estilos))
    js = "".join(f'<script type="module" src="{base}{g}"></script>' for g in ("js/web.js", *guiones))
    datos = (f' data-base="{base}"' if base else "") + (f' data-modulo="{modulo}"' if modulo else "")
    return f"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{titulo}</title>
<meta name="description" content="{html.escape(descripcion)}">
<meta property="og:title" content="{titulo}"><meta property="og:description" content="{html.escape(descripcion)}">
<script>try{{const t=localStorage.getItem("iadd-tema");if(t)document.documentElement.dataset.theme=t}}catch{{}}</script>
<link rel="icon" href="{base}estilo/icono.svg">{css}
</head>
<body{datos}>
<a class="saltar" href="#contenido">Saltar al contenido</a>
<header class="barra"><div class="ancho">
  {nav("index.html", MARCA + "ia desde dentro", ' class="marca"')}
  <button class="abre-menu" type="button" popovertarget="menu">Menú</button>
  <nav id="menu" popover aria-label="Secciones">
  <a href="{base}index.html#temario" data-abre-temario>Temario</a>
  <a href="{base}index.html#proyectos">Proyectos</a>
  {nav("guiados/index.html", "Paso a paso")}
  {nav("historia/index.html", "Historia")}
  {nav("casos/index.html", "Casos")}
  {nav("laboratorios.html", "Laboratorios")}
  {nav("glosario.html", "Glosario")}
  <a href="{GITHUB}">GitHub</a>
  </nav>
  <button class="tema" type="button" aria-label="Cambiar tema"></button>
</div></header>
<main id="contenido">
{contenido}
</main>
<footer class="pie noche"><div class="ancho"><div><p class="lema">{MARCA}ia desde dentro</p>
<p>Un curso abierto. Si encuentras un error o algo que no se entiende, <a href="{GITHUB}/issues">cuéntalo en GitHub</a>.</p></div>
<ul><li><a href="{base}index.html#temario">Temario</a></li><li><a href="{base}index.html#proyectos">Proyectos</a></li><li><a href="{base}guiados/index.html">Proyectos paso a paso</a></li><li><a href="{base}historia/index.html">Modo historia</a></li><li><a href="{base}casos/index.html">Casos</a></li><li><a href="{base}laboratorios.html">Laboratorios</a></li><li><a href="{base}glosario.html">Glosario</a></li></ul>
<ul><li><a href="{base}guias/empieza-aqui.html">Empieza aquí</a></li><li><a href="{base}guias/proyecto-final.html">Proyecto final</a></li><li><a href="{base}guias/impacto-y-regulacion.html">Impacto y regulación</a></li><li><a href="{GITHUB}">Código en GitHub</a></li></ul></div></footer>
{js}
</body></html>
"""


def leer_modulos() -> list[dict]:
    modulos = []
    for ruta in sorted((RAIZ / "modulos").glob("*/README.md")):
        texto = idiomas.fuente(ruta).read_text(encoding="utf-8")
        cabecera, resto = texto.split("\n## ", 1)
        partes = [p.strip() for p in cabecera.split("\n\n") if p.strip()]
        numero, titulo = re.match(r"# (\d+) · (.+)", partes[0]).groups()
        modulos.append(dict(
            slug=ruta.parent.name, n=int(numero), titulo=titulo, entradilla=partes[1],
            pregunta=re.search(r"¿[^?]+\?|^[^?]+\?", partes[1])[0], previo=partes[2] if len(partes) > 2 else "",
            cuerpo="## " + resto, practica=practicas.leer_practica(ruta.parent.name, idiomas.actual),
            lab=(re.findall(r"<!-- laboratorio: ([\w-]+)", resto) or [None])[0]))
    return modulos


def pagina_modulo(m: dict, modulos: list[dict], casos: list[dict]) -> str:
    p = Pagina(f"modulos/{m['slug']}")
    antes, ejercicios, despues = re.split(r"(?m)^(## (?:Ejercicios|Exercises)\n)", m["cuerpo"], maxsplit=1)
    practica = practicas.apartado(m["practica"], p.guardar)
    cuerpo, indice = poner_ids(p.convertir(antes + practica + ejercicios + despues))
    entradilla = p.convertir(m["entradilla"]).replace("<p>", '<p class="pregunta">', 1)
    previo = p.convertir(m["previo"]).replace("<p>", '<p class="ficha">', 1) if m["previo"] else ""
    vecinos = []
    for rotulo, i in (("Anterior", m["n"] - 2), ("Siguiente", m["n"])):
        if 0 <= i < len(modulos):
            v = modulos[i]
            vecinos.append(vecino(f'{v["slug"]}.html', rotulo, v["titulo"], v["lab"]))
    suyos = [c for c in casos if c["datos"]["modulo"] == m["slug"]]
    resuelve = (f'<section class="c-modulo" aria-labelledby="t-caso"><h2 id="t-caso">Resuelve el caso</h2><p>Esta IA falla por algo que acabas de ver. Averigua qué es y arréglala.</p>'
                f'<ul class="c-lista">{"".join(ficha_caso(c, "../casos/") for c in suyos)}</ul></section>' if suyos else "")
    contenido = f"""{cabecera(m["titulo"], entradilla + previo, f'Módulo {m["n"]} de {len(modulos)}', dibujo(m["lab"] or ""))}
<div class="ancho leccion">
<nav class="indice" aria-label="En este módulo"><ol>{"".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in indice)}</ol></nav>
<article class="cuerpo">
{cuerpo}
{resuelve}
<p class="fila cierre"><button class="boton" type="button" data-marcar-hecho aria-pressed="false">Marcar como hecho</button> <a href="{GITHUB}/tree/main/modulos/{m["slug"]}">Ver el código de este módulo</a></p>
</article></div>
<nav class="final" aria-label="Módulos vecinos"><div class="ancho">{"".join(vecinos)}</div></nav>"""
    guiones = (["animaciones/animaciones.js"] if p.animaciones else []) + [f"labs/{x}.js" for x in p.labs]
    guiones += (["js/editor.js"] if m["practica"] else []) + (["js/casos.js"] if suyos else [])
    return armazon(f"{m['titulo']} | ia desde dentro", sin_etiquetas(entradilla), contenido, "../",
                   m["slug"], estilos=(["labs"] if p.labs else []) + (["editor"] if m["practica"] else []) + (["casos"] if suyos else []), guiones=guiones)


def leer_guias_con_lab() -> list[dict]:
    """Las guías que llevan laboratorio, para la página de laboratorios."""
    guias = []
    for ruta in sorted((RAIZ / "guias").glob("*.md")):
        texto = idiomas.fuente(ruta).read_text(encoding="utf-8")
        if ".en" not in ruta.name and (labs := re.findall(r"<!-- laboratorio: ([\w-]+)", texto)):
            guias.append(dict(slug=ruta.stem, titulo=texto.split("\n", 1)[0].removeprefix("# "), lab=labs[0]))
    return guias


def pagina_guia(ruta: Path) -> str:
    titulo, resto = idiomas.fuente(ruta).read_text(encoding="utf-8").split("\n", 1)
    titulo = titulo.removeprefix("# ").strip()
    p = Pagina("guias")
    entradilla, _, cuerpo = resto.strip().partition("\n\n")
    practica = practicas.leer_practica(ruta.stem, idiomas.actual) if ruta.stem in practicas.GUIAS else []
    if practica:
        antes, ejercicios, despues = re.split(r"(?m)^(## (?:Ejercicios|Exercises)\n)", cuerpo, maxsplit=1)
        cuerpo = antes + practicas.apartado(practica, p.guardar) + ejercicios + despues
    cuerpo, indice = poner_ids(p.convertir(cuerpo))
    texto = p.convertir(entradilla).replace("<p>", '<p class="pregunta">', 1)
    contenido = f"""{cabecera(titulo, texto, "Guía", dibujo("guia-" + ruta.stem))}
<div class="ancho leccion">
<nav class="indice" aria-label="En esta guía"><ol>{"".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in indice)}</ol></nav>
<article class="cuerpo">{cuerpo}</article></div>"""
    return armazon(f"{titulo} | ia desde dentro", sin_etiquetas(p.convertir(entradilla)), contenido, "../",
                   estilos=(["labs"] if p.labs else []) + (["editor"] if practica else []),
                   guiones=[f"labs/{x}.js" for x in p.labs] + (["js/editor.js"] if practica else []))


def leer_proyectos() -> list[dict]:
    proyectos = []
    for slug in TEMARIO["proyectos"]:
        titulo, resto = idiomas.fuente(RAIZ / "proyectos" / slug / "README.md").read_text(encoding="utf-8").split("\n", 1)
        resto = re.sub(r"<!-- gif -->.*?<!-- /gif -->", "", resto, flags=re.S)  # el GIF es para GitHub; en la web está el laboratorio
        entradilla, _, cuerpo = resto.strip().partition("\n\n")
        proyectos.append(dict(slug=slug, titulo=titulo.removeprefix("# ").strip(), entradilla=entradilla, cuerpo=cuerpo,
                              lab=(re.findall(r"<!-- laboratorio: ([\w-]+)", cuerpo) or [None])[0]))
    return proyectos


def pagina_proyecto(q: dict, proyectos: list[dict]) -> str:
    p = Pagina(f"proyectos/{q['slug']}")
    sig = proyectos[(proyectos.index(q) + 1) % len(proyectos)]
    entradilla = p.convertir(q["entradilla"]).replace("<p>", '<p class="pregunta">', 1)
    cuerpo, indice = poner_ids(p.convertir(q["cuerpo"]))
    # Un proyecto abre con su laboratorio: el título de encima ya lo dice, así que el suyo sobra.
    cuerpo, pegado = re.subn(r'(</h2>\s*)<h3 id="laboratorio">.*?</h3>\s*<p>', r'\1<p id="laboratorio">', cuerpo, count=1)
    if pegado:
        indice = [x for x in indice if x[0] != "laboratorio"]
    guiado = GUIADO_DE.get(q["slug"])
    if guiado:
        entradilla += f'<p class="ficha"><a class="boton" href="../guiados/{guiado}.html">Constrúyelo paso a paso</a></p>'
    contenido = f"""{cabecera(q["titulo"], entradilla, "Proyecto", dibujo(q["lab"] or ""))}
<div class="ancho leccion">
<nav class="indice" aria-label="En este proyecto"><ol>{"".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in indice)}</ol></nav>
<article class="cuerpo">{cuerpo}
<p class="fila cierre">{f'<a class="boton boton-principal" href="../guiados/{guiado}.html">Constrúyelo paso a paso</a> ' if guiado else ""}<a href="{GITHUB}/tree/main/proyectos/{q["slug"]}">Ver el código de este proyecto</a></p></article></div>
<nav class="final" aria-label="Más proyectos"><div class="ancho">{vecino("../index.html#t-proyectos", "Todos", f"Los {len(proyectos)} proyectos")}{vecino(f'{sig["slug"]}.html', "Siguiente proyecto", sig["titulo"], sig["lab"])}</div></nav>"""
    return armazon(f"{q['titulo']} | ia desde dentro", sin_etiquetas(p.convertir(q["entradilla"])), contenido, "../",
                   estilos=["labs"] if p.labs else [], guiones=[f"labs/{x}.js" for x in p.labs])


# ---------------------------------------------------------------- modo historia

def leer_historia() -> list[dict]:
    """Los capítulos: su ficha de historia.json y los archivos de su carpeta."""
    capitulos = idiomas.traducir_todo(json.loads((PLANTILLAS / "historia.json").read_text(encoding="utf-8")))["capitulos"]
    for n, c in enumerate(capitulos, 1):
        c["n"], c["carpeta"] = n, c["url"].removesuffix(".html")
        titulo, resto = idiomas.fuente(RAIZ / c["carpeta"] / "README.md").read_text(encoding="utf-8").split("\n", 1)
        if idiomas.actual == "es" and titulo != f"# {n} · {c['titulo']}":
            raise SystemExit(f"{c['carpeta']}: el título no coincide con historia.json")
        c["entradilla"], _, c["cuerpo"] = resto.strip().partition("\n\n")
        for parte in ("inicial.py", "solucion.py", "pruebas.py", "pista.md"):
            c[parte] = idiomas.traducir_codigo(idiomas.fuente(RAIZ / c["carpeta"] / parte).read_text(encoding="utf-8").strip())
    return capitulos


def asistente(hasta: int | None = None) -> str:
    """El dibujo del asistente. Con `hasta`, las piezas de después quedan sin poner y esa, en amarillo."""
    orden = [c["id"] for c in json.loads((PLANTILLAS / "historia.json").read_text(encoding="utf-8"))["capitulos"]]
    def pieza(m):
        n = orden.index(m[1]) + 1
        clase = "" if hasta is None or n < hasta else " nueva" if n == hasta else " falta"
        return f'<g class="pz{clase}" data-pieza="{m[1]}"'
    return re.sub(r'<g class="pz" data-pieza="(\w+)"', pieza, dibujo("historia"))


def escena(m: re.Match, p: Pagina) -> str:
    salida, anterior = [], ""
    for quien, texto in re.findall(r"\*\*(.+?):\*\* (.+)", m[1]):
        clase = ' class="sigue"' if quien == anterior else ""
        salida.append(f"<p{clase}><strong>{quien}</strong> {p.en_linea(texto)}</p>")
        anterior = quien
    return "\n\n" + p.guardar(f'<div class="dialogo">{"".join(salida)}</div>') + "\n\n"


def sin_notas(texto: str) -> str:
    return re.sub(r"<!-- /?nota[^>]*-->", "", texto)


def pagina_capitulo(c: dict, capitulos: list[dict]) -> str:
    p = Pagina(c["carpeta"])
    texto = re.sub(r"<!-- escena -->(.*?)<!-- /escena -->", lambda m: escena(m, p), sin_notas(c["cuerpo"]), flags=re.S)
    texto = re.sub(r"<!-- pieza -->.*?<!-- /pieza -->", lambda _: p.guardar(
        '<div class="lamina" data-pieza-editor><p>El editor necesita JavaScript.</p></div>'), texto, flags=re.S)
    sugerencias = re.search(r"<!-- charla: (.+?) -->", texto)[1].split(" | ")
    texto = re.sub(r"<!-- charla: .+?<!-- /charla -->", lambda _: p.guardar(
        '<div class="lamina" data-charla></div>') + "\n\n" + p.guardar('<div class="lamina" data-examen></div>'), texto, flags=re.S)
    cuerpo, indice = poner_ids(p.convertir(texto))
    entradilla = p.convertir(c["entradilla"]).replace("<p>", '<p class="pregunta">', 1)
    ayudas, *pruebas = re.split(r"^# ✓ (.+)\n", c["pruebas.py"], flags=re.M)
    datos = json.dumps({"id": c["id"], "n": c["n"], "inicial": c["inicial.py"], "solucion": c["solucion.py"], "pista": p.convertir(c["pista.md"]),
                        "ayudas": ayudas.strip(), "pruebas": [[t, x.strip()] for t, x in zip(pruebas[::2], pruebas[1::2])],
                        "sugerencias": sugerencias}, ensure_ascii=False).replace("<", "\\u003c")
    vecinos = [vecino("index.html", "Modo historia", "Todos los capítulos") if c["n"] == 1 else
               vecino(capitulos[c["n"] - 2]["url"].split("/")[1], "Capítulo anterior", capitulos[c["n"] - 2]["titulo"]),
               vecino("index.html#la-inspeccion", "El final", "La inspección") if c["n"] == len(capitulos) else
               vecino(capitulos[c["n"]]["url"].split("/")[1], "Capítulo siguiente", capitulos[c["n"]]["titulo"])]
    contenido = f"""{cabecera(c["titulo"], entradilla, f'Modo historia, capítulo {c["n"]} de {len(capitulos)}', asistente(c["n"]))}
<div class="ancho leccion">
<nav class="indice" aria-label="En este capítulo"><ol>{"".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in indice)}</ol></nav>
<article class="cuerpo">
{cuerpo}
</article></div>
<nav class="final" aria-label="Capítulos vecinos"><div class="ancho">{"".join(vecinos)}</div></nav>
<script type="application/json" id="capitulo">{datos}</script>"""
    return armazon(f"{c['titulo']} | ia desde dentro", sin_etiquetas(entradilla), contenido, "../",
                   estilos=["labs", "editor", "historia"], guiones=["js/historia.js"])


def pagina_historia(capitulos: list[dict]) -> str:
    titulo, resto = idiomas.fuente(RAIZ / "historia" / "README.md").read_text(encoding="utf-8").split("\n", 1)
    entradilla, _, texto = sin_notas(resto).strip().partition("\n\n")
    titulo = titulo.removeprefix("# ").strip()
    p = Pagina("historia")
    filas = "".join(f'<li data-id="{c["id"]}"><a href="{c["url"].split("/")[1]}"><span class="n">{c["n"]}</span><span class="t">{c["titulo"]}</span>'
                    f'<span class="d">{sin_etiquetas(p.en_linea(c["entradilla"]))}</span></a></li>' for c in capitulos)
    lista = (f'<ol class="capitulos">{filas}</ol><p hidden><label class="control">¿Cómo se va a llamar tu asistente?'
             '<input id="nombre" type="text" maxlength="24" autocomplete="off"></label></p>')
    texto = re.sub(r"<!-- capitulos -->.*?<!-- /capitulos -->", lambda _: "## Los capítulos\n\n" + p.guardar(lista), texto, flags=re.S)
    texto = re.sub(r"<!-- inspeccion -->.*?<!-- /inspeccion -->", lambda _: p.guardar('<div class="lamina" data-inspeccion></div>'), texto, flags=re.S)
    cuerpo, indice = poner_ids(p.convertir(texto))
    entrada = p.convertir(entradilla).replace("<p>", '<p class="pregunta">', 1)
    contenido = f"""{cabecera(titulo, entrada, ventana=asistente())}
<div class="ancho leccion">
<nav class="indice" aria-label="En esta página"><ol>{"".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in indice)}</ol></nav>
<article class="cuerpo">{cuerpo}</article></div>"""
    return armazon(f"{titulo} | ia desde dentro", sin_etiquetas(entrada), contenido, "../", actual="historia/index.html",
                   estilos=["labs", "historia"], guiones=["js/historia.js"])


def piezas_historia(capitulos: list[dict]) -> str:
    """Lo que la web necesita para montar el asistente en el navegador."""
    leer = lambda nombre: (RAIZ / "historia" / nombre).read_text(encoding="utf-8")  # noqa: E731
    return json.dumps({"base": leer("base.py"), "montaje": leer("montaje.py"),
                       "capitulos": [{"id": c["id"], "pieza": c["pieza"], "solucion": c["solucion.py"]} for c in capitulos]}, ensure_ascii=False) + "\n"


# ---------------------------------------------------------------- proyectos guiados

# De qué proyecto terminado es cada uno, qué dibujo lleva y cómo se llama el programa que se descarga.
GUIADOS = {"serpiente": ("serpiente-que-aprende", "serpiente", "mi_serpiente.py"), "cuatro-en-raya": ("cuatro-en-raya", "raya", "mi_rival.py"),
           "paleta": ("paleta-de-tu-foto", "paleta", "mi_paleta.py"), "lector-de-cifras": ("lee-tu-letra", "letra", "mi_red.py")}
GUIADO_DE = {proyecto: slug for slug, (proyecto, _, _) in GUIADOS.items()}


def leer_guiados() -> list[dict]:
    lista = []
    for slug in taller_guiado.ORDEN:
        texto = idiomas.fuente(RAIZ / "guiados" / slug / "README.md").read_text(encoding="utf-8")
        cabeza, pasos, final = re.split(r"<!-- /?pasos -->", texto)
        titulo, entradilla = cabeza.strip().split("\n", 1)
        partes = re.findall(r"^## \d+\. (.+?)\n+<!-- paso: ([\w-]+) -->\n(.*?)<!-- juega -->\n(.*?)(?=^## |\Z)", pasos, re.S | re.M)
        programa = taller_guiado.leer(slug, idiomas.actual)
        if [x[1] for x in partes] != [x["id"] for x in programa["pasos"]]:
            raise SystemExit(f"guiados/{slug}: los pasos del README no son los de pasos.py")
        lista.append(dict(slug=slug, titulo=titulo.removeprefix("# ").strip(), entradilla=entradilla.strip(), partes=partes, final=final.strip(),
                          programa=programa, dibujo=GUIADOS[slug][1]))
    return lista


def pagina_guiado(g: dict, lista: list[dict]) -> str:
    p = Pagina(f"guiados/{g['slug']}")
    entradilla = p.convertir(g["entradilla"]).replace("<p>", '<p class="pregunta">', 1)
    tira = "".join(f'<li><a href="#{x["id"]}"><span class="n">{n}</span><span>{x["corto"]}</span></a></li>' for n, x in enumerate(g["programa"]["pasos"], 1))
    pasos = "".join(f'''<section class="t-paso" id="{ident}"><h2>{titulo}</h2>
<div class="t-texto">{p.convertir(texto)}</div>
<div class="t-codigo"><div class="editor" data-editor><pre><code>{html.escape(x["inicial"], quote=False)}</code></pre><noscript><p>El editor necesita JavaScript.</p></noscript></div></div>
<div class="t-juega">{p.convertir(juega)}</div></section>''' for (titulo, ident, texto, juega), x in zip(g["partes"], g["programa"]["pasos"]))
    titulo_final, resto = g["final"].removeprefix("## ").split("\n", 1)
    sig = lista[(lista.index(g) + 1) % len(lista)]
    contenido = f"""{cabecera(g["titulo"], entradilla, "Proyecto paso a paso", dibujo(g["dibujo"]))}
<div class="ancho taller-guiado" data-guiado="{g["slug"]}">
<nav aria-label="Pasos"><ol class="t-pasos">{tira}<li><a href="#final"><span class="n">★</span><span>{titulo_final}</span></a></li></ol></nav>
{pasos}
<section class="t-paso" id="final"><h2>{titulo_final}</h2><div data-final></div><div class="t-texto">{p.convertir(resto)}</div></section>
</div>
<nav class="final" aria-label="Más proyectos paso a paso"><div class="ancho">{vecino("index.html", "Todos", "Proyectos paso a paso")}{vecino(f'{sig["slug"]}.html', "Otro proyecto", sig["titulo"], sig["dibujo"])}</div></nav>"""
    return armazon(f"{g['titulo']} | ia desde dentro", sin_etiquetas(entradilla), contenido, "../", estilos=["editor", "guiado"], guiones=["js/guiado.js"])


def ficha_guiado(g: dict, base: str = "", nivel: int = 2) -> str:
    pasos = g["programa"]["pasos"]
    avance = "".join(f"<li>{x['corto']}</li>" for x in pasos)
    return (f'<li data-guiado-ficha="{g["slug"]}" data-pasos="{" ".join(x["id"] for x in pasos)}"><div class="ventana noche" aria-hidden="true">{dibujo(g["dibujo"])}</div><div><h{nivel}>{g["titulo"]}</h{nivel}>'
            f'{Pagina("guiados/" + g["slug"]).convertir(g["entradilla"])}<ol class="avance">{avance}</ol>'
            f'<p class="fila"><a class="boton boton-principal" href="{base}{g["slug"]}.html"><span class="ir">Empezar</span><span class="oculto">: {g["titulo"]}</span></a></p></div></li>')


def pagina_guiados(lista: list[dict]) -> str:
    titulo, resto = idiomas.fuente(RAIZ / "guiados" / "README.md").read_text(encoding="utf-8").split("\n", 1)
    titulo = titulo.removeprefix("# ").strip()
    entradilla, _, como = re.split(r"<!-- /?guiados -->", resto)
    p = Pagina("guiados")
    entrada = p.convertir(entradilla.strip()).replace("<p>", '<p class="pregunta">', 1)
    contenido = f"""{cabecera(titulo, entrada, ventana=dibujo("guiados"))}
<div class="ancho"><ul class="g-indice">{"".join(ficha_guiado(g) for g in lista)}</ul>
<div class="cuerpo g-como">{p.convertir(como)}</div></div>"""
    return armazon(f"{titulo} | ia desde dentro", sin_etiquetas(entrada), contenido, "../", actual="guiados/index.html", estilos=["guiado"], guiones=["js/guiados.js"])


def datos_guiados(lista: list[dict]) -> dict[str, str]:
    """Lo que descarga guiado.js: el código del proyecto, sus pasos y sus comprobaciones."""
    carpeta, final = ("datos", "") if idiomas.actual == "es" else ("../datos", f".{idiomas.actual}")
    salida = {}
    for g in lista:
        p, pagina = g["programa"], Pagina(f"guiados/{g['slug']}")
        pasos = [{c: x[c] for c in ("id", "corto", "inicial", "solucion", "pruebas", "mandos")} | {"pista": pagina.en_linea(x["pista"]), "lento": x.get("lento", False)} for x in p["pasos"]]
        salida[f"{carpeta}/guiados/{g['slug']}{final}.json"] = json.dumps(
            dict(archivo=GUIADOS[g["slug"]][2], motor=p["motor"], escena=p["escena"], final=p["final"], pasos=pasos), ensure_ascii=False, indent=1) + "\n"
    return salida


# ---------------------------------------------------------------- casos

CASOS_PORTADA = ("memoriza", "lobos", "letras", "correo")  # una muestra: uno de cada grupo y el que más extraña
DIFICULTAD = {1: "Fácil", 2: "Media", 3: "Difícil"}


def leer_casos() -> list[dict]:
    lista = []
    for n, slug in enumerate(sala_de_casos.ORDEN, 1):
        texto = idiomas.fuente(RAIZ / "casos" / slug / "README.md").read_text(encoding="utf-8")
        cabeza, aviso, arreglo, explicacion, _ = re.split(r"<!-- /?(?:aviso|arreglo|explicacion) -->", texto)
        titulo, entradilla = cabeza.strip().split("\n", 1)
        lista.append(dict(slug=slug, n=n, titulo=titulo.removeprefix("# ").strip(), entradilla=re.sub(r"<!--.*?-->", "", entradilla).strip(),
                          aviso=aviso, arreglo=arreglo, explicacion=explicacion, datos=sala_de_casos.leer(slug, idiomas.actual)))
    return lista


def pagina_caso(c: dict, casos: list[dict], modulos: list[dict]) -> str:
    p, d = Pagina(f"casos/{c['slug']}"), c["datos"]
    entradilla = p.convertir(c["entradilla"]).replace("<p>", '<p class="pregunta">', 1)
    modulo = next(m for m in modulos if m["slug"] == d["modulo"])
    quien, dice = re.match(r"\*\*(.+?):\*\* (.+)", c["aviso"].strip(), re.S).groups()
    sig = casos[c["n"] % len(casos)]
    sospechosos = "".join(f'<li data-id="{x["id"]}">{p.en_linea(x["texto"])}</li>' for x in d["sospechosos"])
    contenido = f"""{cabecera(c["titulo"], entradilla, f'Caso {c["n"]} de {len(casos)}. {DIFICULTAD[d["dificultad"]]}', dibujo("casos"))}
<div class="ancho caso" data-caso="{c["slug"]}">
<section class="c-acto c-aviso" id="aviso" aria-labelledby="t-aviso"><h2 id="t-aviso">El aviso</h2>
<div class="c-dos"><div class="dialogo"><p><strong>{quien}</strong> {p.en_linea(dice)}</p></div>
<div class="c-panel noche" data-sintoma><p>La IA necesita JavaScript para ponerse en marcha.</p></div></div></section>
<section class="c-acto" id="investigacion" aria-labelledby="t-investigacion"><h2 id="t-investigacion">La investigación</h2>
<div data-pistas></div></section>
<section class="c-acto" id="veredicto" aria-labelledby="t-veredicto"><h2 id="t-veredicto">¿Qué se ha roto?</h2>
<ul class="c-sospechosos" data-sospechosos>{sospechosos}</ul></section>
<section class="c-acto" id="arreglo" aria-labelledby="t-arreglo"><h2 id="t-arreglo" tabindex="-1">El arreglo</h2>
<div class="c-dos c-taller"><div><div class="c-texto">{p.convertir(c["arreglo"])}</div><div class="editor" data-editor><pre><code>{html.escape(d["inicial"], quote=False)}</code></pre></div></div>
<div class="c-panel noche" data-ahora></div></div></section>
<section class="c-acto" id="cerrado" aria-labelledby="t-cerrado"><h2 id="t-cerrado" tabindex="-1">Lo que pasaba</h2><div data-nota></div>
<div class="c-texto">{p.convertir(c["explicacion"])}
<p class="fila cierre"><a class="boton boton-principal" href="../modulos/{modulo["slug"]}.html">Aprende más en el módulo {modulo["n"]}: {modulo["titulo"]}</a><a class="boton" href="{sig["slug"]}.html">Siguiente caso: {sig["titulo"]}</a></p></div></section>
<p class="c-codigo"><a href="{GITHUB}/tree/main/casos/{c["slug"]}">Ver el código de este caso</a> (cuidado, que ahí está la solución)</p>
</div>
<nav class="final" aria-label="Más casos"><div class="ancho">{vecino("index.html", "Todos", f"Los {len(casos)} casos")}{vecino(f'{sig["slug"]}.html', "Siguiente caso", sig["titulo"])}</div></nav>"""
    return armazon(f"{c['titulo']} | ia desde dentro", sin_etiquetas(entradilla), contenido, "../",
                   estilos=["editor", "historia", "guiado", "casos"], guiones=["js/caso.js"])


def ficha_caso(c: dict, base: str = "", nivel: int = 3) -> str:
    return (f'<li data-caso-ficha="{c["slug"]}"><a href="{base}{c["slug"]}.html"><span class="c-n">{c["n"]}</span><h{nivel}>{c["titulo"]}</h{nivel}>'
            f'<p>{sin_etiquetas(Pagina("casos/" + c["slug"]).en_linea(c["entradilla"]))}</p><p class="c-dif">{DIFICULTAD[c["datos"]["dificultad"]]}</p></a></li>')


def pagina_casos(casos: list[dict]) -> str:
    titulo, resto = idiomas.fuente(RAIZ / "casos" / "README.md").read_text(encoding="utf-8").split("\n", 1)
    titulo = titulo.removeprefix("# ").strip()
    entradilla, _, como = re.split(r"<!-- /?casos -->", resto)
    p = Pagina("casos")
    entrada = p.convertir(entradilla.strip()).replace("<p>", '<p class="pregunta">', 1)
    por_slug = {c["slug"]: c for c in casos}
    grupos = "".join(f'<section><h2>{g["nombre"]}</h2><ul class="c-lista">{"".join(ficha_caso(por_slug[s]) for s in g["casos"])}</ul></section>'
                     for g in idiomas.traducir_todo(sala_de_casos.GRUPOS))
    contenido = f"""{cabecera(titulo, entrada, ventana=dibujo("casos"))}
<div class="ancho c-indice"><p class="c-llevas" id="llevas" hidden></p>{grupos}
<div class="cuerpo g-como">{p.convertir(como)}</div></div>"""
    return armazon(f"{titulo} | ia desde dentro", sin_etiquetas(entrada), contenido, "../", actual="casos/index.html", estilos=["casos"], guiones=["js/casos.js"])


def datos_casos(casos: list[dict]) -> dict[str, str]:
    """Lo que descarga caso.js: la IA rota, las pistas, los sospechosos y las comprobaciones."""
    carpeta, final = ("datos", "") if idiomas.actual == "es" else ("../datos", f".{idiomas.actual}")
    salida = {}
    for c in casos:
        d, linea = c["datos"], Pagina(f"casos/{c['slug']}").en_linea
        salida[f"{carpeta}/casos/{c['slug']}{final}.json"] = json.dumps(
            {k: d[k] for k in ("culpable", "sintoma", "pistas", "inicial", "solucion", "pruebas", "motor", "escena")}
            | {"pista": linea(d["pista"]), "no": {x["id"]: linea(x["no"]) for x in d["sospechosos"] if x["no"]}, "gratis": sala_de_casos.PRUEBAS},
            ensure_ascii=False, indent=1) + "\n"
    return salida


def pagina_glosario(modulos: list[dict]) -> str:
    por_slug = {m["slug"]: m for m in modulos}
    terminos = idiomas.traducir_todo(json.loads((PLANTILLAS / "glosario.json").read_text(encoding="utf-8")))
    grupos: dict[str, list] = {}
    for t in sorted(terminos, key=lambda t: sin_tildes(t["termino"])):
        grupos.setdefault(sin_tildes(t["termino"])[0].upper(), []).append(t)
    secciones = []
    for letra, lista in grupos.items():
        filas = []
        for t in lista:
            m = por_slug[t["modulo"]]
            ingles = t.get("ingles", "")
            otro = f' <span class="ingles" lang="en">{html.escape(ingles)}</span>' if ingles and ingles.lower() != t["termino"].lower() else ""
            filas.append(f'<div id="{sin_tildes(t["termino"])}"><dt>{html.escape(t["termino"])}{otro}</dt><dd>{html.escape(t["definicion"])} '
                         f'<a href="modulos/{m["slug"]}.html">Módulo&nbsp;{m["n"]}, {m["titulo"]}</a></dd></div>')
        clave = letra.lower()
        secciones.append(f'<section class="letra-glosario" aria-labelledby="letra-{clave}"><h2 id="letra-{clave}">{letra}</h2>'
                         f'<dl>{"".join(filas)}</dl></section>')
    letras = '<nav class="ventana noche letras" aria-label="Letras">' + "".join(f'<a href="#letra-{x.lower()}">{x}</a>' for x in grupos) + "</nav>"
    texto = '<p class="pregunta">Cada término en una o dos frases, con el módulo donde se explica a fondo.</p>'
    contenido = f"""{cabecera("Glosario", texto, ventana=letras)}
<div class="ancho glosario">
<label class="control buscador" hidden>Buscar un término<input id="buscar" type="search" autocomplete="off" spellcheck="false"></label>
<p id="cuantos" role="status"></p>
{"".join(secciones)}
</div>"""
    return armazon("Glosario | ia desde dentro", "Definiciones cortas en español de los términos de inteligencia artificial que usa el curso.",
                   contenido, actual="glosario.html", guiones=["js/glosario.js"])


def pagina_laboratorios(modulos: list[dict], proyectos: list[dict]) -> str:
    textos = idiomas.traducir_todo(json.loads((PLANTILLAS / "laboratorios.json").read_text(encoding="utf-8")))
    filas, temas = [], {}
    for g in leer_guias_con_lab():  # van con los fundamentos
        temas_guia = temario()["bloques"][0][0]
        titulo, frase, otras = textos[g["lab"]]
        filas.append(f'<li data-lab-ficha="{g["lab"]}" data-tema="{temas_guia}" data-busca="{otras}"><a href="guias/{g["slug"]}.html#laboratorio">{dibujo(g["lab"])}<b>{titulo}</b></a><p>{frase}</p>'
                     f'<p class="de">De la guía {g["titulo"]}</p></li>')
        temas[temas_guia] = temas.get(temas_guia, 0) + 1
    de_guias, filas = filas, []
    for m in proyectos + modulos:  # primero lo más vistoso
        if m["lab"] == "red":  # la guía de clasificar va entre el módulo 1 y el 2
            filas += de_guias
        if m["lab"]:
            tema = next(b[0] for b in temario()["bloques"] if b[2] <= m["n"] <= b[3]) if "n" in m else idiomas.traducir("Proyectos")
            temas[tema] = temas.get(tema, 0) + 1
            tipo, de = ("modulos", f'Del módulo {m["n"]}, {m["titulo"]}') if "n" in m else ("proyectos", f'Del proyecto {m["titulo"]}')
            titulo, frase, otras = textos[m["lab"]]
            filas.append(f'<li data-lab-ficha="{m["lab"]}" data-tema="{tema}" data-busca="{otras}"><a href="{tipo}/{m["slug"]}.html#laboratorio">{dibujo(m["lab"])}<b>{titulo}</b></a><p>{frase}</p>'
                         f'<p class="de">{de}</p></li>')
    texto = f'<p class="pregunta">{len(filas)} sitios donde tocar un control y ver qué cambia. Todo se calcula en tu navegador.</p>'
    contenido = f"""{cabecera("Laboratorios", texto, ventana=dibujo("red"))}
<section class="ancho mesa" aria-label="Laboratorios"><div class="filtros" id="filtros" data-temas='{json.dumps(temas, ensure_ascii=False)}' hidden></div>
<ul class="labs" id="labs">{"".join(filas)}</ul></section>"""
    return armazon("Laboratorios | ia desde dentro", f"{len(filas)} laboratorios interactivos de inteligencia artificial que funcionan en el navegador.",
                   contenido, actual="laboratorios.html", estilos=["labs", "laboratorios"], guiones=["js/laboratorios.js"])


def mapa(modulos: list[dict]) -> str:
    """El mapa del curso: cada módulo en su sitio y un camino desde cada uno que conviene haber leído antes."""
    sitios = json.loads((PLANTILLAS / "mapa.json").read_text(encoding="utf-8"))
    antes = {m["n"]: [int(x) for x in re.findall(r"\]\(\.\./(\d+)-", m["previo"])] for m in modulos}
    if faltan := [n for n in antes for forma in ("ancho", "movil") if str(n) not in sitios[forma]]:
        raise SystemExit(f"Faltan módulos en herramientas/web/mapa.json: {faltan}")

    def llega(a, b):
        return a in antes[b] or any(llega(a, x) for x in antes[b])
    # Un camino que ya se hace pasando por otro módulo no se dibuja.
    caminos = [(a, b) for b in antes for a in antes[b] if not any(llega(a, x) for x in antes[b] if x != a)]

    def trazo(forma, a, b):
        (c1, f1), (c2, f2) = sitios[forma][str(a)], sitios[forma][str(b)]
        if forma == "ancho":  # recto por su fila y, en la última columna, sube o baja
            x1, y1, x2, y2 = c1 + .5, f1 + .28, c2 + .5, f2 + .28
            recto = f"H{x2 - 1:g}" if c2 - c1 > 1 else ""
            return f"M{x1:g},{y1:g}{recto}C{x2 - .4:g},{y1:g} {x2 - .6:g},{y2:g} {x2:g},{y2:g}"
        x1, y1, x2, y2 = c1 + .5, f1 + .3, c2 + .5, f2 + .3
        if carril := sitios["carriles"].get(f"{a}-{b}"):
            return (f"M{x1:g},{y1:g}C{x1:g},{f1 + .95:g} {carril:g},{f1 + .8:g} {carril:g},{f1 + 1.15:g}V{f2 - .15:g}"
                    f"C{carril:g},{f2 + .2:g} {carril:g},{y2:g} {x2:g},{y2:g}")
        return f"M{x1:g},{y1:g}C{x1:g},{f1 + 1:g} {x2:g},{f2 - .25:g} {x2:g},{y2:g}"

    dibujos = ""
    for forma in ("ancho", "movil"):
        columnas, filas = (1 + max(x[k] for x in sitios[forma].values()) for k in (0, 1))
        trazos = "".join(f'<path data-de="{a}" data-a="{b}" d="{trazo(forma, a, b)}"/>' for a, b in caminos)
        dibujos += f'<svg class="caminos {forma}" viewBox="0 0 {columnas} {filas}" preserveAspectRatio="none" aria-hidden="true">{trazos}</svg>'
    nodos = "".join(
        f'<li data-n="{m["n"]}" data-slug="{m["slug"]}" data-antes="{" ".join(map(str, antes[m["n"]]))}" '
        f'style="--c:{sitios["ancho"][str(m["n"])][0] + 1};--f:{sitios["ancho"][str(m["n"])][1] + 1};--mc:{sitios["movil"][str(m["n"])][0] + 1};--mf:{sitios["movil"][str(m["n"])][1] + 1}">'
        f'<a href="modulos/{m["slug"]}.html"><span class="foto">{dibujo(m["lab"] or "")}</span>'
        f'<span class="t"><span class="n">{m["n"]}</span> {m["titulo"]}</span><span class="oculto">. {m["pregunta"]}</span></a></li>' for m in modulos)
    return f'{dibujos}<ol class="nodos">{nodos}</ol>'


def pared(portada: str) -> str:
    """Los proyectos de la portada: una grabación de cada uno, con enlace a su página. portada.js los abre en el sitio."""
    actos = re.findall(r'<section class="acto" id="([\w-]+)"[^>]*? data-nombre="([^"]+)" data-frase="([^"]+)">.*?href="proyectos/([\w-]+)\.html"', portada, re.S)
    cuadros = []
    for ancla, nombre, frase, slug in actos:
        if faltan := [x for x in (f"clips/{slug}.mp4", f"clips/{slug}.jpg", f"en/clips/{slug}.mp4", f"en/clips/{slug}.jpg") if not (DOCS / x).exists()]:
            raise SystemExit(f"Faltan grabaciones de {slug}: {faltan}. Las hace herramientas/grabar_clips.mjs")
        cuadros.append(f'<li><a href="proyectos/{slug}.html" data-abre="{ancla}" data-clip="{slug}"><span class="cuadro"><img src="clips/{slug}.jpg" width="640" height="400" alt="" loading="lazy"></span>'
                       f'<b>{nombre}</b><span class="frase">{frase}</span></a></li>')
    return "".join(cuadros)


def pagina_portada(modulos: list[dict], proyectos: list[dict], casos: list[dict]) -> str:
    contenido = (PLANTILLAS / "portada.html").read_text(encoding="utf-8")
    historia = PLANTILLAS / "historia.json"
    capitulos = json.loads(historia.read_text(encoding="utf-8"))["capitulos"] if historia.exists() else []
    if not capitulos:  # sin historia no hay entrada que enseñar
        contenido = re.sub(r"<!-- historia -->.*?<!-- /historia -->\n", "", contenido, flags=re.S)
    pasos = [[c["id"], [int(s[:2]) for s in c["modulos"]]] for c in capitulos]
    contenido = (contenido.replace("{{modulos}}", str(len(modulos))).replace("{{mapa}}", mapa(modulos))
                 .replace("{{capitulos}}", str(len(capitulos))).replace("{{historia}}", html.escape(json.dumps(pasos))))
    contenido = contenido.replace("{{guiados}}", "".join(ficha_guiado(g, "guiados/", 3) for g in leer_guiados()))
    contenido = contenido.replace("{{casos}}", "".join(ficha_caso(c, "casos/") for c in casos if c["slug"] in CASOS_PORTADA)).replace("{{cuantos-casos}}", str(len(casos)))
    contenido = re.sub(r"\{\{dibujo: ([\w-]+)\}\}", lambda x: dibujo(x[1]), contenido)
    def construir(m):  # los que tienen versión guiada la enlazan debajo del laboratorio
        guiado = GUIADO_DE.get(m[2])
        return m[1] + (f'<p class="mas"><a class="boton" href="guiados/{guiado}.html">Constrúyelo paso a paso</a></p>' if guiado else "")
    contenido = re.sub(r'(<p class="mas"><a href="proyectos/([\w-]+)\.html">.*?</p>)', construir, contenido)
    contenido = contenido.replace("{{proyectos}}", str(len(proyectos))).replace("{{pared}}", pared(contenido))
    return armazon("ia desde dentro: aprende inteligencia artificial construyéndola",
                   f"{len(modulos)} módulos en español con explicaciones, laboratorios interactivos y código que se ejecuta en tu ordenador, sin claves ni servicios externos.",
                   contenido, actual="index.html", estilos=["labs", "portada", "mapa", *(["historia"] if capitulos else []), "guiado", "casos"], guiones=["js/portada.js", "js/guiados.js", "js/casos.js", "js/mapa.js", "js/visor.js"])


def temario_js(modulos: list[dict], casos: list[dict]) -> str:
    bloques = [[nombre, resumen, [[m["slug"], m["titulo"], m["pregunta"]] for m in modulos[a - 1:b]]]
               for nombre, resumen, a, b in temario()["bloques"]]
    return ("// Lo escribe herramientas/construir_web.py a partir de los README.\n"
            f"export const BLOQUES = {json.dumps(bloques, ensure_ascii=False, indent=1)};\n"
            f"export const PRACTICA = {json.dumps({m['slug']: [e['id'] for e in m['practica']] for m in modulos}, indent=1)};\n"
            f"export const CASOS = {json.dumps({m['slug']: x for m in modulos if (x := [[c['slug'], c['titulo']] for c in casos if c['datos']['modulo'] == m['slug']])}, ensure_ascii=False, indent=1)};\n"
            f"export const RUTAS = {json.dumps(temario()['rutas'], ensure_ascii=False, indent=1)};\n")


def datos_practica(modulos: list[dict]) -> dict[str, str]:
    """Los ejercicios que descarga editor.js. Los de otro idioma van con los demás datos, en docs/datos/."""
    carpeta, final = ("datos", "") if idiomas.actual == "es" else ("../datos", f".{idiomas.actual}")
    return {f"{carpeta}/practica/{m['slug'][:2]}{final}.json": practicas.datos(m["practica"], Pagina(f"modulos/{m['slug']}").en_linea)
            for m in modulos if m["practica"]} | {
            f"{carpeta}/practica/{n}{final}.json": practicas.datos(practicas.leer_practica(g, idiomas.actual), Pagina("guias").en_linea)
            for g, n in practicas.GUIAS.items()}


def paginas() -> dict[str, str]:
    """Todos los archivos que se generan, en el idioma que diga `idiomas.usar`."""
    modulos, proyectos, casos = leer_modulos(), leer_proyectos(), leer_casos()
    todas = {f"modulos/{m['slug']}.html": pagina_modulo(m, modulos, casos) for m in modulos}
    todas |= {f"guias/{g.stem}.html": pagina_guia(g) for g in sorted((RAIZ / "guias").glob("*.md")) if ".en" not in g.name}
    todas |= {f"proyectos/{q['slug']}.html": pagina_proyecto(q, proyectos) for q in proyectos}
    todas |= {"index.html": pagina_portada(modulos, proyectos, casos), "glosario.html": pagina_glosario(modulos),
              "laboratorios.html": pagina_laboratorios(modulos, proyectos), "js/temario.js": temario_js(modulos, casos)}
    todas |= datos_practica(modulos)
    historia = leer_historia()
    todas |= {c["url"]: pagina_capitulo(c, historia) for c in historia} | {"historia/index.html": pagina_historia(historia)}
    con_guia = leer_guiados()
    todas |= {f"guiados/{g['slug']}.html": pagina_guiado(g, con_guia) for g in con_guia} | {"guiados/index.html": pagina_guiados(con_guia)} | datos_guiados(con_guia)
    todas |= {f"casos/{c['slug']}.html": pagina_caso(c, casos, modulos) for c in casos} | {"casos/index.html": pagina_casos(casos)} | datos_casos(casos)
    if idiomas.actual == "es":  # los datos se comparten entre idiomas
        todas["datos/historia-piezas.json"] = piezas_historia(historia)
    else:
        todas |= idiomas.guiones() | idiomas.datos()
    return {nombre: idiomas.terminar(nombre, texto, set(todas)) for nombre, texto in todas.items()}


def actualizar_readme(ruta: Path):
    """Las tablas de módulos y proyectos del README de la portada de GitHub."""
    modulos, proyectos = leer_modulos(), leer_proyectos()
    def enlace(carpeta, slug):
        return idiomas.fuente(RAIZ / carpeta / slug / "README.md").relative_to(RAIZ).as_posix()
    trozos = []
    for nombre, resumen, a, b in temario()["bloques"]:
        filas = "\n".join(f'| {m["n"]} | [{m["titulo"]}]({enlace("modulos", m["slug"])}) | {m["pregunta"]} |' for m in modulos[a - 1:b])
        trozos.append(f"### {nombre}\n\n{resumen}\n\n{idiomas.traducir('| | Módulo | Pregunta |')}\n|---|---|---|\n{filas}\n")
    tabla_modulos = "\n".join(trozos)
    filas = "\n".join(f'| [{q["titulo"]}]({enlace("proyectos", q["slug"])}) | {q["entradilla"]} |' for q in proyectos)
    tabla_proyectos = f"{idiomas.traducir('| Proyecto | Qué hace |')}\n|---|---|\n{filas}"
    texto = ruta.read_text(encoding="utf-8")
    texto = re.sub(r"(<!-- temario -->\n).*?(<!-- /temario -->)", lambda m: f"{m[1]}\n{tabla_modulos}\n{m[2]}", texto, flags=re.S)
    texto = re.sub(r"(<!-- proyectos -->\n).*?(<!-- /proyectos -->)", lambda m: f"{m[1]}\n{tabla_proyectos}\n\n{m[2]}", texto, flags=re.S)
    ruta.write_text(texto, encoding="utf-8", newline="\n")


def main():
    for idioma, carpeta in (("es", DOCS), ("en", DOCS / "en")):
        idiomas.usar(idioma)
        todas = paginas()
        if idioma == "en" and "--faltan" in sys.argv:
            print("\n".join(idiomas.faltan(todas)))
        for nombre, texto in todas.items():
            destino = carpeta / nombre
            destino.parent.mkdir(parents=True, exist_ok=True)
            destino.write_text(texto, encoding="utf-8", newline="\n")
        readme = idiomas.fuente(RAIZ / "README.md")
        if idioma == "es" or readme.name != "README.md":
            actualizar_readme(readme)
        print(f"{sum(n.endswith('.html') for n in todas)} páginas en {carpeta.relative_to(RAIZ).as_posix()}/")
    (DOCS / ".nojekyll").write_text("", encoding="utf-8")
    idiomas.usar("es")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
