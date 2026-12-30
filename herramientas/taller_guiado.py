"""Los proyectos guiados: lee las carpetas de `guiados/` y los prepara para la web.

Cada carpeta tiene:

    README.md    la explicación; cada paso empieza en un título «## N. ...» y lleva la marca <!-- paso: id -->
    pasos.py     lista PASOS: código inicial, solución, pista, comprobaciones y mandos del escenario
    motor.py     lo que se da hecho; llama a las funciones que escribe quien aprende
    escena.py    qué se ve en el escenario en cada paso
    final.py     el programa que queda al terminar, junto con motor.py y las funciones escritas
    en.json      la traducción: {"trozo en español": "trozo en inglés"}

    python herramientas/taller_guiado.py     # vuelve a calcular la imagen con la que se abre cada paso
"""

from __future__ import annotations

import json
import re
import runpy
import sys
from functools import lru_cache
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
CARPETA = RAIZ / "guiados"
MUESTRAS = RAIZ / "docs" / "datos" / "guiados"
ORDEN = ("serpiente", "cuatro-en-raya", "paleta", "lector-de-cifras")


@lru_cache(None)
def _diccionario(slug: str, idioma: str) -> tuple:
    ruta = CARPETA / slug / f"{idioma}.json"
    textos = json.loads(ruta.read_text(encoding="utf-8")) if ruta.exists() else {}
    return tuple(sorted(textos.items(), key=lambda x: -len(x[0])))  # los trozos largos, antes


def traducir(slug: str, dato, idioma: str):
    if isinstance(dato, str):
        for es, otro in _diccionario(slug, idioma):
            dato = dato.replace(es, otro)
        return dato
    if isinstance(dato, dict):
        return {k: traducir(slug, v, idioma) for k, v in dato.items()}
    return [traducir(slug, x, idioma) for x in dato] if isinstance(dato, (list, tuple)) else dato


def leer(slug: str, idioma: str = "es") -> dict:
    """El proyecto entero, sin los textos del README."""
    carpeta = CARPETA / slug
    texto = lambda ruta: ruta.read_text(encoding="utf-8").strip("\n")  # noqa: E731
    pasos = [{**p, **{c: p[c].strip("\n") for c in ("inicial", "solucion", "pista")}, "mandos": p.get("mandos", [])}
             for p in runpy.run_path(str(carpeta / "pasos.py"))["PASOS"]]
    motor = texto(carpeta / "motor.py")
    for datos in sorted(carpeta.glob("*.txt")):  # los datos van dentro del programa, para que sea un solo archivo
        motor = f'{datos.stem.upper()} = "{texto(datos)}"\n{motor}'
    # final.py empieza con un aviso para quien lo abra suelto; en el programa entero sobra.
    final = re.sub(r"\A(#.*\n)+\n*", "", texto(carpeta / "final.py"))
    proyecto = dict(motor=motor, escena=texto(CARPETA / "comun.py") + "\n\n\n" + texto(carpeta / "escena.py"),
                    final=final, pasos=pasos)
    return {"slug": slug, **(proyecto if idioma == "es" else traducir(slug, proyecto, idioma))}


def previo(p: dict, n: int, piezas: list[str] | None = None) -> str:
    """Todo lo que hay delante del código del paso n (desde 1). Sin `piezas`, usa las soluciones."""
    piezas = [x["solucion"] for x in p["pasos"][:n - 1]] if piezas is None else piezas
    return "\n\n\n".join(["import numpy as np", p["motor"], *piezas, p["escena"]])


def programa(p: dict) -> str:
    """El archivo que se descarga al terminar."""
    return "\n\n\n".join([p["motor"], *(x["solucion"] for x in p["pasos"]), p["final"]]) + "\n"


def mandos_de(paso: dict) -> dict:
    return {m["id"]: m["valor"] for m in paso["mandos"] if "valor" in m}


def representar(p: dict, n: int, acciones=(None,), codigo: str | None = None, mandos: dict | None = None) -> dict:
    """Lo que se ve en el paso n después de esas acciones."""
    espacio: dict = {"__name__": "__practica__"}
    exec(previo(p, n) + "\n\n\n" + (codigo or p["pasos"][n - 1]["solucion"]), espacio)
    visto, estado = {}, None
    for accion in acciones:
        texto = espacio["escena_json"](n, json.dumps({**mandos_de(p["pasos"][n - 1]), **(mandos or {})}), json.dumps(accion), json.dumps(estado))
        visto = json.loads(texto)
        estado = visto.pop("estado", None)
    return visto


def muestra(p: dict) -> dict:
    """La imagen con la que se abre cada paso, antes de descargar Python: lo que hace la solución."""
    return {x["id"]: representar(p, n, x.get("muestra", (None,))) for n, x in enumerate(p["pasos"], 1)}


def main():
    MUESTRAS.mkdir(parents=True, exist_ok=True)
    for idioma, final in (("es", ""), ("en", ".en")):
        for slug in ORDEN:
            ruta = MUESTRAS / f"{slug}-muestra{final}.json"
            ruta.write_text(json.dumps(muestra(leer(slug, idioma)), ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
            print(f"{ruta.relative_to(RAIZ).as_posix()}  {ruta.stat().st_size // 1024} KB")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
