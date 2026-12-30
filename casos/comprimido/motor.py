"""Una red pequeña que lee los códigos postales de las cartas, y su versión comprimida a 4 bits.

Las cifras son de E. Alpaydin y C. Kaynak, «Optical Recognition of Handwritten Digits», UCI Machine Learning
Repository (CC BY 4.0). Cada una mide 8 x 8.
"""

FLOJA = 20  # una casilla del escáner tiene el sensor sucio y mide cien veces menos que las demás
X = np.array([int(c, 17) for c in CIFRAS["dibujos"]], float).reshape(-1, 64) / 16
Y = np.array([int(c) for c in CIFRAS["respuestas"]])
LIMPIAS = X.reshape(-1, 8, 8)
DE_ENTRENAR = 700


def entrenar():
    """Una capa: 64 casillas por 10 cifras. Aprende con el sensor sucio, así que esa casilla acaba con pesos enormes."""
    A, y = X[:DE_ENTRENAR], np.eye(10)[Y[:DE_ENTRENAR]]
    W, b = np.zeros((64, 10)), np.zeros(10)
    for _ in range(300):
        z = A @ W + b
        p = np.exp(z - z.max(1, keepdims=True))
        error = (p / p.sum(1, keepdims=True) - y) / len(A)
        W -= 1.0 * (A.T @ error + 0.0005 * W)
        b -= 1.0 * error.sum(0)
    W[FLOJA] *= 100  # aprender con una casilla cien veces más floja da un peso cien veces mayor
    return W, b


PESOS, BASE = entrenar()
X[:, FLOJA] /= 100
EXAMEN, SOLUCIONES = X[DE_ENTRENAR:], Y[DE_ENTRENAR:]


def redondear(pesos, escala, bits=4):
    """Guarda cada peso como un entero de pocos bits. Para usarlo, se multiplica otra vez por la escala."""
    tope = 2 ** (bits - 1) - 1
    return np.clip(np.round(pesos / escala), -tope, tope)


def comprimidos(bits=4):
    escala = escala_de(PESOS, 2 ** (bits - 1) - 1)
    return redondear(PESOS, escala, bits), escala


def lee(pesos, dibujos=None):
    return ((EXAMEN if dibujos is None else dibujos) @ pesos + BASE).argmax(1)


def acierto(pesos):
    return float((lee(pesos) == SOLUCIONES).mean())
