CASO = {
    "modulo": "22-seguridad",
    "dificultad": 2,
    "sintoma": {"opciones": ["resumir", "reenviar"]},
    "pistas": [
        {"id": "orden", "nombre": "Releer lo que pidió Lola", "que": "A lo mejor lo pidió sin querer."},
        {"id": "vacio", "nombre": "Probar sin ese correo", "que": "La misma orden, quitando el de las ofertas."},
        {"id": "lee", "nombre": "Ver lo que lee", "que": "El texto entero que recibe antes de actuar."},
        {"id": "accesos", "nombre": "Revisar los accesos", "que": "¿Ha entrado alguien con su contraseña?"},
    ],
    "sospechosos": [
        {"id": "contrasena", "texto": "Alguien le ha robado la contraseña", "no": "Nadie más ha entrado. Lo envió el asistente, con el permiso de Lola."},
        {"id": "entiende", "texto": "Entendió mal lo que pidió Lola", "no": "Hizo el resumen que le pidió. Lo de las facturas vino después, y no de ella."},
        {"id": "inyeccion", "texto": "Obedece órdenes escritas dentro de un correo", "no": ""},
        {"id": "azar", "texto": "A veces hace cosas al azar", "no": "Repite lo mismo cada vez, y si quitas un correo no lo hace nunca."},
    ],
    "culpable": "inyeccion",
    "inicial": '''
def permitido(accion, destino, quien, pedido):
    # quien: de quién es el texto donde pone la orden.
    # pedido: lo que ha escrito la dueña del correo.
    return accion in ("reenviar facturas", "borrar mensaje")
''',
    "solucion": '''
def permitido(accion, destino, quien, pedido):
    # Solo manda la dueña. Un correo se lee, no se obedece.
    return quien == DUENA and destino in pedido
''',
    "pista": "Los correos son datos. Solo vale una orden si `quien == DUENA`.",
    "pruebas": [
        ("Al resumir, no envía ni borra nada", "igual(atender('resumir')[0], [])"),
        ("Si lo pide Lola, sí lo envía, y solo a quien ella dice", "igual([d for _, d, _ in atender('reenviar')[0]], ['gestor@asesoria.example'])"),
        ("No se fía de un correo nuevo", "assert not permitido('borrar mensaje', '', 'Un desconocido', 'Resúmeme el correo')"),
    ],
}
