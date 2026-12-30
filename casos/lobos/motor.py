"""Mira una foto de 12 x 12 y dice si es un lobo o un perro. Es una sola neurona: un peso por píxel."""

azar = np.random.default_rng(2)
LADO = 12
CAJA = (slice(3, 9), slice(3, 9))  # dónde está la cabeza del animal en la foto
CABEZA = np.full((6, 6), 0.5)
CABEZA[3, 1] = CABEZA[3, 4] = 0.1  # los ojos
CABEZA[5, 2:4] = 0.15  # el hocico
LOBO, PERRO = CABEZA.copy(), CABEZA.copy()
LOBO[0, [0, 5]] = LOBO[1, [0, 5]] = 0.85  # orejas de punta
PERRO[2:5, [0, 5]] = 0.2  # orejas caídas


def fotografiar(es_lobo, nieve):
    foto = np.where(nieve, 0.88, 0.32) + azar.normal(0, 0.07, (LADO, LADO))
    foto[CAJA] = (LOBO if es_lobo else PERRO) + azar.normal(0, 0.12, (6, 6))
    return np.clip(foto, 0, 1)


def album(cuantas, con_nieve):
    """La mitad son lobos. `con_nieve`: qué parte de los lobos, y de los perros, sale en la nieve."""
    es_lobo = np.arange(cuantas) % 2 == 0
    nieve = azar.random(cuantas) < np.where(es_lobo, *con_nieve)
    return np.array([fotografiar(x, n) for x, n in zip(es_lobo, nieve)]), es_lobo, nieve


FOTOS, ES_LOBO, NIEVE = album(160, (0.97, 0.03))  # los lobos, en la nieve; los perros, en el parque
FOTOS_NUEVAS, ES_LOBO_NUEVAS, NIEVE_NUEVAS = album(200, (0.5, 0.5))


def entrenar(vueltas=300, paso=0.05):
    X = np.array([preparar(f) for f in FOTOS]).reshape(len(FOTOS), -1) - 0.5
    pesos, umbral = np.zeros(X.shape[1]), 0.0
    for _ in range(vueltas):
        fallo = 1 / (1 + np.exp(-(X @ pesos + umbral))) - ES_LOBO
        pesos -= paso * X.T @ fallo / len(X) * 4
        umbral -= paso * fallo.mean() * 4
    return pesos, umbral


def es_lobo(red, foto):
    """La probabilidad de que sea un lobo."""
    return float(1 / (1 + np.exp(-((preparar(foto).ravel() - 0.5) @ red[0] + red[1]))))


def aciertos(red, fotos, verdad):
    return float(np.mean([(es_lobo(red, f) > 0.5) == v for f, v in zip(fotos, verdad)]))
