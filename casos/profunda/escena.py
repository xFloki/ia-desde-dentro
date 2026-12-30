def sintoma(opcion):
    red, historia = entrenar()
    dice = recorrer(red, X_NUEVO)[-1][:, 0] > 0
    return ver(f"Acierta el {pct(acierto(red, X_NUEVO, Y_NUEVO))} de los puntos nuevos. " + ("Lo mismo que tirar una moneda." if acierto(red, X_NUEVO, Y_NUEVO) < 0.6 else "Ya sabe separar las espirales."),
               puntos("De qué espiral dice que es cada punto", "", "", ("de la primera", X_NUEVO[~dice]), ("de la segunda", X_NUEVO[dice])),
               curvas("Aciertos mientras entrena, de cada 100", "vueltas", ("aciertos", [100 * h for h in historia]), equis=range(20, 601, 20), tope=100))


def pista_datos(opcion):
    return ver("Dos espirales limpias. Una red con varias capas debería poder con ellas.", puntos("Los puntos con los que aprende", "", "", ("primera", X[Y == 0]), ("segunda", X[Y == 1])))


def pista_vueltas(opcion):
    filas = [[n, pct(acierto(entrenar(n)[0], X, Y))] for n in (150, 600, 1800)]
    return ver("Con el triple de vueltas sigue exactamente igual. No va lenta: está parada.", tabla(["Vueltas", "Acierta"], filas))


def entero(x):
    """Con todos sus ceros, para que se vea lo pequeño que es."""
    return num(x, 2) if x >= 0.01 or x == 0 else num(x, 1 - int(np.floor(np.log10(x))) - 1)


def pista_senal(opcion):
    salidas = recorrer(crear(), X)
    filas = [["entrada" if i == 0 else f"capa {i}", entero(float(s.std()))] for i, s in enumerate(salidas[:-1])]
    return ver("Cada capa deja pasar una parte diminuta de lo que recibe. A la última no le llega nada.", tabla(["Dónde", "Cuánto varía la señal"], filas, "La señal, de capa en capa"))


def pista_avisos(opcion):
    red = crear()
    filas = [[f"capa {i + 1}", entero(float(np.abs(g).mean()))] for i, (g, _) in enumerate(cambios(red, X, Y))]
    return ver("Lo que se le pide cambiar a cada peso es casi cero en todas las capas. Con esos avisos no se puede aprender.", tabla(["Capa", "Cambio que se le pide"], filas))
