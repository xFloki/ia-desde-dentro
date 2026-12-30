def marcar_bucle(palabras, n=6):
    """Marca lo que ya se había escrito igual."""
    vistos, repes = set(), [False] * len(palabras)
    for i in range(len(palabras) - n + 1):
        grupo = tuple(palabras[i:i + n])
        if grupo in vistos:
            repes[i:i + n] = [True] * n
        vistos.add(grupo)
    salida = " ".join(f"[[{p}]]" if r else p for p, r in zip(palabras, repes))
    return salida.replace("]] [[", " ").replace(" .", ".") + "…"


def sintoma(opcion):
    cuento = escribir(opcion)
    r = repetido(cuento)
    return ver("Se ha quedado dando vueltas a lo mismo. En amarillo, lo que ya había escrito." if r > 0.2 else "No tiene mucho sentido, porque solo mira una palabra atrás, pero ya no se atasca.",
               charla(("Tú", f"Sigue: «{opcion}…»", "yo"), ("Cuentacuentos", marcar_bucle(cuento), "mal" if r > 0.2 else "ia")))


def pista_cuento(opcion):
    r = repetido(CUENTO)
    return ver(f"En el cuento original no hay ni una secuencia de seis palabras repetida ({pct(r)}).", texto("El cuento que leyó", ("", " ".join(CUENTO).replace(" .", "."))))


def pista_otra(opcion):
    return ver("Tres veces el mismo cuento, palabra por palabra. Aquí no hay ningún azar.", texto("«el zorro…», tres veces", *[(str(s + 1), " ".join(escribir("el zorro", s, 18)).replace(" .", ".") + "…") for s in range(3)]))


def pista_opciones(opcion):
    lista, p = siguientes(opcion)
    elegida = lista.index(elegir(lista, p, np.random.default_rng(0)))
    return ver(f"Detrás de «{opcion}» pueden venir {len(lista)} palabras. Siempre se queda con la misma.", barras(f"Después de «{opcion}»", [(a, b, pct(b)) for a, b in zip(lista[:8], p)], elegida))


def pista_dos(opcion):
    doble = defaultdict(Counter)
    for a, b, c in zip(CUENTO, CUENTO[1:], CUENTO[2:]):
        doble[a, b][c] += 1
    salida = ["la", "madre"]
    for _ in range(45):
        sigue = doble[tuple(salida[-2:])]
        if not sigue:
            break
        salida.append(max(sorted(sigue), key=sigue.get))
    return ver("Tarda más, pero acaba igual: en cuanto pasa dos veces por el mismo sitio, repite el camino.", texto("Mirando dos palabras atrás", ("", marcar_bucle(salida))))
