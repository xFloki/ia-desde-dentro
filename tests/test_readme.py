"""La portada del repositorio en GitHub y los README de carpeta: completos y al día."""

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


def test_las_imagenes_y_enlaces_de_los_readme_existen():
    readmes = [RAIZ / "README.md", RAIZ / "README.en.md", *RAIZ.glob("*/README*.md"), *RAIZ.glob("proyectos/*/README*.md")]
    for ruta in readmes:
        texto = ruta.read_text(encoding="utf-8")
        for destino in re.findall(r'(?:src|srcset|href)="((?:\.\./|docs/)[^"#]+)"', texto) + re.findall(r"\]\(((?!https?:|#)[^)#\s]+)\)", texto):
            assert (ruta.parent / destino).exists(), (ruta.relative_to(RAIZ), destino)


def test_estan_al_dia():
    codigo = ("import json, sys; sys.path.insert(0, 'herramientas'); import imagenes_readme as i; "
              "print(json.dumps({str(r): t for r, t in i.textos().items()}))")
    salida = subprocess.run([sys.executable, "-X", "utf8", "-c", codigo], cwd=RAIZ, capture_output=True, text=True, encoding="utf-8", check=True).stdout
    for ruta, texto in json.loads(salida).items():
        assert Path(ruta).read_text(encoding="utf-8") == texto, f"{ruta}: ejecuta python herramientas/imagenes_readme.py"
