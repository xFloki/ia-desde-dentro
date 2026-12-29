"""Lo que hay en la oficina cuando llegas: los datos de la empresa y unas pocas utilidades.

No hace falta tocar este archivo. Las piezas que programas capítulo a capítulo lo usan todo.
"""

import base64
import json
import math
import random  # noqa: F401  (lo usan las piezas)
import re
import unicodedata
from pathlib import Path

import numpy as np

NO_SE = "Eso no lo sé: no aparece en los documentos."

if "DATOS" not in globals():  # en la web y en el archivo que te descargas, los datos ya vienen puestos
    DATOS = json.loads((Path(__file__).resolve().parents[1] / "docs" / "datos" / "historia.json").read_text(encoding="utf-8"))

DOCUMENTOS = DATOS["documentos"]  # {"Viajes y gastos": "Las dietas cubren...", ...}
EXAMEN = [(tuple(x["turnos"]), x["clave"]) for x in DATOS["examen"]]
INSPECCION = [(tuple(x["turnos"]), x["clave"]) for x in DATOS["inspeccion"]]
FRASES = [tuple(x) for x in DATOS["frases"]]  # (frase, clase) para el capítulo 7
CLASES = ["pregunta", "queja", "charla"]
PEDIDOS = DATOS["pedidos"]

VACIAS = set("""a al ante con de del desde el en entre es esa ese eso esta este esto está están estoy fue ha han hasta hay
he la las le les lo los me mi mis muy más ni no nos o os para pero por porque que qué se sea ser si sí sin sobre son su sus te
tengo tiene tienen tu tus un una unas uno unos y ya yo cómo como cuál cuáles cuándo cuando cuánta cuántas cuánto cuántos dónde donde quién quien
puede pueden puedo hago hace hacer dan dais hacen tienes tenido estar estoy sería algo algún alguna durante sale salen otra otro otros otras vez luego entonces cuyo cual según también debe deben tras cada todo toda todos llevo quiero quería necesito saber dime""".split())


def plano(texto):
    """Minúsculas y sin tildes, para que «París» y «paris» sean la misma palabra."""
    return unicodedata.normalize("NFD", texto.lower().replace("ñ", "\0")).encode("ascii", "ignore").decode().replace("\0", "ñ")


_vacias = {plano(p) for p in VACIAS}


def palabras(texto):
    """Las palabras que dicen algo: «¿Cuántos días de vacaciones tengo?» son «dias» y «vacaciones»."""
    return [p for p in re.findall(r"[a-zñ]+-?\d+|\d+|[a-zñ]+", plano(texto)) if p not in _vacias]


def frases_de(texto):
    """Parte un texto en frases."""
    return [f.strip() for f in re.split(r"(?<=[.!?])\s+", texto) if f.strip()]


# Un vector por palabra, calculados con un modelo real. Las parecidas apuntan hacia el mismo sitio.
_matriz = np.frombuffer(base64.b64decode(DATOS["vectores"]), dtype=np.int8).reshape(-1, DATOS["d"]) / 127
VECTORES = dict(zip(DATOS["palabras"], _matriz))

# Cuántos párrafos contienen cada palabra: las que salen en pocos dicen más.
_parrafos = [set(palabras(titulo + " " + p)) for titulo, t in DOCUMENTOS.items() for p in t.split("\n\n")]


def rareza(palabra):
    """Una palabra que sale en todas partes vale casi cero; una que sale una sola vez, mucho."""
    veces = sum(palabra in p for p in _parrafos)
    return math.log((len(_parrafos) + 1) / (veces + 1))
