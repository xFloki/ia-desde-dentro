"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "validar",
        "titulo": "No te fíes de la respuesta",
        "enunciado": r'''
Has pedido a un modelo un JSON con `producto`, `nota` (un entero del 1 al 5) y `recomienda` (sí o no). Escribe `errores(texto)`, que devuelve la lista de campos que están mal. Si el texto no es JSON, devuelve `["json"]`.
''',
        "pista": r'''
`json.loads` lanza `json.JSONDecodeError` si el texto no vale. Ojo: en Python, `True` también es un `int`, así que para la nota comprueba `type(x) is int`.
''',
        "inicial": r'''
import json

def errores(texto):
    ...

print(errores('{"producto": "Lámpara", "nota": 9, "recomienda": true}'))
print(errores("Claro, aquí tienes el JSON:"))
''',
        "solucion": r'''
import json

def errores(texto):
    try:
        dato = json.loads(texto)
    except json.JSONDecodeError:
        return ["json"]
    mal = []
    if not isinstance(dato.get("producto"), str):
        mal.append("producto")
    nota = dato.get("nota")
    if type(nota) is not int or not 1 <= nota <= 5:
        mal.append("nota")
    if not isinstance(dato.get("recomienda"), bool):
        mal.append("recomienda")
    return mal

print(errores('{"producto": "Lámpara", "nota": 9, "recomienda": true}'))
print(errores("Claro, aquí tienes el JSON:"))
''',
        "pruebas": [
            ('Una respuesta correcta no tiene errores',
             'igual(errores(\'{"producto": "Mesa", "nota": 4, "recomienda": false}\'), [])'),
            ('Detecta un texto que no es JSON',
             'igual(errores("Aquí tienes: {"), ["json"])'),
            ('Detecta una nota fuera de rango',
             'igual(errores(\'{"producto": "Mesa", "nota": 9, "recomienda": true}\'), ["nota"])'),
            ('Detecta los campos que faltan',
             'igual(sorted(errores(\'{"nota": 3}\')), ["producto", "recomienda"])'),
            ('«true» no es una nota',
             'igual(errores(\'{"producto": "Mesa", "nota": true, "recomienda": true}\'), ["nota"])'),
        ],
    },
    {
        "id": "reintentar",
        "titulo": "Pide que lo arregle",
        "enunciado": r'''
Si la respuesta está mal, se la devuelves al modelo con el error y le das otra oportunidad. Escribe `extraer(modelo, peticion, revisar, intentos)`. `modelo` recibe la lista de mensajes y devuelve un texto; `revisar` recibe ese texto y devuelve una lista de errores. Devuelve el primer texto sin errores, o `None` si se acaban los intentos.
''',
        "pista": r'''
Tras un fallo, añade a `mensajes` dos cosas: lo que respondió el modelo y los errores. Así el siguiente intento sabe qué arreglar.
''',
        "inicial": r'''
def extraer(modelo, peticion, revisar, intentos=3):
    mensajes = [peticion]
    ...

# Un modelo de mentira que solo acierta cuando ve su error.
def modelo(mensajes):
    return "4" if "no es un número" in mensajes[-1] else "cuatro"

def revisar(texto):
    return [] if texto.isdigit() else ["no es un número"]

print(extraer(modelo, "¿Cuántas estrellas?", revisar))
''',
        "solucion": r'''
def extraer(modelo, peticion, revisar, intentos=3):
    mensajes = [peticion]
    for _ in range(intentos):
        texto = modelo(mensajes)
        errores = revisar(texto)
        if not errores:
            return texto
        mensajes += [texto, "Corrige esto: " + ", ".join(errores)]
    return None

# Un modelo de mentira que solo acierta cuando ve su error.
def modelo(mensajes):
    return "4" if "no es un número" in mensajes[-1] else "cuatro"

def revisar(texto):
    return [] if texto.isdigit() else ["no es un número"]

print(extraer(modelo, "¿Cuántas estrellas?", revisar))
''',
        "pruebas": [
            ('Si acierta a la primera, no pregunta más',
             'n = []; igual(extraer(lambda m: n.append(1) or "7", "?", lambda t: []), "7"); igual(len(n), 1)'),
            ('El modelo ve su error en el siguiente intento',
             'igual(extraer(lambda m: "bien" if "falta la nota" in str(m[1:]) else "mal", "?", lambda t: [] if t == "bien" else ["falta la nota"]), "bien")'),
            ('Se rinde al acabar los intentos',
             'n = []; igual(extraer(lambda m: n.append(1) or "x", "?", lambda t: ["mal"], 2), None); igual(len(n), 2)'),
        ],
    },
]
