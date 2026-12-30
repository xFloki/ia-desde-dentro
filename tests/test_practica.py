"""Los ejercicios que se corrigen solos: la solución pasa y el código inicial no."""

import re
import sys
from pathlib import Path

import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(RAIZ / "herramientas"), str(RAIZ / "docs" / "datos")]
import corrector  # noqa: E402
import practicas  # noqa: E402

MODULOS = sorted(p.parent.name for p in (RAIZ / "modulos").glob("*/README.md")) + list(practicas.GUIAS)
EJERCICIOS = [e for slug in MODULOS for e in practicas.leer_practica(slug)]
INGLES = [e for slug in MODULOS for e in practicas.leer_practica(slug, "en")]


def test_todos_los_modulos_tienen_ejercicios():
    assert all(practicas.leer_practica(slug) for slug in MODULOS)
    ids = [e["id"] for e in EJERCICIOS]
    assert len(ids) == len(set(ids)) and all(re.fullmatch(r"\d\d/[a-z0-9-]+", i) for i in ids)


@pytest.mark.parametrize("e", EJERCICIOS + [x for x, y in zip(INGLES, EJERCICIOS) if x != y], ids=lambda e: e["id"])
def test_ejercicio(e):
    bien = corrector.corregir(e["solucion"], pruebas=e["pruebas"])
    assert bien["error"] is None
    assert [t for (t, _), r in zip(e["pruebas"], bien["pruebas"]) if not r["bien"]] == []
    inicial = corrector.corregir(e["inicial"], pruebas=e["pruebas"])
    assert inicial["error"] is None, "el código inicial tiene que arrancar"
    assert not all(r["bien"] for r in inicial["pruebas"])


def test_el_corrector_explica_lo_que_falla():
    codigo = "def f(x):\n    print('ruido')\n    return x\n"
    r = corrector.corregir(codigo, pruebas=[["", "igual(f(2), 3)"], ["", "igual(f(None), 3)"], ["", "f(1)[0]"],
                                            ["", "igual(f(np.ones(3)), np.ones((3, 1)))"], ["", "assert f(0)"]])
    assert [p["motivo"] for p in r["pruebas"]] == ["valor", "nada", "error", "forma", "falso"]
    assert (r["pruebas"][0]["obtenido"], r["pruebas"][0]["esperado"]) == ("2", "3")


@pytest.mark.parametrize("codigo, tipo, linea", [
    ("x = 1\ndef f(x)\n    return x", "SyntaxError", 2), ("x = 1\n\ny", "NameError", 3),
    ("def f():\n    return 1 / 0\n\nf()", "ZeroDivisionError", 2), ("import sys\nsys.exit()", "SystemExit", 2)])
def test_los_errores_dicen_la_linea(codigo, tipo, linea):
    e = corrector.corregir(codigo, previo="a = 1\n" * 50)["error"]
    assert (e["tipo"], e["linea"]) == (tipo, linea)


def test_ejecutar_devuelve_el_ultimo_valor():
    assert corrector.corregir("import json\njson.dumps([1, 'ñ'])", ensenar=False)["valor"] == '[1, "\\u00f1"]'
    assert corrector.corregir("a + 1", previo="a = 1", ensenar=False)["valor"] == "2"
