"""Prompts como programas: plantillas, salidas validadas y decodificación restringida."""

import json
import re
import sys
from pathlib import Path

import numpy as np

from minia.llm import Claude, Simulado

RAIZ = Path(__file__).resolve().parents[2]

ESQUEMA = {
    "type": "object",
    "properties": {
        "producto": {"type": "string"},
        "sentimiento": {"type": "string", "enum": ["positivo", "neutro", "negativo"]},
        "puntuacion": {"type": "integer", "minimum": 1, "maximum": 5},
    },
    "required": ["producto", "sentimiento", "puntuacion"],
}

EJEMPLOS = [
    ("La cafetera va de lujo, la uso cada mañana.",
     {"producto": "cafetera", "sentimiento": "positivo", "puntuacion": 5}),
    ("La mochila cumple, sin más.",
     {"producto": "mochila", "sentimiento": "neutro", "puntuacion": 3}),
]


def construir_prompt(resena: str) -> tuple[str, str]:
    """Instrucciones estables en el sistema; los datos, delimitados, en el mensaje."""
    ejemplos = "\n".join(
        f"<ejemplo>\n<resena>{r}</resena>\n{json.dumps(s, ensure_ascii=False)}\n</ejemplo>"
        for r, s in EJEMPLOS
    )
    sistema = (
        "Extraes datos de reseñas para un panel de calidad.\n"
        "Responde solo con un objeto JSON que cumpla este esquema:\n"
        f"{json.dumps(ESQUEMA, ensure_ascii=False)}\n\n{ejemplos}"
    )
    return sistema, f"<resena>{resena}</resena>"


def validar(dato, esquema=ESQUEMA) -> list[str]:
    """Subconjunto mínimo de JSON Schema. En producción usa pydantic o jsonschema."""
    if not isinstance(dato, dict):
        return ["se esperaba un objeto"]
    errores = [f"falta '{c}'" for c in esquema["required"] if c not in dato]
    tipos = {"string": str, "integer": int}
    for campo, valor in dato.items():
        regla = esquema["properties"].get(campo)
        if regla is None:
            errores.append(f"'{campo}' sobra")
        elif not isinstance(valor, tipos[regla["type"]]) or isinstance(valor, bool):
            errores.append(f"'{campo}' debe ser {regla['type']}")
        elif "enum" in regla and valor not in regla["enum"]:
            errores.append(f"'{campo}' debe ser uno de {regla['enum']}")
        elif not regla.get("minimum", valor) <= valor <= regla.get("maximum", valor):
            errores.append(f"'{campo}' fuera de rango")
    return errores


def extraer(modelo, resena: str, intentos=3, traza=lambda *_: None) -> dict:
    """Pide, valida y, si falla, devuelve los errores al modelo para que corrija."""
    sistema, usuario = construir_prompt(resena)
    mensajes = [{"role": "user", "content": usuario}]
    for i in range(intentos):
        r = modelo.responder(mensajes, sistema)
        trozo = re.search(r"\{.*\}", r.texto, re.DOTALL)
        try:
            dato = json.loads(trozo.group()) if trozo else None
            errores = validar(dato)
        except json.JSONDecodeError as e:
            errores = [f"JSON inválido: {e.msg}"]
        traza(i + 1, r.texto, errores)
        if not errores:
            return dato
        mensajes += [
            {"role": "assistant", "content": r.contenido},
            {"role": "user", "content": "Corrige estos errores y responde solo con el JSON: "
             + "; ".join(errores)},
        ]
    raise ValueError(f"Sin respuesta válida tras {intentos} intentos: {errores}")


def modelo_torpe(mensajes, sistema, herramientas):
    """Simula fallos típicos: primero un valor fuera del enum, luego corrige."""
    if len(mensajes) == 1:
        return 'Claro, aquí tienes:\n{"producto": "auriculares", "sentimiento": "malo", "puntuacion": 9}'
    return '{"producto": "auriculares", "sentimiento": "negativo", "puntuacion": 2}'


def elegir_opcion(modelo, vocab, contexto: str, opciones: list[str]) -> str:
    """Decodificación restringida: solo se permiten caracteres que lleven a una opción válida.

    Es la idea con la que los proveedores garantizan un JSON correcto: en cada paso se
    ponen a cero las probabilidades de todo lo que rompería la gramática.
    """
    escrito = ""
    while escrito not in opciones:
        permitidos = {o[len(escrito)] for o in opciones if o.startswith(escrito)}
        ids = vocab.codificar(contexto + escrito)[-modelo.contexto:]
        logits = modelo(ids[None]).datos[0, -1]
        mascara = np.full(len(logits), -np.inf)
        for c in permitidos:
            mascara[vocab.a_id[c]] = 0
        escrito += vocab.letras[int(np.argmax(logits + mascara))]
    return escrito


def main():
    print("1) Extraer, validar y reintentar")

    def traza(i, texto, errores):
        print(f"   intento {i}: {texto!r}\n      -> {errores or 'válido'}")

    modelo = Claude() if "--claude" in sys.argv else Simulado(modelo_torpe)
    print("   resultado:", extraer(modelo, "Los auriculares se oyen fatal y se rompieron.", traza=traza))

    print("\n2) Decodificación restringida con el GPT del Quijote")
    sys.path.insert(0, str(RAIZ / "modulos" / "07-transformer"))
    from transformer import GPT

    gpt, vocab = GPT.cargar(RAIZ / "datos" / "gpt-quijote.npz")
    for contexto in ("—Señor —respondió ", "Subió sobre ", "el Caballero de la Triste "):
        opciones = ["Sancho", "Rocinante", "Figura"]
        print(f"   {contexto!r} + una de {opciones} -> {elegir_opcion(gpt, vocab, contexto, opciones)}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
