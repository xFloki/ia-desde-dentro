"""Los casos: la IA rota falla de verdad, el arreglo la cura y las pistas son las de ese código."""

import json
import re
import sys
from pathlib import Path

import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(RAIZ / "herramientas"), str(RAIZ / "docs" / "datos")]
import corrector  # noqa: E402
import sala_de_casos as sala  # noqa: E402

CASOS = [(s, i) for s in sala.ORDEN for i in ("es", "en")]


def test_estan_todos_en_la_lista():
    assert sorted(sala.ORDEN) == sorted(r.parent.name for r in sala.CARPETA.glob("*/caso.py"))


@pytest.mark.parametrize("slug,idioma", CASOS)
def test_solo_el_arreglo_pasa(slug, idioma):
    c = sala.leer(slug, idioma)

    def malas(codigo):
        r = corrector.corregir(codigo, sala.previo(c), c["pruebas"])
        return [r["error"]] if r["error"] else [t for (t, _), x in zip(c["pruebas"], r["pruebas"]) if not x["bien"]]
    assert malas(c["solucion"]) == []
    assert malas(c["inicial"]), "el código roto ya pasa todas las pruebas"


@pytest.mark.parametrize("slug,idioma", CASOS)
def test_el_arreglo_se_nota(slug, idioma):
    """Lo que se ve al abrir el caso tiene que cambiar cuando se arregla."""
    c = sala.leer(slug, idioma)
    rota, arreglada = sala.montar(c), sala.montar(c, c["solucion"])
    assert any(rota["sintoma"](o)["vistas"] != arreglada["sintoma"](o)["vistas"] for o in sala.opciones(c["sintoma"]))


@pytest.mark.parametrize("slug,idioma", CASOS)
def test_las_muestras_son_de_este_codigo(slug, idioma):
    final = "" if idioma == "es" else ".en"
    guardada = json.loads((sala.SALIDA / f"{slug}-muestra{final}.json").read_text(encoding="utf-8"))
    # Las cifras pueden bailar en el último decimal de un ordenador a otro: se comparan las letras. Los puntos tampoco:
    # una red que no ha aprendido nada da casi 0, y el redondeo decide a qué lado caen todos.
    letras = lambda m: re.sub(r'"pixeles": "[^"]*"|"puntos": \[(\[[^]]*\](, )?)*\]|[-−\d.,]+', "", json.dumps(m, ensure_ascii=False))  # noqa: E731
    assert letras(guardada) == letras(sala.muestra(sala.leer(slug, idioma))), "ejecuta herramientas/sala_de_casos.py"


@pytest.mark.parametrize("slug", sala.ORDEN)
def test_el_expediente_cuadra(slug):
    c = sala.leer(slug)
    assert (RAIZ / "modulos" / c["modulo"]).is_dir()
    assert len(c["pistas"]) > sala.PRUEBAS, "si se pueden pedir todas, no hay que elegir"
    inocentes = [x["id"] for x in c["sospechosos"] if x["no"]]
    assert {x["id"] for x in c["sospechosos"]} - set(inocentes) == {c["culpable"]}


@pytest.mark.parametrize("slug", ["", *sala.ORDEN])
def test_la_traduccion_sigue_al_original(slug):
    """Un texto que cambia deja sin efecto su traducción, y nadie se entera."""
    carpeta = sala.CARPETA / slug
    traducido = json.loads((carpeta / "en.json").read_text(encoding="utf-8"))
    if not slug:
        todo = "".join(r.read_text(encoding="utf-8") for r in carpeta.rglob("*.py"))
    else:
        c = sala.leer(slug)
        todo = c["motor"] + c["escena"] + "".join(textos({k: v for k, v in c.items() if k not in ("motor", "escena")}))
    assert [t for t in traducido if t.removeprefix("=") not in todo] == []


def textos(dato):
    if isinstance(dato, str):
        yield dato
    elif isinstance(dato, (dict, list, tuple)):
        for x in dato.values() if isinstance(dato, dict) else dato:
            yield from textos(x)
