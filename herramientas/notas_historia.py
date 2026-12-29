"""Escribe en los README de historia/ las notas que saca el asistente en cada capítulo.

    python herramientas/notas_historia.py

Los números van entre marcas <!-- nota: 4 --> y <!-- /nota -->, y la tabla del índice, entre
<!-- capitulos -->. Una prueba comprueba que siguen siendo los que salen del programa.
"""

import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "historia"))
from asistente import montar, notas  # noqa: E402

MARCA = re.compile(r"(<!-- nota: (\w+) -->).*?(<!-- /nota -->)")


def textos():
    """{ruta: texto} con las notas de ahora."""
    ficha = json.loads((RAIZ / "herramientas" / "web" / "historia.json").read_text(encoding="utf-8"))["capitulos"]
    modulos = {r.parent.name: re.match(r"# (\d+) · (.+)", r.read_text(encoding="utf-8")) for r in (RAIZ / "modulos").glob("*/README.md")}
    examen, base = notas(), montar(2)
    total = len(base["EXAMEN"])
    completo = montar()
    inspeccion = sum(bien for *_, bien in completo["corregir_examen"](completo["INSPECCION"]))
    valores = {str(i): f"{n} de {total}" for i, n in enumerate(examen, 1)} | {"inspeccion": str(inspeccion)}

    filas = []
    for i, (c, n) in enumerate(zip(ficha, examen), 1):
        carpeta = c["url"].removeprefix("historia/").removesuffix(".html")
        enlaces = ", ".join(f"[{modulos[m][2]}](../modulos/{m}/README.md)" for m in c["modulos"])
        filas.append(f"| {i} | [{c['titulo']}]({carpeta}/README.md) | {c['pieza']} | {enlaces} | {n} de {total} |")
    tabla = "| | Capítulo | Pieza | Módulos | Examen |\n|---|---|---|---|---|\n" + "\n".join(filas)

    salida = {}
    for ruta in sorted((RAIZ / "historia").glob("**/README.md")):
        t = MARCA.sub(lambda m: m[1] + valores[m[2]] + m[3], ruta.read_text(encoding="utf-8"))
        t = re.sub(r"(<!-- capitulos -->\n).*?(<!-- /capitulos -->)", lambda m: f"{m[1]}\n{tabla}\n\n{m[2]}", t, flags=re.S)
        salida[ruta] = t
    return salida


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    for ruta, texto in textos().items():
        ruta.write_text(texto, encoding="utf-8", newline="\n")
    print("Notas al día")
