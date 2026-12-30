def fotograma(camino, i):
    letras = [list(f.replace("R", ".").replace("P", ".")) for f in PLANO]
    for f in range(ALTO):
        for c in range(ANCHO):
            letras[f][c] = {"#": "#", "*": "o"}.get(letras[f][c], ".")
    letras[PUERTA[0]][PUERTA[1]] = "m"
    for f, c in camino[max(0, i - 3):i]:
        letras[f][c] = "s"
    letras[camino[i][0]][camino[i][1]] = "C"
    return "".join(map("".join, letras))


def pelicula_de(camino):
    return dict(tipo="tablero", filas=ALTO, columnas=ANCHO, etiqueta="El almacén visto desde arriba",
                fotogramas=[fotograma(camino, i) for i in range(len(camino))], ritmo=180)


def sintoma(opcion):
    camino = recorrido(entrenar()[0])
    if camino[-1] == PUERTA:
        return ver(f"Llega a la puerta en {len(camino) - 1} pasos.", pelicula_de(camino))
    return ver(f"Se queda sin batería después de {PASOS} pasos. No ha llegado a la puerta, que es el círculo amarillo. El cuadro verde es la baliza.", pelicula_de(camino))


def media(lista, n=25):
    return [float(np.mean(lista[i:i + n])) for i in range(0, len(lista), n)]


def pista_puntos(opcion):
    historia = entrenar()[1]
    return ver("Cada vez saca más puntos. Según su marcador, lo hace de maravilla.",
               curvas("Puntos por viaje", "viajes de entrenamiento", ("puntos", media([p for p, _ in historia])), equis=range(0, len(historia), 25)))


def pista_llegadas(opcion):
    historia = entrenar()[1]
    return ver("Al principio llegaba alguna vez, por casualidad. Cuanto más aprende, menos llega.",
               curvas("De cada 100 viajes, en cuántos llega", "viajes de entrenamiento", ("llegadas", [100 * x for x in media([ll for _, ll in historia])]), equis=range(0, len(historia), 25), tope=100))


def pista_camino(opcion):
    directo = [SALIDA] + [(4, c) for c in range(1, ANCHO)]
    suyo = recorrido(entrenar()[0])
    return ver("Hay un camino libre hasta la puerta, todo recto. El marcador le da menos puntos que a dar vueltas.",
               pelicula_de(directo), tabla(["Recorrido", "Pasos", "Puntos"], [["Recto a la puerta", len(directo) - 1, puntos_del(directo)], ["El que hace", len(suyo) - 1, puntos_del(suyo)]]))


def pista_mas(opcion):
    filas = []
    for viajes in (700, 1400, 2800):
        camino = recorrido(entrenar(viajes)[0])
        filas.append([viajes, puntos_del(camino), "sí" if camino[-1] == PUERTA else "no"])
    return ver("Entrenar más no cambia nada: sigue dando vueltas.", tabla(["Viajes de entrenamiento", "Puntos", "¿Llega?"], filas))
