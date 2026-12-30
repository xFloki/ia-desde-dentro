"""Un robot de reparto que aprende solo, a base de puntos, a llegar a la puerta."""

PLANO = ["..........",
         ".####.###.",
         ".#..#...#.",
         ".#..###.#.",
         "R...*....P"]
ALTO, ANCHO = len(PLANO), len(PLANO[0])
SALIDA, PUERTA, BALIZA = (4, 0), (4, 9), (4, 4)
MOVER = [(-1, 0), (0, 1), (1, 0), (0, -1)]  # arriba, derecha, abajo, izquierda
PASOS = 40  # lo que dura la batería


def avanzar(sitio, hacia):
    f, c = sitio[0] + MOVER[hacia][0], sitio[1] + MOVER[hacia][1]
    libre = 0 <= f < ALTO and 0 <= c < ANCHO and PLANO[f][c] != "#"
    return (f, c) if libre else sitio


def entrenar(viajes=700, semilla=0):
    """Aprende cuántos puntos vale cada movimiento desde cada casilla. Devuelve la tabla y los puntos de cada viaje."""
    azar = np.random.default_rng(semilla)
    valor = np.zeros((2, ALTO, ANCHO, 4))  # el 2: si ya ha pasado por la baliza o no
    historia = []
    for viaje in range(viajes):
        sitio, vista, total = SALIDA, 0, 0
        for _ in range(PASOS):
            a = int(azar.integers(4)) if azar.random() < max(0.05, 1 - viaje / 400) else int(valor[vista][sitio].argmax())
            nuevo = avanzar(sitio, a)
            premio = puntos_por(nuevo, bool(vista))
            vista_nueva = int(vista or nuevo == BALIZA)
            futuro = 0 if nuevo == PUERTA else 0.95 * valor[vista_nueva][nuevo].max()
            valor[vista][sitio][a] += 0.3 * (premio + futuro - valor[vista][sitio][a])
            sitio, vista, total = nuevo, vista_nueva, total + premio
            if sitio == PUERTA:
                break
        historia.append((total, sitio == PUERTA))
    return valor, historia


def recorrido(valor):
    """Las casillas por las que pasa cuando hace lo que ha aprendido."""
    sitio, vista, camino = SALIDA, 0, [SALIDA]
    while len(camino) <= PASOS and sitio != PUERTA:
        sitio = avanzar(sitio, int(valor[vista][sitio].argmax()))
        vista = int(vista or sitio == BALIZA)
        camino.append(sitio)
    return camino


def puntos_del(camino):
    vista, total = False, 0
    for sitio in camino[1:]:
        total += puntos_por(sitio, vista)
        vista = vista or sitio == BALIZA
    return total
