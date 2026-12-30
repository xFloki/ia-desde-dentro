CASO = {
    "modulo": "32-agrupar-y-reducir",
    "dificultad": 2,
    "sintoma": {},
    "pistas": [
        {"id": "medidas", "nombre": "Preguntar a un frutero", "que": "Coloca las frutas nuevas según lo que son de verdad."},
        {"id": "bascula", "nombre": "Revisar la báscula", "que": "Mira si el peso o el color se descolocaron algún día."},
        {"id": "etiquetas", "nombre": "Ver con qué aprendió", "que": "Coloca las frutas viejas según la etiqueta que llevan."},
        {"id": "tandas", "nombre": "Buscar cuándo", "que": "Cuenta las frutas raras en el orden en que se etiquetaron."},
    ],
    "sospechosos": [
        {"id": "bascula", "texto": "La báscula se estropeó", "no": "Los pesos son normales en todas las tandas."},
        {"id": "mezcla", "texto": "Los limones y las naranjas se parecen demasiado", "no": "Bien etiquetadas, forman dos grupos separados. Es una tarea fácil."},
        {"id": "cambio", "texto": "Las frutas de ahora son distintas", "no": "Pesan lo mismo y tienen los mismos colores que las de antes."},
        {"id": "etiquetas", "texto": "Parte de las etiquetas está cambiada", "no": ""},
    ],
    "culpable": "etiquetas",
    "inicial": '''
def dudosas(medidas, etiqueta):
    # True en las frutas que no hay que usar para aprender.
    # De momento, se fía de todas.
    return np.zeros(len(etiqueta), bool)
''',
    "solucion": '''
def dudosas(medidas, etiqueta):
    # Las que llevan una etiqueta distinta que casi todas sus vecinas.
    cerca = np.argsort(distancias(medidas, medidas), axis=1)[:, 1:16]
    mayoria = etiqueta[cerca].mean(axis=1) > 0.5
    return mayoria != etiqueta
''',
    "pista": "Pregunta a las vecinas. `np.argsort(distancias(medidas, medidas), axis=1)[:, 1:16]` da las quince frutas más parecidas a cada una (la 0 es ella misma). Es dudosa si su etiqueta no es la de la mayoría.",
    "pruebas": [
        ("Encuentra al menos 35 de las 40 cambiadas", "assert np.asarray(dudosas(MEDIDAS, ETIQUETA))[TARDE].sum() >= 35"),
        ("No desconfía de las que están bien", "d = np.asarray(dudosas(MEDIDAS, ETIQUETA)).copy(); d[TARDE] = False; assert d.sum() <= 8"),
        ("La cinta se equivoca menos de 10 veces de 300", "assert (clasificar(MEDIDAS_NUEVAS) != VERDAD_NUEVA).sum() < 10"),
    ],
}
