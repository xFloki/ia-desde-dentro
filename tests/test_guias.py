"""Las guías: lo que afirma «Clasificar» sale de su programa, y cada proyecto lleva su ficha."""

import json
import re
from pathlib import Path

import numpy as np
import pytest

RAIZ = Path(__file__).resolve().parents[1]
FICHA = {"README.md": ["¿De quién es?", "¿Con qué aprendió?", "¿Qué sabe hacer?", "¿Por qué falla?"],
         "README.en.md": ["Whose is it?", "What did it learn from?", "What can it do?", "Why does it fail?"]}


def test_las_cifras_de_clasificar(modulo):
    c = modulo("guias/clasificar.py")
    modelo = c.entrenado()
    def di(ancho, largo):
        return c.porcentajes(modelo.notas(np.array([ancho, largo])))
    assert di(4.5, 6.0).round(2)[0] == 0.88                                   # el huevo, limón
    assert di(15.0, 22.0)[2] > 0.999                                          # el melón, naranja
    assert di(6.6, 7.0).round(2).tolist() == [0.25, 0.10, 0.65]
    x, y = c.recoger(200, np.random.default_rng(1))
    p = c.porcentajes(modelo.notas(x))
    dicho, seguro = p.argmax(1), p.max(1) >= 0.8
    assert c.confusiones(y, dicho).tolist() == [[188, 5, 7], [6, 192, 2], [3, 8, 189]]
    assert (round(seguro.mean(), 2), round((dicho == y)[seguro].mean(), 3)) == (0.86, 0.988)
    creo = c.bayes(np.ones(3) / 3, np.array([0.9, 0.05, 0.3]))
    assert creo.round(2).tolist() == [0.72, 0.04, 0.24]
    assert c.bayes(creo, np.array([0.1, 0.5, 0.9])).round(2).tolist() == [0.23, 0.06, 0.70]


def test_el_laboratorio_usa_el_mismo_modelo(modulo):
    c = modulo("guias/clasificar.py")
    modelo, web = c.entrenado(), json.loads((RAIZ / "docs" / "datos" / "frutas.json").read_text(encoding="utf-8"))
    assert np.abs(modelo.W - web["W"]).max() < 1e-3 and np.abs(modelo.b - web["b"]).max() < 1e-3


@pytest.mark.parametrize("carpeta", sorted(p.parent for p in (RAIZ / "proyectos").glob("*/README.md")), ids=lambda p: p.name)
def test_cada_proyecto_dice_lo_basico(carpeta):
    for archivo, preguntas in FICHA.items():
        filas = re.findall(r"^\| (.+?) \| (.+) \|$", (carpeta / archivo).read_text(encoding="utf-8"), re.M)
        assert [q for q, r in filas if q in preguntas and r.strip()] == preguntas, archivo


def test_hay_una_muestra_de_cada_dibujo():
    carpeta = RAIZ / "proyectos" / "adivina-mi-dibujo"
    cosas, muestras = (json.loads((carpeta / f).read_text(encoding="utf-8")) for f in ("cosas.json", "muestras.json"))
    assert list(cosas) == list(muestras) and all(muestras.values())
