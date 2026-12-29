"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "servidor",
        "titulo": "Un servidor MCP mínimo",
        "enunciado": r'''
MCP habla en JSON-RPC: llega una línea de texto con `id`, `method` y `params`, y sale otra con el mismo `id`. Escribe `responder(linea, herramientas)`, que devuelve la respuesta como texto JSON. Atiende dos métodos:

- `tools/list`: `result` es `{"tools": [nombres]}`.
- `tools/call`: ejecuta `params["name"]` con los `params["arguments"]`. `result` es `{"content": lo que devuelva}`.

Con otro método, en lugar de `result` va `"error": {"code": -32601, "message": "Método desconocido"}`.
''',
        "pista": r'''
`json.loads` lee la línea y `json.dumps` escribe la respuesta. Los argumentos son un diccionario, así que la llamada es `funcion(**argumentos)`.
''',
        "inicial": r'''
import json

def responder(linea, herramientas):
    peticion = json.loads(linea)
    respuesta = {"jsonrpc": "2.0", "id": peticion["id"]}
    ...

herramientas = {"sumar": lambda a, b: a + b}
print(responder('{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}', herramientas))
''',
        "solucion": r'''
import json

def responder(linea, herramientas):
    peticion = json.loads(linea)
    respuesta = {"jsonrpc": "2.0", "id": peticion["id"]}
    metodo, params = peticion["method"], peticion.get("params", {})
    if metodo == "tools/list":
        respuesta["result"] = {"tools": list(herramientas)}
    elif metodo == "tools/call":
        funcion = herramientas[params["name"]]
        respuesta["result"] = {"content": funcion(**params["arguments"])}
    else:
        respuesta["error"] = {"code": -32601, "message": "Método desconocido"}
    return json.dumps(respuesta)

herramientas = {"sumar": lambda a, b: a + b}
print(responder('{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}', herramientas))
''',
        "pruebas": [
            ('Enseña las herramientas que hay',
             'import json; r = json.loads(responder(\'{"id": 1, "method": "tools/list"}\', {"a": len, "b": len})); igual(r["result"], {"tools": ["a", "b"]})'),
            ('Llama a la herramienta con sus argumentos',
             'import json; r = json.loads(responder(\'{"id": 2, "method": "tools/call", "params": {"name": "restar", "arguments": {"b": 1, "a": 5}}}\', {"restar": lambda a, b: a - b})); igual(r["result"], {"content": 4})'),
            ('Contesta con el mismo id',
             'import json; igual(json.loads(responder(\'{"id": 77, "method": "tools/list"}\', {}))["id"], 77)'),
            ('Un método desconocido da error y no resultado',
             'import json; r = json.loads(responder(\'{"id": 3, "method": "volar"}\', {})); igual((r["error"]["code"], "result" in r), (-32601, False))'),
        ],
    },
    {
        "id": "orquestador",
        "titulo": "Reparte y junta",
        "enunciado": r'''
Un orquestador da un documento a cada trabajador y junta lo que encuentran. Escribe `orquestar(trabajador, documentos)`. `documentos` va de nombre a texto, y `trabajador(texto)` devuelve un plazo en días o `None` si no lo encuentra.

Devuelve dos cosas: un diccionario con los plazos encontrados y `True` si se contradicen, es decir, si hay más de un plazo distinto.
''',
        "pista": r'''
Compara con `is not None`: un plazo de 0 días también es un plazo. Para la contradicción, mira cuántos valores distintos hay con `set(...)`.
''',
        "inicial": r'''
def orquestar(trabajador, documentos):
    ...

def trabajador(texto):
    numeros = [int(p) for p in texto.split() if p.isdigit()]
    return numeros[0] if numeros else None

print(orquestar(trabajador, {
    "web": "Tienes 30 días para devolverlo",
    "contrato": "El plazo es de 14 días",
    "saludo": "Gracias por tu compra",
}))
''',
        "solucion": r'''
def orquestar(trabajador, documentos):
    plazos = {}
    for nombre, texto in documentos.items():
        plazo = trabajador(texto)
        if plazo is not None:
            plazos[nombre] = plazo
    return plazos, len(set(plazos.values())) > 1

def trabajador(texto):
    numeros = [int(p) for p in texto.split() if p.isdigit()]
    return numeros[0] if numeros else None

print(orquestar(trabajador, {
    "web": "Tienes 30 días para devolverlo",
    "contrato": "El plazo es de 14 días",
    "saludo": "Gracias por tu compra",
}))
''',
        "pruebas": [
            ('Junta lo que encuentra cada uno',
             'igual(orquestar(len, {"a": "xx", "b": "yy"}), ({"a": 2, "b": 2}, False))'),
            ('Deja fuera a quien no encuentra nada',
             'igual(orquestar(lambda t: None if t == "" else 7, {"a": "", "b": "x"}), ({"b": 7}, False))'),
            ('Avisa si se contradicen',
             'igual(orquestar(len, {"a": "x", "b": "yy"})[1], True)'),
            ('Un plazo de 0 días cuenta',
             'igual(orquestar(len, {"a": ""}), ({"a": 0}, False))'),
        ],
    },
]
