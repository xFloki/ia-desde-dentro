"""La portada del repositorio en GitHub: la rejilla de proyectos está completa y al día."""

import json
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]


def test_cada_proyecto_tiene_su_frase_y_su_gif():
    temario = json.loads((RAIZ / "herramientas" / "web" / "temario.json").read_text(encoding="utf-8"))
    lista = json.loads((RAIZ / "herramientas" / "web" / "readme.json").read_text(encoding="utf-8"))["proyectos"]
    assert sorted(slug for slug, *_ in lista) == sorted(temario["proyectos"])
    for slug, es, en in lista:
        assert (RAIZ / "docs" / "readme" / "proyectos" / f"{slug}.gif").exists(), slug
        assert 0 < len(es.split()) <= 12 and 0 < len(en.split()) <= 12, slug


def test_las_imagenes_del_readme_existen():
    for nombre in ("README.md", "README.en.md"):
        texto = (RAIZ / nombre).read_text(encoding="utf-8")
        for ruta in re.findall(r'src(?:set)?="((?:docs|\.)/[^"]+)"', texto):
            assert (RAIZ / ruta).exists(), (nombre, ruta)


def test_la_rejilla_esta_al_dia(tmp_path):
    antes = {n: (RAIZ / n).read_text(encoding="utf-8") for n in ("README.md", "README.en.md")}
    codigo = "import sys; sys.path.insert(0, 'herramientas'); import imagenes_readme as i; print(i.galeria('es')); print(i.galeria('en'))"
    salida = subprocess.run([sys.executable, "-X", "utf8", "-c", codigo], cwd=RAIZ, capture_output=True, text=True, encoding="utf-8", check=True).stdout
    for texto in antes.values():
        rejilla = re.search(r"<!-- galeria -->\n(.*?)\n<!-- /galeria -->", texto, re.S)[1]
        assert rejilla in salida, "Ejecuta: python herramientas/imagenes_readme.py"
