"""Orquestador y trabajadores: repartir la lectura para no llenar un solo contexto."""

import re
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from minia.llm import Claude, Simulado

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "modulos" / "13-rag"))
from rag import cargar_documentos  # noqa: E402

TRABAJADOR = """Lees UN documento y extraes todos los plazos en días u horas.
Devuelve una línea por plazo, con el formato: plazo | a qué se refiere.
Si no hay ninguno, responde NINGUNO."""


def trabajador(modelo, doc: str, texto: str) -> dict:
    """Contexto propio y limpio: solo ve su documento. Devuelve un resumen, no lo leído."""
    r = modelo.responder([{"role": "user", "content": texto}], TRABAJADOR)
    lineas = [] if r.texto.strip() == "NINGUNO" else r.texto.strip().split("\n")
    return {"doc": doc, "hallazgos": lineas, "leido": len(texto)}


def orquestar(modelo, documentos: dict[str, str], paralelo=4) -> list[dict]:
    with ThreadPoolExecutor(paralelo) as grupo:
        return list(grupo.map(lambda d: trabajador(modelo, *d), documentos.items()))


def lector_simulado(mensajes, sistema, herramientas):
    """Expresión regular en el papel de modelo."""
    patron = r"[^.\n]*?\b((?:\w+|\d+) (?:días?|horas?|minutos)(?: \w+les)?)\b[^.\n]*\."
    hallazgos = [f"{m.group(1)} | {m.group().strip()[:70]}"
                 for m in re.finditer(patron, mensajes[0]["content"])]
    return "\n".join(hallazgos) or "NINGUNO"


def main():
    modelo = Claude() if "--claude" in sys.argv else Simulado(lector_simulado)
    informes = orquestar(modelo, cargar_documentos())
    for i in informes:
        print(f"[{i['doc']}] {len(i['hallazgos'])} hallazgos")
        for h in i["hallazgos"][:2]:
            print("    ", h)
    leido = sum(i["leido"] for i in informes)
    recibido = sum(len("\n".join(i["hallazgos"])) for i in informes)
    print(f"\nLos trabajadores leyeron {leido} caracteres; al orquestador le llegan {recibido}.")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
