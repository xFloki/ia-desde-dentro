"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "bucle",
        "titulo": "El bucle de un agente",
        "enunciado": r'''
Un agente es un bucle: el modelo pide una herramienta, tú la ejecutas y le devuelves el resultado, hasta que responde. Escribe `agente(modelo, objetivo, herramientas, max_pasos)`.

`modelo` recibe la lista de mensajes y devuelve `("usar", nombre, argumento)` o `("responder", texto)`. Añade cada resultado a los mensajes. Devuelve el texto final, o `None` si se acaban los pasos.
''',
        "pista": r'''
`herramientas` es un diccionario de funciones: `herramientas[nombre](argumento)` ejecuta la que toca.
''',
        "inicial": r'''
def agente(modelo, objetivo, herramientas, max_pasos=5):
    mensajes = [objetivo]
    ...

# Un modelo de mentira: primero pide la cuenta y luego responde con ella.
def modelo(mensajes):
    if len(mensajes) == 1:
        return ("usar", "doble", 21)
    return ("responder", f"El doble es {mensajes[-1]}")

print(agente(modelo, "¿Cuál es el doble de 21?", {"doble": lambda x: x * 2}))
''',
        "solucion": r'''
def agente(modelo, objetivo, herramientas, max_pasos=5):
    mensajes = [objetivo]
    for _ in range(max_pasos):
        accion = modelo(mensajes)
        if accion[0] == "responder":
            return accion[1]
        _, nombre, argumento = accion
        mensajes.append(herramientas[nombre](argumento))
    return None

# Un modelo de mentira: primero pide la cuenta y luego responde con ella.
def modelo(mensajes):
    if len(mensajes) == 1:
        return ("usar", "doble", 21)
    return ("responder", f"El doble es {mensajes[-1]}")

print(agente(modelo, "¿Cuál es el doble de 21?", {"doble": lambda x: x * 2}))
''',
        "pruebas": [
            ('Si no necesita nada, responde directamente',
             'igual(agente(lambda m: ("responder", "hola"), "?", {}), "hola")'),
            ('El modelo ve el resultado de la herramienta',
             'igual(agente(lambda m: ("usar", "suma1", 4) if len(m) == 1 else ("responder", m[-1]), "?", {"suma1": lambda x: x + 1}), 5)'),
            ('Se para al llegar al máximo de pasos',
             'n = []; igual(agente(lambda m: ("usar", "nada", 0), "?", {"nada": lambda x: n.append(1)}, 3), None); igual(len(n), 3)'),
        ],
    },
    {
        "id": "errores",
        "titulo": "Una herramienta que falla",
        "enunciado": r'''
Las herramientas fallan: el archivo no existe, la división es entre cero. Si el programa se cae, el agente se acaba. Si le cuentas el error al modelo, puede probar otra cosa. Escribe `ejecutar(herramientas, nombre, argumento)`, que devuelve siempre dos cosas: el resultado y si ha ido bien.

- Si va bien: `(resultado, True)`.
- Si la herramienta falla: `("Error: " + el mensaje, False)`.
- Si no existe: `("No existe: " + nombre, False)`.
''',
        "pista": r'''
Usa `try` y `except Exception as e`. El mensaje es `str(e)`.
''',
        "inicial": r'''
def ejecutar(herramientas, nombre, argumento):
    ...

herramientas = {"inverso": lambda x: 1 / x}
print(ejecutar(herramientas, "inverso", 4))
print(ejecutar(herramientas, "inverso", 0))
print(ejecutar(herramientas, "volar", 1))
''',
        "solucion": r'''
def ejecutar(herramientas, nombre, argumento):
    if nombre not in herramientas:
        return "No existe: " + nombre, False
    try:
        return herramientas[nombre](argumento), True
    except Exception as e:
        return "Error: " + str(e), False

herramientas = {"inverso": lambda x: 1 / x}
print(ejecutar(herramientas, "inverso", 4))
print(ejecutar(herramientas, "inverso", 0))
print(ejecutar(herramientas, "volar", 1))
''',
        "pruebas": [
            ('Si va bien, devuelve el resultado y True',
             'igual(ejecutar({"doble": lambda x: 2 * x}, "doble", 4), (8, True))'),
            ('Si falla, no se cae y cuenta el error',
             'igual(ejecutar({"r": lambda x: int(x)}, "r", "a")[1], False); assert ejecutar({"r": lambda x: int(x)}, "r", "a")[0].startswith("Error: invalid")'),
            ('Si la herramienta no existe, lo dice',
             'igual(ejecutar({}, "volar", 1), ("No existe: volar", False))'),
        ],
    },
]
