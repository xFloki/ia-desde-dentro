def la_curva():
    return ajustar(X, Y, elegir_grado(X, Y))


def dibujo(curva, x, y, nombre):
    eje = np.linspace(X.min(), X.max(), 160)
    return puntos("Barras vendidas según la temperatura", "grados", "barras", (nombre, zip(x, y)), linea=zip(eje, np.clip(predecir(curva, eje), 0, 320)))


def sintoma(opcion):
    curva = la_curva()
    if opcion == "Los días de la libreta":
        return ver(f"Se equivoca en {num(error(curva, X, Y))} barras de media.", dibujo(curva, X, Y, "días de la libreta"))
    return ver(f"Se equivoca en {num(error(curva, X_NUEVO, Y_NUEVO))} barras de media.", dibujo(curva, X_NUEVO, Y_NUEVO, "días nuevos"))


def pista_grados(opcion):
    lista = [ajustar(X, Y, g) for g in GRADOS]
    return ver(f"La IA ha elegido una curva que puede doblarse {elegir_grado(X, Y) - 1} veces.",
               curvas("Error en barras", "veces que puede doblarse", ("con la libreta", [error(c, X, Y) for c in lista]),
                      ("con días nuevos", [error(c, X_NUEVO, Y_NUEVO) for c in lista]), equis=[g - 1 for g in GRADOS], tope=30))


def pista_datos(opcion):
    raros = np.abs(Y - ventas_reales(X)) > 45
    filas = [(num(x), round(y)) for x, y in zip(X, Y)]
    return ver(f"Son {len(X)} días. Apuntes imposibles o muy raros: {int(raros.sum())}.", tabla(["Grados", "Barras"], filas[::2], "La libreta, un día sí y otro no"))


def pista_tiempo(opcion):
    return ver("Los días nuevos tienen las mismas temperaturas y ventas parecidas. El barrio no ha cambiado de costumbres.",
               puntos("Libreta y días nuevos, juntos", "grados", "barras", ("libreta", zip(X, Y)), ("días nuevos", zip(X_NUEVO, Y_NUEVO))))


def pista_repetir(opcion):
    """Se quita un día de la libreta y se vuelve a entrenar."""
    eje, g = np.linspace(X.min(), X.max(), 60), elegir_grado(X, Y)
    series = []
    for quitar in (3, 9, 14):
        queda = np.arange(len(X)) != quitar
        series.append((f"sin el día {quitar + 1}", np.clip(predecir(ajustar(X[queda], Y[queda], g), eje), 0, 320)))
    return ver("Solo falta un día en cada una, y las curvas no se parecen en los huecos.", curvas("Tres curvas, cada una sin un día", "grados", *series, equis=eje, tope=320))
