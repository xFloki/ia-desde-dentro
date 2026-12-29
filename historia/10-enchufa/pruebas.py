_caja = {"eco": {"descripcion": "Repite.", "esquema": {"type": "object"}, "funcion": lambda texto: texto * 2}}
def _pide(metodo, **params):
    return atender_mcp({"jsonrpc": "2.0", "id": 7, "method": metodo, "params": params}, _caja)
# ✓ Cuenta qué herramientas tiene
igual(_pide("tools/list")["result"]["tools"][0]["name"], "eco")
# ✓ Llama a la herramienta y devuelve su texto
igual(_pide("tools/call", name="eco", arguments={"texto": "ay"}).get("result"), {"content": [{"type": "text", "text": "ayay"}], "isError": False})
# ✓ La respuesta lleva el mismo id que la petición
igual(_pide("tools/call", name="eco", arguments={"texto": "a"})["id"], 7)
# ✓ Si el método no existe, contesta con el error -32601
igual(_pide("bailar").get("error"), {"code": -32601, "message": "Method not found: bailar"})
