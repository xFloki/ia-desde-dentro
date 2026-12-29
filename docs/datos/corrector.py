"""Ejecuta y corrige los ejercicios de `practica.py`. Lo usan la web (con Pyodide) y las pruebas del repositorio.

No escribe frases: devuelve datos, y editor.js los cuenta en el idioma de la página.
"""

import ast
import contextlib
import io
import json
import sys
import traceback

import numpy as np

ARCHIVO = "<tu código>"


class Distinto(AssertionError):
    """Lo lanza `igual`: guarda lo que ha salido y lo que se esperaba."""

    def __init__(self, obtenido, esperado, motivo="valor"):
        super().__init__(motivo)
        self.datos = dict(motivo=motivo, obtenido=corto(obtenido), esperado=corto(esperado))


def corto(x, tope=300) -> str:
    with np.printoptions(precision=4, suppress=True, threshold=40):
        texto = f"{x:.6g}" if isinstance(x, (float, np.floating)) else repr(x)
    return texto if len(texto) <= tope else texto[:tope] + " …"


def _iguales(a, b, tol) -> bool:
    if isinstance(b, str) or b is None or isinstance(b, (bool, np.bool_)):
        return isinstance(a, (str, type(None), bool, np.bool_)) and bool(a == b)
    if isinstance(b, dict):
        return isinstance(a, dict) and a.keys() == b.keys() and all(_iguales(a[k], b[k], tol) for k in b)
    if isinstance(b, (set, frozenset)):
        return isinstance(a, (set, frozenset)) and a == b
    if isinstance(b, (list, tuple)) and not isinstance(a, np.ndarray):
        return isinstance(a, (list, tuple)) and len(a) == len(b) and all(_iguales(x, y, tol) for x, y in zip(a, b))
    a, b = np.asarray(a), np.asarray(b)
    if a.dtype.kind not in "biufc" or b.dtype.kind not in "biufc":
        return a.shape == b.shape and bool(np.all(a == b))
    return a.shape == b.shape and bool(np.allclose(a, b, rtol=tol, atol=tol, equal_nan=True))


def igual(obtenido, esperado, tol=1e-6):
    """Compara números, textos, listas, diccionarios y matrices. Si no coinciden, dice en qué."""
    if obtenido is None and esperado is not None:
        raise Distinto(obtenido, esperado, "nada")
    if _iguales(obtenido, esperado, tol):
        return
    a, b = getattr(obtenido, "shape", None), getattr(esperado, "shape", None)
    if a is not None and b is not None and a != b:
        raise Distinto(a, b, "forma")
    raise Distinto(obtenido, esperado)


def _error(e: BaseException) -> dict:
    """El error, con la línea del código de quien practica en la que ha pasado."""
    if isinstance(e, SyntaxError) and e.filename == ARCHIVO:
        linea = e.lineno
    else:
        linea = next((t.lineno for t in reversed(traceback.extract_tb(e.__traceback__)) if t.filename == ARCHIVO), None)
    mensaje = e.msg if isinstance(e, SyntaxError) else str(e)
    return dict(tipo=type(e).__name__, mensaje=mensaje, linea=linea)


def _correr(codigo: str, previo: str) -> tuple[dict, object]:
    """Ejecuta el código y devuelve sus variables y, si acaba en una expresión, su valor."""
    espacio = {"__name__": "__practica__", "np": np}
    exec(compile(previo, "<previo>", "exec"), espacio)
    arbol = ast.parse(codigo, ARCHIVO)
    ultima = arbol.body.pop() if arbol.body and isinstance(arbol.body[-1], ast.Expr) else None
    exec(compile(arbol, ARCHIVO, "exec"), espacio)
    valor = None
    if ultima is not None:
        valor = eval(compile(ast.Expression(ultima.value), ARCHIVO, "eval"), espacio)
    return espacio, valor


def corregir(codigo: str, previo: str = "", pruebas=None, ensenar=True) -> dict:
    """{"error": …} si el código no corre; si corre, un resultado por prueba. `pruebas`: [[texto, código], …].

    Con `ensenar`, el valor de la última línea se escribe en la salida, como en un cuaderno.
    """
    try:
        espacio, valor = _correr(codigo, previo)
        if ensenar and valor is not None:
            print(repr(valor))
    except (Exception, SystemExit, KeyboardInterrupt) as e:
        return dict(error=_error(e), pruebas=[])
    resultados = []
    for _, prueba in pruebas or []:
        try:
            with contextlib.redirect_stdout(io.StringIO()):  # lo que imprima al corregir no viene a cuento
                exec(compile(prueba, "<prueba>", "exec"), {**espacio, "np": np, "igual": igual})
            resultados.append(dict(bien=True))
        except Distinto as e:
            resultados.append(dict(bien=False, **e.datos))
        except AssertionError:
            resultados.append(dict(bien=False, motivo="falso"))
        except (Exception, SystemExit) as e:
            resultados.append(dict(bien=False, motivo="error", error=_error(e)))
    texto = valor if valor is None or isinstance(valor, str) else repr(valor)
    return dict(error=None, pruebas=resultados, valor=texto)


def corregir_json(peticion: str) -> str:
    p = json.loads(peticion)
    try:
        return json.dumps(corregir(p["codigo"], p.get("previo") or "", p.get("pruebas"), p.get("ensenar", True)))
    finally:
        sys.stdout.flush()
