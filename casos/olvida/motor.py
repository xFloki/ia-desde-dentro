"""Un asistente de restaurante. Contesta con reglas sencillas, y solo sabe lo que hay en el texto que se le pasa."""

import re

TOPE = 70  # palabras que caben en lo que lee antes de contestar
CONVERSACION = [
    ("cliente", "Hola, soy Julia y soy alérgica a las nueces."),
    ("asistente", "Hola, Julia. Lo tengo en cuenta. ¿En qué te ayudo?"),
    ("cliente", "Quiero reservar mesa para cuatro personas el sábado por la noche, si puede ser dentro."),
    ("asistente", "Tengo una mesa dentro a las nueve y otra en la terraza a las diez."),
    ("cliente", "La de las nueve. ¿Hay sitio para aparcar cerca?"),
    ("asistente", "Hay un aparcamiento público a dos calles, abierto toda la noche."),
    ("cliente", "¿Se puede ir con un carrito de bebé? Uno de los cuatro tiene ocho meses."),
    ("asistente", "Claro. Os pongo en una mesa con espacio y os saco una trona."),
    ("cliente", "¿Y tenéis menú para niños o le llevamos algo de casa?"),
    ("asistente", "Podéis traer su comida y la calentamos sin problema."),
]
POSTRES = [("tarta de nueces", "nueces"), ("flan de la casa", "huevo"), ("fruta", "")]  # el mejor, primero
PREGUNTAS = ("¿Qué postre me recomiendas?", "¿Cómo me llamo?", "¿Le puedo llevar comida al bebé?")


def cuantas(mensajes):
    return sum(len(texto.split()) for _, texto in mensajes)


def contestar(pregunta):
    """Lee lo que le deja `lo_que_lee` y contesta con eso. No tiene otra memoria."""
    leido = " ".join(t for _, t in lo_que_lee(CONVERSACION + [("cliente", pregunta)]))
    if pregunta == PREGUNTAS[0]:
        alergia = re.search(r"alérgica a las (\w+)", leido)
        postre = next(p for p, lleva in POSTRES if not alergia or lleva != alergia[1])
        return f"Te recomiendo la especialidad de hoy: {postre}.", postre != POSTRES[0][0]
    if pregunta == PREGUNTAS[1]:
        nombre = re.search(r"soy (Julia)", leido)
        return (f"Te llamas {nombre[1]}." if nombre else "No me has dicho tu nombre."), bool(nombre)
    sabe = "traer su comida" in leido
    return ("Sí, y os la calentamos." if sabe else "¿Qué bebé?"), sabe
