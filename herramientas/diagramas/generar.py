"""Genera los SVG (claro y oscuro), los fragmentos para los README y el índice.

    python herramientas/diagramas/generar.py [carpeta_de_salida]

La versión inglesa sale en docs/en/diagramas (o en «en», dentro de la carpeta de salida), con los textos de
en.json, que es un diccionario «español: inglés». Un texto que no esté ahí sale en español.
"""
import json
import sys
from html import escape
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import lienzo
import parte1
import parte2
import parte3
import parte4
import parte5
import parte6

D = dict(sorted({**parte1.D, **parte2.D, **parte3.D, **parte4.D, **parte5.D, **parte6.D}.items(), key=lambda d: d[0][:2]))


def fragmento(ident, desc, base="../../docs/diagramas"):
    if ident.startswith("00-"): base = "docs/diagramas"
    return (f'<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="{base}/{ident}-oscuro.svg">\n'
            f'  <img alt="{escape(desc)}" src="{base}/{ident}-claro.svg" width="640">\n</picture>')


def ingles(salida):
    salida.mkdir(parents=True, exist_ok=True)
    lienzo.TRADUCE.update(json.loads(Path(__file__).with_name("en.json").read_text(encoding="utf-8")))
    for ident, (_, f) in D.items():
        L = f()
        for tema in ("claro", "oscuro"):
            (salida / f"{ident}-{tema}.svg").write_text(L.svg(tema, ident), encoding="utf-8")
    lienzo.TRADUCE.clear()


def main(salida):
    salida.mkdir(parents=True, exist_ok=True)
    frag = ["# Fragmentos para los README", "", "Pega cada bloque tal cual. Las rutas son relativas al README de cada módulo.", ""]
    ind = ["# Índice de diagramas", "", "| Módulo | Diagrama | Título | Texto alternativo |", "|---|---|---|---|"]
    for ident, (modulo, f) in D.items():
        L = f()
        for tema in ("claro", "oscuro"):
            (salida / f"{ident}-{tema}.svg").write_text(L.svg(tema, ident), encoding="utf-8")
        frag += [f"## {modulo} · {L.titulo}", "", "```html", fragmento(ident, L.desc), "```", ""]
        ind.append(f"| {modulo} | `{ident}` | {L.titulo} | {L.desc} |")
    (salida / "fragmentos.md").write_text("\n".join(frag), encoding="utf-8")
    (salida / "indice.md").write_text("\n".join(ind) + "\n", encoding="utf-8")
    ingles(salida.parent / "en" / "diagramas" if salida.name == "diagramas" else salida / "en")
    print(f"{len(D)} diagramas, {2 * len(D)} SVG en {salida}, y otros tantos en inglés")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main(Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parents[2] / "docs" / "diagramas")
