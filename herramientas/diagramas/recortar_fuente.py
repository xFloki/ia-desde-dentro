"""Regenera gabarito-diagramas.woff2: solo las letras que usan los diagramas.

Hace falta si un diagrama nuevo usa un carácter que no estaba. Requiere: pip install fonttools brotli
"""
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

AQUI = Path(__file__).parent
ORIGEN = AQUI.parents[1] / "docs" / "estilo" / "fuentes" / "gabarito-latin-wght-normal.woff2"

texto = "".join((AQUI / f"{p}.py").read_text(encoding="utf-8") for p in ("parte1", "parte2", "parte3", "parte4", "parte5", "parte6", "tokens"))
letras = set(texto) | set(map(chr, range(32, 127))) | set("áéíóúñüÁÉÍÓÚÑÜ¿¡«»…·×−")
fuente = TTFont(ORIGEN)
mapa = fuente.getBestCmap()
print("Se verán con la fuente del sistema:", "".join(sorted(c for c in letras if ord(c) not in mapa and c != "\n")))
opciones = subset.Options()
opciones.layout_features = ["kern", "mark", "liga", "ccmp"]
recorte = subset.Subsetter(opciones)
recorte.populate(unicodes=[ord(c) for c in letras if ord(c) in mapa])
recorte.subset(fuente)
instantiateVariableFont(fuente, {"wght": (400, 700)}, inplace=True)
fuente.flavor = "woff2"
fuente.save(AQUI / "gabarito-diagramas.woff2")
