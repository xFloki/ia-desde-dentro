TOPE = 400000


def sintoma(opcion):
    errores, (a, b) = entrenar(elegir_paso())
    mejor = errores[-1] < errores[0]
    piso = a + b * (80 - METROS.mean()) / METROS.std()
    dice = f"{largo(round(piso) * 1000)} €"
    return ver(f"Un piso de 80 metros, según la IA: {dice}. " + ("Cada vuelta falla menos." if mejor else "Cada vuelta falla más que la anterior."),
               curvas("El error mientras aprende", "vueltas", ("error", errores[:16]), tope=max(errores[0] * 1.1, min(max(errores[:16]), TOPE))))


def pista_mas(opcion):
    filas = []
    for n in (5, 10, 20, 40):
        errores = entrenar(elegir_paso())[0]
        filas.append([n, largo(errores[n])])
    return ver("Cuantas más vueltas da, peor. No es que le falte tiempo.", tabla(["Vueltas", "Error"], filas))


def pista_pisos(opcion):
    recta = np.polyfit(METROS, PRECIO, 1)
    eje = np.array([35, 140])
    return ver("Los datos están limpios y una recta los explica bien. La de la gráfica la ha puesto una fórmula, no la IA.", puntos("Precio de 60 pisos", "metros", "miles de euros", ("pisos", zip(METROS, PRECIO)), linea=zip(eje, np.polyval(recta, eje))))


def pista_huellas(opcion):
    b, camino = 0.0, [0.0]
    for _ in range(6):
        b -= elegir_paso() * cuesta(PRECIO.mean(), b)[1]
        camino.append(b)
    ancho = max(abs(min(camino)), abs(max(camino)))
    eje = np.linspace(-ancho, ancho, 80)
    return ver("Cada punto es una vuelta. Cruza el fondo del valle de un salto y cae más arriba, al otro lado.",
               puntos("Por dónde ha pasado", "inclinación de la recta", "error", ("la IA", [(x, error(PRECIO.mean(), x)) for x in camino]), linea=[(x, error(PRECIO.mean(), x)) for x in eje]))


def pista_signo(opcion):
    ga, gb = cuesta(0, 0)
    filas = []
    for paso in (0.0001, 0.001):
        filas.append([num(paso, 4), num(error(0, 0), 0), num(error(-paso * ga, -paso * gb), 0)])
    return ver("Si se mueve muy poco, el error baja. Va en la dirección correcta.", tabla(["Paso", "Error antes", "Error después"], filas))
