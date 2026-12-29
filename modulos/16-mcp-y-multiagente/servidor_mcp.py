"""Servidor MCP mínimo por stdio, solo con la biblioteca estándar.

Sigue la revisión 2026-07-28: sin saludo inicial ni sesiones. Cada petición lleva la
versión en `_meta`. Para algo serio usa el SDK oficial; esto existe para ver los mensajes.
"""

import json
import sys

VERSION = "2026-07-28"
CLAVE_VERSION = "io.modelcontextprotocol/protocolVersion"
IDENTIDAD = {"name": "barataria", "version": "0.1.0"}

RESPONSABLES = {"rocinante": "Sansón Carrasco", "rucio": "Dorotea Micomicona",
                "yelmo": "Ginés Pasamonte"}

HERRAMIENTAS = [{
    "name": "responsable_de",
    "description": "Devuelve quién dirige un equipo de Ínsula Barataria.",
    "inputSchema": {"type": "object", "properties": {"equipo": {"type": "string"}},
                    "required": ["equipo"], "additionalProperties": False},
}]


class ErrorRPC(Exception):
    def __init__(self, codigo, mensaje, datos=None):
        self.error = {"code": codigo, "message": mensaje, **({"data": datos} if datos else {})}


def atender(metodo: str, params: dict) -> dict:
    version = params.get("_meta", {}).get(CLAVE_VERSION)
    if version != VERSION:
        raise ErrorRPC(-32022, "Unsupported protocol version",
                       {"supported": [VERSION], "requested": version})
    if metodo == "server/discover":
        return {"supportedVersions": [VERSION], "capabilities": {"tools": {}},
                "ttlMs": 3_600_000, "cacheScope": "public"}
    if metodo == "tools/list":
        return {"tools": HERRAMIENTAS, "ttlMs": 60_000, "cacheScope": "public"}
    if metodo == "tools/call":
        if params.get("name") != "responsable_de":
            raise ErrorRPC(-32602, f"Unknown tool: {params.get('name')}")
        equipo = str(params.get("arguments", {}).get("equipo", "")).lower()
        if equipo in RESPONSABLES:
            return {"content": [{"type": "text", "text": RESPONSABLES[equipo]}], "isError": False}
        # Error de la herramienta, no del protocolo: el modelo debe leerlo y corregir.
        return {"content": [{"type": "text", "text": f"No existe el equipo '{equipo}'. "
                             f"Equipos: {', '.join(RESPONSABLES)}"}], "isError": True}
    raise ErrorRPC(-32601, f"Method not found: {metodo}")


def main():
    # El protocolo pide UTF-8. En Windows, Python usaría la codificación del sistema.
    sys.stdin.reconfigure(encoding="utf-8")
    sys.stdout.reconfigure(encoding="utf-8")
    for linea in sys.stdin:  # un mensaje JSON-RPC por línea
        peticion = json.loads(linea)
        if "id" not in peticion:
            continue  # las notificaciones no se contestan
        respuesta = {"jsonrpc": "2.0", "id": peticion["id"]}
        try:
            resultado = atender(peticion["method"], peticion.get("params", {}))
            respuesta["result"] = {
                "resultType": "complete", **resultado,
                "_meta": {"io.modelcontextprotocol/serverInfo": IDENTIDAD}}
        except ErrorRPC as e:
            respuesta["error"] = e.error
        print(json.dumps(respuesta, ensure_ascii=False), flush=True)
        # stdout es del protocolo: cualquier registro debe ir a stderr


if __name__ == "__main__":
    main()
