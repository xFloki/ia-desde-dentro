"""Un agente es un modelo dentro de un bucle: decide, actúa, observa y vuelve a decidir.

    python modulos/15-agentes/agente.py             # modelo simulado, sin red
    python modulos/15-agentes/agente.py --claude    # con un modelo real
"""

from __future__ import annotations

import ast
import inspect
import json
import operator
import sys
from dataclasses import dataclass, field
from pathlib import Path

from minia.llm import Claude, Simulado, usar

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "modulos" / "13-rag"))


# --- herramientas --------------------------------------------------------------------
TIPOS = {str: "string", int: "integer", float: "number", bool: "boolean"}


def herramienta(f):
    """Deduce el esquema JSON de la firma. El docstring es lo que lee el modelo."""
    parametros = inspect.signature(f, eval_str=True).parameters
    f.esquema = {
        "name": f.__name__,
        "description": inspect.getdoc(f),
        "input_schema": {
            "type": "object",
            "properties": {n: {"type": TIPOS[p.annotation]} for n, p in parametros.items()},
            "required": [n for n, p in parametros.items() if p.default is p.empty],
            "additionalProperties": False,
        },
    }
    return f


@herramienta
def calcular(expresion: str) -> str:
    """Evalúa una expresión aritmética con + - * / y paréntesis. Ejemplo: '3 * (38 + 120)'."""
    ops = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
           ast.Div: operator.truediv, ast.USub: operator.neg}

    def ev(n):  # recorrer el árbol en lugar de usar eval(): el texto lo escribe un modelo
        if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)):
            return n.value
        if isinstance(n, ast.BinOp) and type(n.op) in ops:
            return ops[type(n.op)](ev(n.left), ev(n.right))
        if isinstance(n, ast.UnaryOp) and type(n.op) in ops:
            return ops[type(n.op)](ev(n.operand))
        raise ValueError("solo se admiten números y + - * /")

    return f"{ev(ast.parse(expresion, mode='eval').body):g}"


@herramienta
def buscar_documentos(consulta: str) -> str:
    """Busca en la documentación interna de Ínsula Barataria. Usa palabras clave, no frases."""
    from rag import Recuperador, cargar_documentos, trocear

    encontrados = Recuperador(trocear(cargar_documentos())).buscar(consulta, 2, "lexico")
    utiles = [f"[{t.doc}] {t.texto}" for t, s in encontrados if s > 0]
    return "\n".join(utiles) or "Sin resultados. Prueba con otras palabras."


# --- el bucle -------------------------------------------------------------------------------
@dataclass
class Resultado:
    texto: str
    motivo: str  # "terminado", "límite de pasos"...
    traza: list[dict] = field(default_factory=list)


def ejecutar(funcion, entrada: dict) -> tuple[str, bool]:
    """Un fallo no rompe el agente: se le cuenta al modelo para que lo arregle."""
    esperados = funcion.esquema["input_schema"]
    faltan = set(esperados["required"]) - set(entrada)
    sobran = set(entrada) - set(esperados["properties"])
    if faltan or sobran:
        return f"Argumentos incorrectos. Faltan: {sorted(faltan)}. Sobran: {sorted(sobran)}.", True
    try:
        return str(funcion(**entrada)), False
    except Exception as e:  # noqa: BLE001 - la frontera con el modelo
        return f"{type(e).__name__}: {e}", True


def agente(modelo, objetivo: str, herramientas, sistema="", max_pasos=8, avisar=lambda *_: None):
    por_nombre = {h.__name__: h for h in herramientas}
    esquemas = [h.esquema for h in herramientas]
    mensajes = [{"role": "user", "content": objetivo}]
    traza = []
    for _ in range(max_pasos):
        r = modelo.responder(mensajes, sistema, esquemas)
        mensajes.append({"role": "assistant", "content": r.contenido})
        if not r.llamadas:
            return Resultado(r.texto, "terminado" if r.parada == "end_turn" else r.parada, traza)

        resultados = []
        for ll in r.llamadas:  # puede pedir varias a la vez: se contestan todas juntas
            if ll["name"] in por_nombre:
                salida, error = ejecutar(por_nombre[ll["name"]], ll["input"])
            else:
                salida, error = f"No existe la herramienta {ll['name']}", True
            traza.append({"herramienta": ll["name"], "entrada": ll["input"],
                          "salida": salida, "error": error})
            avisar(traza[-1])
            resultados.append({"type": "tool_result", "tool_use_id": ll["id"],
                               "content": salida, "is_error": error})
        mensajes.append({"role": "user", "content": resultados})
    return Resultado("", "límite de pasos", traza)


# --- compactar: el contexto es un recurso limitado ----------------------------------------------
def compactar(mensajes: list[dict], conservar=2, tope=200) -> list[dict]:
    """Recorta los resultados de herramientas antiguos y deja intactos los recientes.

    Nunca elimina el bloque: cada tool_use necesita su tool_result o la API da error.
    """
    con_resultados = [i for i, m in enumerate(mensajes)
                      if isinstance(m["content"], list)
                      and any(b["type"] == "tool_result" for b in m["content"])]
    antiguos = set(con_resultados[:-conservar] if conservar else con_resultados)
    salida = []
    for i, m in enumerate(mensajes):
        if i in antiguos:
            bloques = [
                {**b, "content": b["content"][:tope] + " […recortado]"}
                if b["type"] == "tool_result" and len(b["content"]) > tope else b
                for b in m["content"]
            ]
            m = {**m, "content": bloques}
        salida.append(m)
    return salida


# --- modelo simulado ---------------------------------------------------------------------------
def guion(mensajes, sistema, herramientas):
    """Reglas escritas a mano que imitan a un modelo, incluida una equivocación."""
    turno = sum(m["role"] == "assistant" for m in mensajes)
    if turno == 0:
        return [{"type": "text", "text": "Necesito los límites de dietas y hotel."},
                usar("buscar_documentos", "t1", consulta="dietas comida hotel noche")]
    if turno == 1:
        return [usar("calcular", "t2", expresion="2 noches * 190 + 3 * 2 * 38")]  # mal escrita
    if turno == 2:
        return [usar("calcular", "t3", expresion="2 * 190 + 3 * 2 * 38")]
    ultimo = mensajes[-1]["content"][0]["content"]
    return (f"Puedes gastar hasta {ultimo} €: dos noches a 190 € (Londres tiene límite "
            "ampliado) y seis comidas a 38 €. Fuente: gastos.")


def main():
    modelo = Claude() if "--claude" in sys.argv else Simulado(guion)
    objetivo = ("Viajo tres días a Londres: dos noches de hotel y dos comidas al día. "
                "¿Cuánto puedo gastar como máximo según la política de la empresa?")
    print("Objetivo:", objetivo, "\n")

    def avisar(p):
        print(f"→ {p['herramienta']}({json.dumps(p['entrada'], ensure_ascii=False)})")
        print(f"  {'ERROR ' if p['error'] else ''}{p['salida']}\n")

    r = agente(modelo, objetivo, [buscar_documentos, calcular], avisar=avisar,
               sistema="Ayudas a la plantilla. Consulta la documentación antes de responder y cita la fuente.")
    print(f"Respuesta ({r.motivo}, {len(r.traza)} llamadas): {r.texto}")

    print("\nLo que lee el modelo de cada herramienta:")
    print(json.dumps(calcular.esquema, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
