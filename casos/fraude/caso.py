CASO = {
    "modulo": "31-arboles-y-tablas",
    "dificultad": 1,
    "sintoma": {},
    "pistas": [
        {"id": "apuntes", "nombre": "Repasar los fraudes", "que": "Comprueba que los que figuran como fraude lo eran."},
        {"id": "notas", "nombre": "Mirar las notas de sospecha", "que": "Compara las de los fraudes con las de las compras normales."},
        {"id": "dormido", "nombre": "Ponerle un rival", "que": "Un vigilante que no avisa nunca. ¿Cuánto acertaría?"},
        {"id": "liston", "nombre": "Mover el listón", "que": "Qué pasaría si avisara antes o después."},
    ],
    "sospechosos": [
        {"id": "apuntes", "texto": "Los fraudes están mal apuntados", "no": "El banco los confirmó. Son pocos, pero son esos."},
        {"id": "ciego", "texto": "No distingue un fraude de una compra normal", "no": "Los fraudes sacan notas más altas. La información está; lo que falla es qué hace con ella."},
        {"id": "medida", "texto": "Le han pedido acertar mucho, y callarse acierta mucho", "no": ""},
        {"id": "memoria", "texto": "Se ha aprendido las compras de memoria", "no": "Entonces cazaría todos los fraudes que ya ha visto. Caza tres de cuarenta."},
    ],
    "culpable": "medida",
    "inicial": '''
def elegir_liston(sospecha, es_fraude):
    # Prueba todos los listones y se queda con el que más acierta.
    mejor, mejor_nota = None, -1
    for liston in LISTONES:
        avisa = sospecha >= liston
        nota = (avisa == es_fraude).mean()
        if nota > mejor_nota:
            mejor, mejor_nota = liston, nota
    return mejor
''',
    "solucion": '''
def elegir_liston(sospecha, es_fraude):
    # Se queda con el listón que menos dinero cuesta.
    mejor, menos = None, float("inf")
    for liston in LISTONES:
        avisa = sospecha >= liston
        escapan = (~avisa & es_fraude).sum()
        cuesta = FRAUDE_CUESTA * escapan + REVISAR_CUESTA * avisa.sum()
        if cuesta < menos:
            mejor, menos = liston, cuesta
    return mejor
''',
    "pista": "No todos los fallos cuestan lo mismo. Suma `FRAUDE_CUESTA` por cada fraude sin avisar, `(~avisa & es_fraude).sum()`, y `REVISAR_CUESTA` por cada aviso. Quédate con el listón más barato.",
    "pruebas": [
        ("Caza al menos 25 de los 40 fraudes", "assert cazados(SOSPECHA >= elegir_liston(SOSPECHA, ES_FRAUDE)) >= 25"),
        ("No avisa de todo: menos de 700 avisos", "assert (SOSPECHA >= elegir_liston(SOSPECHA, ES_FRAUDE)).sum() < 700"),
        ("El mes cuesta menos de 5000 €", "assert euros(SOSPECHA >= elegir_liston(SOSPECHA, ES_FRAUDE)) < 5000"),
    ],
}
