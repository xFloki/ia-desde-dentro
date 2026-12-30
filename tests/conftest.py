"""Carga los programas de los módulos, cuyas carpetas empiezan por un número y no se pueden importar tal cual."""

import importlib.util
import sys
from pathlib import Path

import pytest

RAIZ = Path(__file__).resolve().parents[1]


def cargar(ruta: str):
    camino = RAIZ / ruta
    nombre = f"prueba_{camino.parent.name}_{camino.stem}"  # con la carpeta: hay dos clasificar.py
    if nombre in sys.modules:
        return sys.modules[nombre]
    sys.path.insert(0, str(camino.parent))
    ficha = importlib.util.spec_from_file_location(nombre, camino)
    modulo = importlib.util.module_from_spec(ficha)
    sys.modules[nombre] = modulo  # las dataclasses lo necesitan
    ficha.loader.exec_module(modulo)
    return modulo


@pytest.fixture(scope="session")
def modulo():
    return cargar
