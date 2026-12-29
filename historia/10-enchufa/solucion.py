def atender_mcp(mensaje, herramientas):
    """Un mensaje JSON-RPC entra y otro sale."""
    salida = {"jsonrpc": "2.0", "id": mensaje["id"]}
    metodo, params = mensaje["method"], mensaje.get("params", {})
    if metodo == "tools/list":
        salida["result"] = {"tools": [
            {"name": nombre, "description": h["descripcion"], "inputSchema": h["esquema"]}
            for nombre, h in herramientas.items()]}
    elif metodo == "tools/call" and params.get("name") in herramientas:
        texto = herramientas[params["name"]]["funcion"](**params["arguments"])
        salida["result"] = {"content": [{"type": "text", "text": texto}], "isError": False}
    elif metodo == "tools/call":
        salida["error"] = {"code": -32602, "message": f"Unknown tool: {params.get('name')}"}
    else:
        salida["error"] = {"code": -32601, "message": f"Method not found: {metodo}"}
    return salida
