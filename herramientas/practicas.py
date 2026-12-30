"""Los ejercicios que se corrigen solos: lee los `practica.py` de los módulos y los prepara para la web."""

from __future__ import annotations

import html
import json
import runpy
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
CAMPOS = ("enunciado", "pista", "inicial", "solucion")
PRESENTACION = ("Escribe el código aquí mismo: no hay que instalar nada. «Ejecutar» lo pone en marcha y «Comprobar» lo "
                "corrige. Python se descarga la primera vez que pulsas.")


GUIAS = {"clasificar": "00"}  # las guías con ejercicios, y el número con que se guardan


def leer_practica(slug: str, idioma: str = "es") -> list[dict]:
    """Los ejercicios de un módulo, con su identificador completo: «05/coseno». Los de una guía están en
    `guias/nombre.practica.py`.

    La traducción va al lado, en `practica.en.json`: {"coseno": {"titulo": …, "enunciado": …, "pista": …, "pruebas": […]}}.
    `pruebas` lleva solo los textos, en el mismo orden. Lo que falte sale en español.
    """
    ruta = RAIZ / "guias" / f"{slug}.practica.py" if slug in GUIAS else RAIZ / "modulos" / slug / "practica.py"
    if not ruta.exists():
        return []
    ejercicios = runpy.run_path(str(ruta))["EJERCICIOS"]
    otro = ruta.with_name(f"{ruta.stem}.{idioma}.json")
    traducido = json.loads(otro.read_text(encoding="utf-8")) if otro.exists() else {}
    lista = []
    for e in ejercicios:
        t = {**e, **traducido.get(e["id"], {})}
        textos = traducido.get(e["id"], {}).get("pruebas", [texto for texto, _ in e["pruebas"]])
        t["pruebas"] = [[texto, codigo] for texto, (_, codigo) in zip(textos, e["pruebas"], strict=True)]
        lista.append({**t, **{c: t[c].strip("\n") for c in CAMPOS}, "id": f'{GUIAS.get(slug, slug[:2])}/{e["id"]}'})
    return lista


def apartado(ejercicios: list[dict], guardar) -> str:
    """El apartado «Practica», en Markdown. `guardar` protege el hueco donde editor.js pone el editor."""
    if not ejercicios:
        return ""
    trozos = [f"## Practica\n\n{PRESENTACION}"]
    for e in ejercicios:
        hueco = (f'<div class="editor" data-practica="{e["id"]}"><pre><code>{html.escape(e["inicial"], quote=False)}</code></pre>'
                 "<noscript><p>El editor necesita JavaScript.</p></noscript></div>")
        trozos.append(f'### {e["titulo"]}\n\n{e["enunciado"]}\n\n{guardar(hueco)}')
    return "\n\n".join(trozos) + "\n\n"


def datos(ejercicios: list[dict], en_linea) -> str:
    """Lo que descarga editor.js. `en_linea` convierte la pista de Markdown a HTML."""
    return json.dumps({e["id"]: dict(titulo=e["titulo"], pista=en_linea(e["pista"]), inicial=e["inicial"],
                                     solucion=e["solucion"], pruebas=e["pruebas"]) for e in ejercicios},
                      ensure_ascii=False, indent=1) + "\n"
