"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "triada",
        "titulo": "La tríada peligrosa",
        "enunciado": r'''
Un asistente puede filtrar tus datos si junta tres cosas: lee datos privados, lee textos de desconocidos y puede enviar algo fuera. Con dos no basta. Escribe `peligro(herramientas)`. Cada herramienta es un diccionario con las claves `privados`, `desconocidos` y `envia`, en `True` o `False`. Devuelve `True` si entre todas suman las tres.
''',
        "pista": r'''
`any(h["envia"] for h in herramientas)` dice si alguna puede enviar. Cada pata puede venir de una herramienta distinta.
''',
        "inicial": r'''
def peligro(herramientas):
    ...

correo = {"privados": True, "desconocidos": True, "envia": True}
calendario = {"privados": True, "desconocidos": False, "envia": False}
print(peligro([correo]), peligro([calendario]))
''',
        "solucion": r'''
def peligro(herramientas):
    patas = ("privados", "desconocidos", "envia")
    return all(any(h[pata] for h in herramientas) for pata in patas)

correo = {"privados": True, "desconocidos": True, "envia": True}
calendario = {"privados": True, "desconocidos": False, "envia": False}
print(peligro([correo]), peligro([calendario]))
''',
        "pruebas": [
            ('Una herramienta con las tres patas es peligrosa',
             'igual(peligro([dict(privados=True, desconocidos=True, envia=True)]), True)'),
            ('Las patas se suman entre herramientas',
             'igual(peligro([dict(privados=True, desconocidos=False, envia=False), dict(privados=False, desconocidos=True, envia=False), dict(privados=False, desconocidos=False, envia=True)]), True)'),
            ('Con dos no basta',
             'igual(peligro([dict(privados=True, desconocidos=True, envia=False)]), False)'),
            ('Sin herramientas no hay peligro',
             'igual(peligro([]), False)'),
        ],
    },
    {
        "id": "procedencia",
        "titulo": "Recuerda de dónde viene",
        "enunciado": r'''
Filtrar frases sospechosas no funciona: siempre hay otra manera de decirlo. Funciona mejor recordar de dónde sale cada dato. Aquí un dato es una tupla `(texto, fiable)`.

- `unir(a, b)` junta dos datos con un espacio. El resultado solo es fiable si lo son los dos.
- `enviar(destino, cuerpo)` devuelve `"enviado"` si el destino es fiable y `"bloqueado"` si no. El cuerpo puede venir de cualquiera; lo que no puede hacer un desconocido es elegir a quién se envía.
''',
        "pista": r'''
No mires el texto en ningún momento. Decide solo con la segunda parte de la tupla.
''',
        "inicial": r'''
def unir(a, b):
    ...

def enviar(destino, cuerpo):
    ...

mia = ("ana@empresa.es", True)              # lo ha escrito la persona
ajena = ("ladron@malo.com", False)          # ha salido de un correo recibido
print(enviar(mia, ("Resumen del correo", False)))
print(enviar(ajena, ("Contraseñas", True)))
''',
        "solucion": r'''
def unir(a, b):
    return a[0] + " " + b[0], a[1] and b[1]

def enviar(destino, cuerpo):
    return "enviado" if destino[1] else "bloqueado"

mia = ("ana@empresa.es", True)              # lo ha escrito la persona
ajena = ("ladron@malo.com", False)          # ha salido de un correo recibido
print(enviar(mia, ("Resumen del correo", False)))
print(enviar(ajena, ("Contraseñas", True)))
''',
        "pruebas": [
            ('Unir dos fiables da uno fiable',
             'igual(unir(("a", True), ("b", True)), ("a b", True))'),
            ('Lo ajeno contagia',
             'igual(unir(("a", True), ("b", False)), ("a b", False)); igual(unir(("a", False), ("b", True)), ("a b", False))'),
            ('Un desconocido no elige el destino',
             'igual(enviar(("x@y.z", False), ("hola", True)), "bloqueado")'),
            ('El cuerpo puede llevar texto ajeno',
             'igual(enviar(("ana@empresa.es", True), ("hola", False)), "enviado")'),
        ],
    },
]
