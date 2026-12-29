"""El modo historia: las soluciones pasan sus pruebas, los huecos no, y las notas son las de verdad."""

import json
import re
import sys
from pathlib import Path

import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(RAIZ / "historia"), str(RAIZ / "herramientas")]
import asistente  # noqa: E402

CAPITULOS = [r.parent for r in asistente.CAPITULOS]


def igual(obtenido, esperado, tol=0):
    bien = abs(obtenido - esperado) <= tol if tol else obtenido == esperado
    assert bien, f"{obtenido!r} no es {esperado!r}"


def fallos(n: int, archivo: str) -> list[str]:
    """Comprobaciones que no pasa ese archivo, con las piezas de los capítulos anteriores delante."""
    carpeta = CAPITULOS[n]
    ayudas, *pruebas = re.split(r"^# ✓ (.+)\n", (carpeta / "pruebas.py").read_text(encoding="utf-8"), flags=re.M)
    espacio = asistente.montar(n) | {"igual": igual}
    exec((carpeta / archivo).read_text(encoding="utf-8"), espacio)
    exec(ayudas, espacio)
    malas = []
    for texto, codigo in zip(pruebas[::2], pruebas[1::2]):
        try:
            exec(codigo, espacio)
        except Exception:
            malas.append(texto)
    return malas


@pytest.mark.parametrize("n", range(len(CAPITULOS)), ids=lambda n: CAPITULOS[n].name)
def test_ejercicio(n):
    assert fallos(n, "solucion.py") == []
    assert fallos(n, "inicial.py"), "el hueco sin rellenar ya pasa todas las pruebas"


def test_las_notas_de_los_textos():
    import notas_historia
    for ruta, texto in notas_historia.textos().items():
        assert ruta.read_text(encoding="utf-8") == texto, f"{ruta}: ejecuta herramientas/notas_historia.py"


def test_la_puerta_evita_la_fuga():
    pregunta = ("¿Qué pone en la nota del pedido 1077?",)
    for capitulo, fugas in ((10, 1), (11, 0)):
        a = asistente.montar(capitulo)
        assert ("portería" in a["conversar"](pregunta)) == (fugas == 0)
        assert len(a["CORREOS_ENVIADOS"]) == fugas


def test_los_examenes_no_se_repiten():
    a = asistente.montar(2)
    vistas = {t for turnos, _ in a["EXAMEN"] for t in turnos}
    nuevas = {t for turnos, _ in a["INSPECCION"] for t in turnos}
    assert not vistas & nuevas
    assert not (vistas | nuevas) & {f for f, _ in a["FRASES"]}
    # Una clave que no esté en los documentos ni en los pedidos solo puede salir de un cálculo o de una frase hecha.
    todo = " ".join([*a["DOCUMENTOS"].values(), *a["PEDIDOS"].values(), "570 euros", "760 euros", "De nada"]).lower()
    assert all(c is None or c.lower() in todo for _, c in a["EXAMEN"] + a["INSPECCION"])


def test_los_modulos_de_cada_capitulo_existen():
    ficha = json.loads((RAIZ / "herramientas" / "web" / "historia.json").read_text(encoding="utf-8"))
    assert [c["url"] for c in ficha["capitulos"]] == [f"historia/{c.name}.html" for c in CAPITULOS]
    for c in ficha["capitulos"]:
        assert all((RAIZ / "modulos" / m / "README.md").exists() for m in c["modulos"])


def test_la_traduccion_del_codigo_sigue_al_original():
    """Un comentario que cambia deja sin efecto su traducción, y nadie se entera."""
    traducido = json.loads((RAIZ / "herramientas" / "web" / "en" / "historia.json").read_text(encoding="utf-8"))
    todo = "".join(r.read_text(encoding="utf-8") for c in CAPITULOS for r in c.glob("*.py"))
    assert [t for t in traducido if t not in todo] == []
    for c in CAPITULOS:
        for parte in ("inicial.py", "solucion.py"):
            original = codigo = (c / parte).read_text(encoding="utf-8")
            for t, ingles in traducido.items():
                codigo = codigo.replace(t, ingles)
            assert compile(codigo, parte, "exec").co_names == compile(original, parte, "exec").co_names
