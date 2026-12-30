CASO = {
    "modulo": "30-series-temporales",
    "dificultad": 1,
    "sintoma": {},
    "pistas": [
        {"id": "apuntes", "nombre": "Repasar el cuaderno", "que": "Busca días en blanco o repetidos."},
        {"id": "lunes", "nombre": "Ir día por día", "que": "Mira si falla solo los lunes, o solo en fin de semana."},
        {"id": "antes", "nombre": "Ver cuándo empezó", "que": "Mide el error de cada temporada."},
        {"id": "cuaderno", "nombre": "Mirarlo de lejos", "que": "Las ventas de cada semana, desde el primer día."},
    ],
    "sospechosos": [
        {"id": "blancos", "texto": "Faltan días en el cuaderno", "no": "Están todos, uno detrás de otro."},
        {"id": "semana", "texto": "No tiene en cuenta el día de la semana", "no": "Sí lo hace: prevé más un martes que un domingo. Por eso acertaba antes."},
        {"id": "azar", "texto": "Las ventas se han vuelto imprevisibles", "no": "Las semanas de ahora se parecen mucho entre sí. A las que no se parecen es a las de hace un año."},
        {"id": "viejo", "texto": "Sigue aprendiendo de un mundo que ya no existe", "no": ""},
    ],
    "culpable": "viejo",
    "inicial": '''
def desde_que_dia(hoy):
    # Desde qué día del cuaderno hace caso. Cuanto más, mejor... ¿no?
    return 0
''',
    "solucion": '''
def desde_que_dia(hoy):
    # Solo las ocho últimas semanas.
    return max(0, hoy - 56)
''',
    "pista": "Olvidar también es útil. Ocho semanas son 56 días: `hoy - 56`. Con `max(0, ...)` no te sales del cuaderno los primeros días.",
    "pruebas": [
        ("En las tres últimas semanas se equivoca en menos de 14 cafés al día", "assert error(DIAS - 21, DIAS) < 14"),
        ("Los primeros días no pide apuntes de antes de abrir", "assert desde_que_dia(20) >= 0"),
        ("Le quedan al menos cuatro semanas para hacer la media", "assert 400 - desde_que_dia(400) >= 28"),
    ],
}
