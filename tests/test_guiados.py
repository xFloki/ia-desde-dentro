"""Los proyectos guiados: las soluciones pasan, los huecos no, y el programa que se descarga funciona."""

import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(RAIZ / "herramientas"), str(RAIZ / "docs" / "datos")]
import corrector  # noqa: E402
import taller_guiado as taller  # noqa: E402

PROYECTOS = {s: taller.leer(s) for s in taller.ORDEN}
PASOS = [(s, n) for s, p in PROYECTOS.items() for n in range(1, len(p["pasos"]) + 1)]
IDS = [f"{s}-{PROYECTOS[s]['pasos'][n - 1]['id']}" for s, n in PASOS]


@pytest.mark.parametrize("slug,n", PASOS, ids=IDS)
@pytest.mark.parametrize("idioma", ["es", "en"])
def test_paso(slug, n, idioma):
    p = PROYECTOS[slug] if idioma == "es" else taller.leer(slug, idioma)
    paso = p["pasos"][n - 1]

    def malas(codigo):
        r = corrector.corregir(codigo, taller.previo(p, n), paso["pruebas"])
        return [r["error"]] if r["error"] else [t for (t, _), x in zip(paso["pruebas"], r["pruebas"]) if not x["bien"]]
    assert malas(paso["solucion"]) == []
    assert malas(paso["inicial"]), "el hueco sin rellenar ya pasa todas las pruebas"


@pytest.mark.parametrize("slug,n", PASOS, ids=IDS)
def test_la_escena_aguanta_el_codigo_a_medias(slug, n):
    """Con el código inicial, el escenario tiene que enseñar algo, no un error."""
    p = PROYECTOS[slug]
    assert taller.representar(p, n, codigo=p["pasos"][n - 1]["inicial"])["vistas"]


@pytest.mark.parametrize("slug", taller.ORDEN)
@pytest.mark.parametrize("final", ["", ".en"])
def test_las_muestras_son_de_estos_pasos(slug, final):
    muestra = json.loads((taller.MUESTRAS / f"{slug}-muestra{final}.json").read_text(encoding="utf-8"))
    nuevas = taller.muestra(taller.leer(slug, "en" if final else "es"))
    resumen = lambda m: {k: [v["tipo"] for v in x["vistas"]] for k, x in m.items()}  # noqa: E731
    assert resumen(muestra) == resumen(nuevas), "ejecuta herramientas/taller_guiado.py"


@pytest.mark.parametrize("slug", taller.ORDEN)
def test_el_programa_descargado(slug, tmp_path):
    ruta = tmp_path / "programa.py"
    ruta.write_text(taller.programa(PROYECTOS[slug]), encoding="utf-8")
    columnas = "\n".join(str(i % 7 + 1) for i in range(400))
    r = subprocess.run([sys.executable, "-X", "utf8", str(ruta)], input=columnas, capture_output=True, text=True, encoding="utf-8", cwd=tmp_path, timeout=300)
    assert r.returncode == 0 and r.stdout.strip(), r.stderr[-2000:]


def test_lo_que_prometen_los_textos():
    p = PROYECTOS["serpiente"]
    comidas = taller.representar(p, 5, (None, *["entrenar"] * 6))
    assert float(comidas["frase"].split("comido ")[1].split(" de")[0].replace(",", ".")) > 12
    notas = []
    for paso in (4, 6):
        frase = taller.representar(PROYECTOS["lector-de-cifras"], paso, (None, *["entrenar"] * 12))["frase"]
        notas.append(float(frase.split("Acierta el ")[1].split(" %")[0].replace(",", ".")))
    assert np.allclose(notas, [89, 91], atol=1.2)


@pytest.mark.parametrize("slug", taller.ORDEN)
def test_la_traduccion_sigue_al_original(slug):
    """Un texto que cambia deja sin efecto su traducción, y nadie se entera."""
    ruta = taller.CARPETA / slug / "en.json"
    traducido = json.loads(ruta.read_text(encoding="utf-8")) if ruta.exists() else {}
    todo = "".join(r.read_text(encoding="utf-8") for r in (taller.CARPETA / slug).glob("*.py"))
    assert [t for t in traducido if t not in todo] == []


@pytest.mark.parametrize("slug", taller.ORDEN)
def test_final_avisa_de_que_es_un_trozo(slug):
    aviso = "# Trozo suelto"
    assert (taller.CARPETA / slug / "final.py").read_text(encoding="utf-8").startswith(aviso)
    assert aviso not in taller.programa(taller.leer(slug))
