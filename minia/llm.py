"""Una única puerta hacia el modelo de lenguaje: real o simulado.

- `Claude`: el SDK oficial de Anthropic. También sirve con modelos locales, porque
  Ollama ofrece una API compatible:
      ANTHROPIC_BASE_URL=http://localhost:11434 ANTHROPIC_AUTH_TOKEN=ollama IA_MODELO=qwen3-coder
- `Simulado`: una función de Python que hace de modelo. No es inteligente; existe para
  poder ejecutar y probar los programas sin red, sin coste y con resultados repetibles.

Ambos devuelven una `Respuesta` cuyo `contenido` es una lista de bloques:
    {"type": "text", "text": ...}
    {"type": "tool_use", "id": ..., "name": ..., "input": {...}}
"""

from __future__ import annotations

import os
from dataclasses import dataclass

MODELO = "claude-opus-5-6"


@dataclass
class Respuesta:
    contenido: list[dict]
    parada: str = "end_turn"

    @property
    def texto(self) -> str:
        return "".join(b["text"] for b in self.contenido if b["type"] == "text")

    @property
    def llamadas(self) -> list[dict]:
        # Solo hay que ejecutar herramientas si el modelo terminó de pedirlas.
        if self.parada != "tool_use":
            return []
        return [b for b in self.contenido if b["type"] == "tool_use"]


class Claude:
    def __init__(self, modelo: str | None = None, max_tokens: int = 16000):
        try:
            import anthropic
        except ImportError as e:
            raise SystemExit('Falta el SDK. Instálalo con: pip install -e ".[llm]"') from e
        self.cliente = anthropic.Anthropic()
        self.modelo = modelo or os.environ.get("IA_MODELO", MODELO)
        self.max_tokens = max_tokens
        self.compatible = bool(os.environ.get("ANTHROPIC_BASE_URL"))

    def responder(self, mensajes, sistema="", herramientas=()) -> Respuesta:
        peticion = dict(model=self.modelo, max_tokens=self.max_tokens, messages=mensajes)
        if sistema:
            peticion["system"] = sistema
        if herramientas:
            peticion["tools"] = list(herramientas)
        if self.compatible:
            r = self.cliente.messages.create(**peticion)
        else:
            # Si un filtro de seguridad rechaza la petición, la API prueba otro modelo.
            r = self.cliente.beta.messages.create(
                **peticion, betas=["server-side-fallback-2026-07-01"], fallbacks="default"
            )
        # Se conservan todos los bloques, también los de razonamiento: hay que
        # devolverlos intactos en el siguiente turno.
        return Respuesta([b.to_dict() for b in r.content], r.stop_reason)


class Simulado:
    """Envuelve `funcion(mensajes, sistema, herramientas) -> str | list[bloques]`."""

    def __init__(self, funcion):
        self.funcion = funcion
        self.llamadas_hechas = 0

    def responder(self, mensajes, sistema="", herramientas=()) -> Respuesta:
        self.llamadas_hechas += 1
        r = self.funcion(mensajes, sistema, herramientas)
        if isinstance(r, str):
            r = [{"type": "text", "text": r}]
        usa = any(b["type"] == "tool_use" for b in r)
        return Respuesta(r, "tool_use" if usa else "end_turn")


def usar(nombre: str, id: str = "t1", **entrada) -> dict:
    """Atajo para que un modelo simulado pida una herramienta."""
    return {"type": "tool_use", "id": id, "name": nombre, "input": entrada}
