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
    web = json.loads((RAIZ / "herramientas" / "web" / "en" / "web.json").read_text(encoding="utf-8"))
    en_ingles = {r.parent.name: r.read_text(encoding="utf-8").split("\n", 1)[0].split(" · ")[1] for r in (RAIZ / "modulos").glob("*/README.en.md")}
    examen, base = notas(), montar(2)
    total = len(base["EXAMEN"])
    completo = montar()
    inspeccion = sum(bien for *_, bien in completo["corregir_examen"](completo["INSPECCION"]))
    valores = {str(i): f"{n} de {total}" for i, n in enumerate(examen, 1)} | {"inspeccion": str(inspeccion)}

    filas, filas_en = [], []
    for i, (c, n) in enumerate(zip(ficha, examen), 1):
        carpeta = c["url"].removeprefix("historia/").removesuffix(".html")
        enlaces = ", ".join(f"[{modulos[m][2]}](../modulos/{m}/README.md)" for m in c["modulos"])
        filas.append(f"| {i} | [{c['titulo']}]({carpeta}/README.md) | {c['pieza']} | {enlaces} | {n} de {total} |")
        titulo, *_ = (RAIZ / "historia" / carpeta / "README.en.md").read_text(encoding="utf-8").split("\n", 1)
        enlaces = ", ".join(f"[{en_ingles[m]}](../modulos/{m}/README.en.md)" for m in c["modulos"])
        filas_en.append(f"| {i} | [{titulo.split(' · ')[1]}]({carpeta}/README.en.md) | {web[c['pieza']]} | {enlaces} | {n} out of {total} |")
    tabla = "| | Capítulo | Pieza | Módulos | Examen |\n|---|---|---|---|---|\n" + "\n".join(filas)
    tabla_en = "| | Chapter | Part | Modules | Exam |\n|---|---|---|---|---|\n" + "\n".join(filas_en)

    salida = {}
    for ruta in sorted((RAIZ / "historia").glob("**/README.md")):
        t = MARCA.sub(lambda m: m[1] + valores[m[2]] + m[3], ruta.read_text(encoding="utf-8"))
        t = re.sub(r"(<!-- capitulos -->\n).*?(<!-- /capitulos -->)", lambda m: f"{m[1]}\n{tabla}\n\n{m[2]}", t, flags=re.S)
        salida[ruta] = t
    for ruta in sorted((RAIZ / "historia").glob("**/README.en.md")):
        t = MARCA.sub(lambda m: m[1] + valores[m[2]].replace(" de ", " out of ") + m[3], ruta.read_text(encoding="utf-8"))
        salida[ruta] = re.sub(r"(<!-- capitulos -->\n).*?(<!-- /capitulos -->)", lambda m: f"{m[1]}\n{tabla_en}\n\n{m[2]}", t, flags=re.S)
    return salida


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    for ruta, texto in textos().items():
        ruta.write_text(texto, encoding="utf-8", newline="\n")
    print("Notas al día")
