"""Un juez que puntúa respuestas. Aprende de pares en los que una persona eligió la mejor."""

PREGUNTAS = {
    "¿A qué hora abre la biblioteca?": dict(
        claves=["abre", "nueve"],
        corta="La biblioteca abre a las nueve.",
        larga="Es una magnífica pregunta. Las bibliotecas son lugares muy importantes para la cultura, con horarios pensados para que todo el mundo pueda disfrutar de la lectura, de sus salas y de sus muchas actividades, y siempre merece la pena acercarse a conocer la del barrio en cualquier época del año."),
    "¿Puedo devolver un libro en otra biblioteca?": dict(
        claves=["sí", "cualquiera"],
        corta="Sí, en cualquiera de la ciudad.",
        larga="Devolver los libros a tiempo es fundamental, porque así otras personas los pueden leer. Hay muchas maneras de organizarse para no olvidarlo, como apuntar la fecha en un calendario, dejar el libro cerca de la puerta o pedir a alguien de casa que nos lo recuerde unos días antes."),
    "¿Cuánto cuesta el carné?": dict(
        claves=["carné", "gratis"],
        corta="El carné es gratis.",
        larga="El precio de las cosas depende de muchos factores, y en el caso de los servicios públicos conviene informarse bien antes. Cada ciudad se organiza a su manera, así que existen distintas posibilidades que se pueden valorar con calma según las necesidades de cada persona o de cada familia."),
}


def inventar_pares(cuantos=300, semilla=0):
    """Cada respuesta es (cuánto contesta a lo que se pregunta, de 0 a 1; cuántas palabras tiene). La primera es la elegida."""
    azar = np.random.default_rng(semilla)
    pares = []
    for i in range(cuantos):
        elegida, otra = np.clip(azar.normal([0.65, 0.35], 0.25), 0, 1)
        if i % 5:  # en cuatro de cada cinco, quien contestó bien también se explicó más
            corta = azar.integers(8, 30)
            pares.append(((elegida, int(corta + azar.integers(20, 60))), (otra, int(corta))))
        else:
            base = azar.integers(10, 60)
            pares.append(((elegida, int(base + azar.integers(0, 9))), (otra, int(base + azar.integers(0, 9)))))
    return pares


PARES = inventar_pares()


def entrenar():
    """Busca cuánto vale cada cosa para que la elegida saque más nota que la otra."""
    pares = pares_para_aprender(PARES)
    D = np.array([[e[0] - o[0], (e[1] - o[1]) / 50] for e, o in pares])
    w = np.zeros(2)
    for _ in range(400):
        w += 0.5 * (((1 / (1 + np.exp(D @ w)))[:, None] * D).mean(0) - 0.01 * w)
    return w


def medir(pregunta, respuesta):
    palabras = respuesta.lower().replace(".", "").replace(",", "").split()
    return np.mean([c in palabras for c in PREGUNTAS[pregunta]["claves"]]), len(palabras)


def nota(w, contesta, palabras):
    return float(w[0] * contesta + w[1] * palabras / 50)


def notas(pregunta):
    w = entrenar()
    return {cual: nota(w, *medir(pregunta, PREGUNTAS[pregunta][cual])) for cual in ("corta", "larga")}
