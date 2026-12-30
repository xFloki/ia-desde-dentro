"""Las imágenes de la portada del repositorio en GitHub (docs/readme/).

GitHub no deja poner estilos ni JavaScript en un README, pero sí imágenes SVG con su propia
animación CSS. La cabecera enseña al GPT del módulo 7 escribiendo letra a letra: el texto y
las probabilidades salen de ejecutar el modelo de verdad, con una semilla fija.

    python herramientas/imagenes_readme.py
"""

import base64
import json
import re
import sys
from html import escape
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "modulos" / "07-transformer"))
sys.path.insert(0, str(RAIZ / "modulos" / "08-generacion"))
from muestreo import filtrar  # noqa: E402
from transformer import GPT  # noqa: E402

SALIDA = RAIZ / "docs" / "readme"
FUENTES = RAIZ / "docs" / "estilo" / "fuentes"
AMARILLO, NOCHE, TINTA, SUAVE, LINEA = "#FFCB1F", "#121A33", "#16213D", "#AEBAD6", "#34426B"

TEXTOS = {
    "es": {
        "titulo": "IA desde dentro",
        "lema": ["Aprende inteligencia artificial", "construyéndola, pieza a pieza."],
        "datos": "33 módulos, 18 proyectos y una web donde tocarlo todo",
        "ventana": "GPT del curso, entrenado con el Quijote",
        "siguiente": "¿Qué letra va ahora?",
        "botones": {"web": "Abrir la web", "empezar": "Empezar el curso", "historia": "Modo historia"},
    },
    "en": {
        "titulo": "AI from the inside",
        "lema": ["Learn artificial intelligence", "by building it, piece by piece."],
        "datos": "33 modules, 18 projects and a website to play with it all",
        "ventana": "The course's GPT, trained on Don Quixote",
        "siguiente": "Which letter comes next?",
        "botones": {"web": "Open the website", "empezar": "Start the course", "historia": "Story mode"},
    },
}


def fuente(nombre: str, archivo: str, peso: str) -> str:
    datos = base64.b64encode((FUENTES / archivo).read_bytes()).decode()
    return f"@font-face{{font-family:{nombre};src:url(data:font/woff2;base64,{datos}) format('woff2');font-weight:{peso}}}"


def muestra(inicio="Respondió Sancho", n=39, semilla=3, temperatura=0.8):
    """Cada paso: la letra elegida y las cuatro más probables con su probabilidad."""
    modelo, vocab = GPT.cargar(RAIZ / "datos" / "gpt-quijote.npz")
    rng = np.random.default_rng(semilla)
    ids, pasos = list(vocab.codificar(inicio)), []
    for _ in range(n):
        p = filtrar(modelo(np.array([ids[-modelo.contexto:]])).datos[0, -1], temperatura=temperatura)
        elegida = int(rng.choice(len(p), p=p))
        pasos.append((vocab.letras[elegida], [(vocab.letras[j], float(p[j])) for j in np.argsort(-p)[:4]]))
        ids.append(elegida)
    return inicio, pasos


def partir(texto: str, ancho: int) -> list[str]:
    """Corta en líneas de como mucho `ancho` letras, por los espacios."""
    lineas, linea = [], ""
    for palabra in texto.split(" "):
        prueba = f"{linea} {palabra}" if linea else palabra
        if len(prueba) > ancho and linea:
            lineas.append(linea + " ")
            linea = palabra
        else:
            linea = prueba
    return lineas + [linea]


def cabecera(idioma: str, inicio: str, pasos) -> str:
    t = TEXTOS[idioma]
    paso, final = 0.3, 4.0
    total = paso * len(pasos) + final
    vx, vy, vw, vh = 676, 44, 560, 392  # la ventana oscura
    letra = 17.4  # ancho de una letra de Spline Sans Mono a 29px
    cuadros = []
    for k in range(len(pasos) + 1):
        escrito = inicio + "".join(c for c, _ in pasos[:k])
        lineas = partir(escrito, 28)
        y0 = vy + 112
        partes = []
        for i, linea in enumerate(lineas):
            n_inicio = max(0, min(len(linea), len(inicio) - sum(len(x) for x in lineas[:i])))
            viejo, nuevo = escape(linea[:n_inicio]), escape(linea[n_inicio:])
            partes.append(f'<text x="{vx + 36}" y="{y0 + i * 46}" class="m"><tspan class="ini">{viejo}</tspan>{nuevo}</text>')
        ultima = lineas[-1]
        cx = vx + 36 + len(ultima) * letra
        cy = y0 + (len(lineas) - 1) * 46
        partes.append(f'<rect x="{cx + 2:.1f}" y="{cy - 24}" width="15" height="30" fill="{AMARILLO}"/>')
        if k < len(pasos):
            elegida, top = pasos[k]
            by = vy + vh - 150
            for j, (c, p) in enumerate(top):
                y = by + j * 30
                cifra = "<1%" if p < 0.005 else f"{p:.0%}"
                ver = "␣" if c == " " else "↵" if c == "\n" else c
                color = AMARILLO if c == elegida else "#5B6A93"
                partes.append(f'<text x="{vx + 36}" y="{y + 15}" class="b" fill="{color}">{escape(ver)}</text>')
                partes.append(f'<rect x="{vx + 70}" y="{y}" width="{max(3, p * 360):.1f}" height="20" rx="3" fill="{color}"/>')
                partes.append(f'<text x="{vx + 80 + max(3, p * 360):.1f}" y="{y + 15}" class="b" fill="{color}">{escape(cifra)}</text>')
        dur = final if k == len(pasos) else paso
        clase = "fin" if k == len(pasos) else "f"
        cuadros.append(f'<g class="{clase}" style="animation-delay:{k * paso:.2f}s;--d:{dur}">{"".join(partes)}</g>')
    corte = paso / total * 100
    estilo = f"""{fuente("G", "gabarito-latin-wght-normal.woff2", "400 900")}
{fuente("A", "andada-pro-latin-wght-normal.woff2", "400 840")}
{fuente("M", "spline-sans-mono-latin-wght-normal.woff2", "300 700")}
.f,.fin{{opacity:0;animation:{total:.2f}s step-end infinite}}
.f{{animation-name:ver}}.fin{{animation-name:verfin}}
@keyframes ver{{0%{{opacity:1}}{corte:.3f}%{{opacity:0}}100%{{opacity:0}}}}
@keyframes verfin{{0%{{opacity:1}}{100 - 0.01:.2f}%{{opacity:1}}100%{{opacity:0}}}}
@media (prefers-reduced-motion:reduce){{.f{{animation:none;opacity:0}}.fin{{animation:none;opacity:1}}}}
.m{{font:500 29px M;fill:#EEF2FC;white-space:pre}}.ini{{fill:{SUAVE}}}.b{{font:600 17px M}}"""
    lema = "".join(f'<text x="64" y="{262 + i * 44}" style="font:400 33px A" fill="{TINTA}">{escape(x)}</text>' for i, x in enumerate(t["lema"]))
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 480" width="1280" height="480" role="img" aria-label="{escape(t['titulo'])}. {escape(' '.join(t['lema']))}">
<style>{estilo}</style>
<rect width="1280" height="480" rx="16" fill="{AMARILLO}"/>
<g transform="translate(64 58) scale(1.5)"><rect width="32" height="32" rx="5" fill="{TINTA}"/><path fill="{AMARILLO}" d="M5 6h22v5H5zM5 13.5h14v5H5zM5 21h7v5H5z"/></g>
<text x="64" y="196" style="font:800 78px G;letter-spacing:-1.5px" fill="{TINTA}">{escape(t['titulo'])}</text>
{lema}
<text x="64" y="408" style="font:600 21px G" fill="{TINTA}">{escape(t['datos'])}</text>
<rect x="{vx}" y="{vy}" width="{vw}" height="{vh}" rx="10" fill="{NOCHE}"/>
<text x="{vx + 36}" y="{vy + 46}" style="font:500 16px M" fill="{SUAVE}">{escape(t['ventana'])}</text>
<line x1="{vx + 36}" x2="{vx + vw - 36}" y1="{vy + 66}" y2="{vy + 66}" stroke="{LINEA}" stroke-width="1.5"/>
<text x="{vx + 36}" y="{vy + vh - 168}" style="font:500 16px M" fill="{SUAVE}">{escape(t['siguiente'])}</text>
{"".join(cuadros)}
</svg>
"""


def boton(texto: str, principal: bool) -> str:
    ancho = int(len(texto) * 12.6 + 64)
    fondo, tinta, borde = (AMARILLO, TINTA, AMARILLO) if principal else (NOCHE, "#EEF2FC", NOCHE)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ancho} 56" width="{ancho}" height="56" role="img" aria-label="{escape(texto)}">
<style>{fuente("G", "gabarito-latin-wght-normal.woff2", "400 900")}</style>
<rect x="1" y="1" width="{ancho - 2}" height="54" rx="9" fill="{fondo}" stroke="{borde}" stroke-width="2"/>
<text x="{ancho / 2}" y="36" text-anchor="middle" style="font:700 22px G" fill="{tinta}">{escape(texto)}</text>
</svg>
"""


WEB = "https://xfloki.github.io/ia-desde-dentro/"
LISTA = RAIZ / "herramientas" / "web" / "readme.json"
CARPETAS = {
    "es": {
        "proyectos": ("Proyectos", "Dieciocho programas completos que juntan varios módulos. Pulsa el dibujo para probarlo en la web, "
                      "sin instalar nada, o el nombre para ver su código y cómo funciona."),
        "modulos": ("Módulos", "Los 33 módulos del curso, en siete bloques. Cada uno responde a una pregunta y tiene su explicación, "
                    "sus programas, una animación, un laboratorio y ejercicios que se corrigen solos en la web."),
        "volver": "Volver al inicio",
    },
    "en": {
        "proyectos": ("Projects", "Eighteen complete programs that bring several modules together. Click the picture to try it on the "
                      "website, with nothing to install, or the name to see its code and how it works."),
        "modulos": ("Modules", "The 33 modules of the course, in seven blocks. Each one answers a question and has its explanation, its "
                    "programs, an animation, a lab and exercises that mark themselves on the website."),
        "volver": "Back to the start",
    },
}


def leer(ruta: Path) -> str:
    return ruta.read_text(encoding="utf-8")


def frases() -> list:
    return json.loads(leer(LISTA))["proyectos"]


def titulo_proyecto(slug: str, idioma: str) -> str:
    readme = "README.md" if idioma == "es" else "README.en.md"
    return leer(RAIZ / "proyectos" / slug / readme).split("\n", 1)[0].lstrip("# ").strip()


def galeria(idioma: str, por_fila: int = 2, raiz: str = "") -> str:
    """La rejilla de proyectos: GIF que lleva a probarlo en la web, nombre que lleva al código.

    `raiz` es el camino desde el README que la contiene hasta la raíz del repositorio."""
    web = WEB + ("" if idioma == "es" else "en/")
    readme = "README.md" if idioma == "es" else "README.en.md"
    celdas = []
    for slug, es, en in frases():
        titulo, frase = titulo_proyecto(slug, idioma), es if idioma == "es" else en
        celdas.append(f'<td width="50%" valign="top"><a href="{web}proyectos/{slug}.html"><img src="{raiz}docs/readme/proyectos/{slug}.gif" '
                      f'width="100%" alt="{escape(titulo)}: {escape(frase)}"></a><br><b><a href="{raiz}proyectos/{slug}/{readme}">{escape(titulo)}</a></b>'
                      f'<br>{escape(frase)}</td>')
    # Una tabla por fila: GitHub pinta de gris las filas pares de cada tabla.
    return "\n".join("<table><tr>\n" + "\n".join(celdas[i:i + por_fila]) + "\n</tr></table>" for i in range(0, len(celdas), por_fila))


def con_galeria(texto: str, idioma: str) -> str:
    tabla = galeria(idioma).replace("\\", "\\\\")
    return re.sub(r"(<!-- galeria -->\n).*?(<!-- /galeria -->)", rf"\g<1>{tabla}\n\g<2>", texto, flags=re.S)


def con_gif(texto: str, slug: str, idioma: str) -> str:
    """El GIF del proyecto, tras la entradilla de su README. La web lo quita: allí está el laboratorio."""
    web = WEB + ("" if idioma == "es" else "en/")
    frase = {s: (es, en) for s, es, en in frases()}[slug][0 if idioma == "es" else 1]
    bloque = (f'<!-- gif -->\n<a href="{web}proyectos/{slug}.html"><img src="../../docs/readme/proyectos/{slug}.gif" width="640" '
              f'alt="{escape(titulo_proyecto(slug, idioma))}: {escape(frase)}"></a>\n<!-- /gif -->')
    texto = re.sub(r"\n*<!-- gif -->.*?<!-- /gif -->\n*", "\n\n", texto, flags=re.S)
    titulo, resto = texto.split("\n", 1)
    entradilla, _, cuerpo = resto.strip().partition("\n\n")
    return f"{titulo}\n\n{entradilla}\n\n{bloque}\n\n{cuerpo}\n"


def carpeta_proyectos(idioma: str) -> str:
    t = CARPETAS[idioma]
    titulo, texto = t["proyectos"]
    inicio = "../README.md" if idioma == "es" else "../README.en.md"
    return f"# {titulo}\n\n{texto}\n\n{galeria(idioma, raiz='../').replace('../proyectos/', '')}\n\n[{t['volver']}]({inicio})\n"


def carpeta_modulos(idioma: str) -> str:
    """Lo mismo que el temario de la portada, con los enlaces vistos desde modulos/."""
    t = CARPETAS[idioma]
    titulo, texto = t["modulos"]
    portada = leer(RAIZ / ("README.md" if idioma == "es" else "README.en.md"))
    temario = re.search(r"<!-- temario -->\n(.*?)<!-- /temario -->", portada, re.S)[1].strip().replace("](modulos/", "](")
    mapa = "docs/diagramas" if idioma == "es" else "docs/en/diagramas"
    inicio = "../README.md" if idioma == "es" else "../README.en.md"
    imagen = (f'<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="../{mapa}/00-mapa-del-curso-oscuro.svg">\n'
              f'  <img alt="{titulo}" src="../{mapa}/00-mapa-del-curso-claro.svg" width="100%">\n</picture>')
    return f"# {titulo}\n\n{texto}\n\n{imagen}\n\n{temario}\n\n[{t['volver']}]({inicio})\n"


def textos() -> dict[Path, str]:
    """Todos los Markdown que escribe este programa, con lo que deben contener."""
    salida = {}
    for idioma, sufijo in (("es", ""), ("en", ".en")):
        portada = RAIZ / f"README{sufijo}.md"
        salida[portada] = con_galeria(leer(portada), idioma)
        salida[RAIZ / "proyectos" / f"README{sufijo}.md"] = carpeta_proyectos(idioma)
        salida[RAIZ / "modulos" / f"README{sufijo}.md"] = carpeta_modulos(idioma)
        for slug, *_ in frases():
            ruta = RAIZ / "proyectos" / slug / f"README{sufijo}.md"
            salida[ruta] = con_gif(leer(ruta), slug, idioma)
    return salida


def main():
    for ruta, texto in textos().items():
        ruta.write_text(texto, encoding="utf-8", newline="\n")
    SALIDA.mkdir(parents=True, exist_ok=True)
    inicio, pasos = muestra()
    for idioma, t in TEXTOS.items():
        sufijo = "" if idioma == "es" else "-en"
        (SALIDA / f"cabecera{sufijo}.svg").write_text(cabecera(idioma, inicio, pasos), encoding="utf-8", newline="\n")
        for nombre, texto in t["botones"].items():
            (SALIDA / f"boton-{nombre}{sufijo}.svg").write_text(boton(texto, nombre == "web"), encoding="utf-8", newline="\n")
    print("escrito:", inicio + "".join(c for c, _ in pasos))


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
