"""Los casos: lee las carpetas de `casos/` y las prepara para la web.

Cada carpeta tiene:

    README.md    el aviso, qué hay que arreglar y la explicación, entre marcas <!-- aviso -->, <!-- arreglo --> y <!-- explicacion -->
    caso.py      CASO: las pistas, los sospechosos, el culpable, el código roto, el arreglado y sus comprobaciones
    motor.py     la IA y sus datos; llama a la función que está rota
    escena.py    `sintoma(opcion)`, que enseña cómo falla, y una función `pista_<id>(opcion)` por pista
    en.json      la traducción: {"trozo en español": "trozo en inglés"}

Los *.json de datos que haya al lado de motor.py se le dan ya leídos, en una variable con su nombre en mayúsculas.
Las pistas salen de ejecutar la IA rota, no se escriben a mano. Después de tocar un caso:

    python herramientas/sala_de_casos.py            # todos
    python herramientas/sala_de_casos.py memoriza   # los que lleven eso en el nombre
"""

from __future__ import annotations

import json
import runpy
import sys
from functools import lru_cache
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
CARPETA = RAIZ / "casos"
SALIDA = RAIZ / "docs" / "datos" / "casos"
# De fácil a difícil dentro de cada grupo.
GRUPOS = json.loads((CARPETA / "orden.json").read_text(encoding="utf-8"))
ORDEN = [slug for g in GRUPOS for slug in g["casos"]]
PRUEBAS = 3  # las que se pueden pedir antes de acusar a nadie


@lru_cache(None)
def _diccionario(slug: str, idioma: str) -> tuple:
    textos: dict = {}
    for ruta in (CARPETA / f"{idioma}.json", CARPETA / slug / f"{idioma}.json"):
        textos |= json.loads(ruta.read_text(encoding="utf-8")) if ruta.exists() else {}
    return tuple(sorted(textos.items(), key=lambda x: -len(x[0])))  # los trozos largos, antes


def traducir(slug: str, dato, idioma: str):
    if isinstance(dato, str):
        textos = _diccionario(slug, idioma)
        if entero := dict(textos).get("=" + dato):  # "=el" solo cambia los textos que son justo eso
            return entero
        for es, otro in textos:
            dato = dato if es.startswith("=") else dato.replace(es, otro)
        return dato
    if isinstance(dato, dict):
        return {k: traducir(slug, v, idioma) for k, v in dato.items()}
    return [traducir(slug, x, idioma) for x in dato] if isinstance(dato, (list, tuple)) else dato


def leer(slug: str, idioma: str = "es") -> dict:
    """El caso entero, sin los textos del README."""
    carpeta = CARPETA / slug
    texto = lambda ruta: ruta.read_text(encoding="utf-8").strip("\n")  # noqa: E731
    c = runpy.run_path(str(carpeta / "caso.py"))["CASO"]
    motor = texto(carpeta / "motor.py")
    for datos in sorted(carpeta.glob("*.json")):
        if datos.stem != "en":
            motor = f"{datos.stem.upper()} = {json.loads(texto(datos))!r}\n{motor}"
    c = {**c, **{k: c[k].strip("\n") for k in ("inicial", "solucion")}, "motor": motor,
         "escena": texto(CARPETA / "comun.py") + "\n\n\n" + texto(carpeta / "escena.py")}
    fijo = {k: c[k] for k in ("modulo", "culpable", "dificultad")}
    return {**(c if idioma == "es" else traducir(slug, c, idioma)), **fijo, "slug": slug}


def previo(c: dict) -> str:
    return "\n\n\n".join(["import numpy as np", c["motor"], c["escena"]])


def montar(c: dict, codigo: str | None = None) -> dict:
    """La IA en marcha, con el código roto o con el que se le dé."""
    espacio: dict = {"__name__": "__practica__"}
    exec(previo(c) + "\n\n\n" + (codigo or c["inicial"]), espacio)
    return espacio


def opciones(cosa: dict) -> list:
    return cosa.get("opciones") or [None]


def muestra(c: dict) -> dict:
    """Lo que se ve al abrir el caso y al pedir cada pista: una vista por opción."""
    ia = montar(c)
    return {"sintoma": [ia["sintoma"](o) for o in opciones(c["sintoma"])],
            "pistas": {p["id"]: [ia["pista_" + p["id"]](o) for o in opciones(p)] for p in c["pistas"]}}


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    for slug in ORDEN:
        if sys.argv[1:] and not any(x in slug for x in sys.argv[1:]):
            continue
        for idioma, final in (("es", ""), ("en", ".en")):
            ruta = SALIDA / f"{slug}-muestra{final}.json"
            ruta.write_text(json.dumps(muestra(leer(slug, idioma)), ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
            print(f"{ruta.relative_to(RAIZ).as_posix()}  {ruta.stat().st_size // 1024} KB")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
