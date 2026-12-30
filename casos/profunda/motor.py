"""Una red profunda que separa dos espirales enredadas. Todas sus capas son iguales."""

CAPAS, ANCHURA = 7, 24


def espirales(n, semilla):
    azar = np.random.default_rng(semilla)
    t = np.linspace(0.3, 1, n)
    giro = np.array([0, np.pi])[:, None] + 1.5 * np.pi * t
    puntos_xy = np.stack([t * np.cos(giro), t * np.sin(giro)], axis=2).reshape(-1, 2)
    return 2 * puntos_xy + azar.normal(0, 0.05, (2 * n, 2)), np.repeat([0.0, 1.0], n)


X, Y = espirales(100, 0)
X_NUEVO, Y_NUEVO = espirales(100, 1)


def crear():
    azar = np.random.default_rng(1)
    tallas = [2] + [ANCHURA] * CAPAS + [1]
    return [[iniciar(a, b, azar), np.zeros(b)] for a, b in zip(tallas, tallas[1:])]


def recorrer(red, x):
    """Lo que sale de cada capa. En las de dentro, lo negativo se queda en cero."""
    salidas = [x]
    for i, (w, b) in enumerate(red):
        z = salidas[-1] @ w + b
        salidas.append(z if i == len(red) - 1 else np.maximum(z, 0))
    return salidas


def cambios(red, x, y):
    """Lo que hay que mover los pesos de cada capa, de atrás hacia delante."""
    salidas = recorrer(red, x)
    aviso = (1 / (1 + np.exp(-np.clip(salidas[-1], -30, 30))) - y[:, None]) / len(x)
    lista = []
    for i in reversed(range(len(red))):
        lista.append((salidas[i].T @ aviso, aviso.sum(0)))
        if i:
            aviso = (aviso @ red[i][0].T) * (salidas[i] > 0)
    return lista[::-1]


def acierto(red, x, y):
    return float(((recorrer(red, x)[-1][:, 0] > 0) == y).mean())


def entrenar(vueltas=600, paso=0.01):
    """Adam: cada peso ajusta su propio paso."""
    red, historia = crear(), []
    m = [[np.zeros_like(p) for p in capa] for capa in red]
    v = [[np.zeros_like(p) for p in capa] for capa in red]
    for t in range(1, vueltas + 1):
        for i, capa in enumerate(cambios(red, X, Y)):
            for j, g in enumerate(capa):
                m[i][j] = 0.9 * m[i][j] + 0.1 * g
                v[i][j] = 0.999 * v[i][j] + 0.001 * g * g
                red[i][j] -= paso * (m[i][j] / (1 - 0.9**t)) / (np.sqrt(v[i][j] / (1 - 0.999**t)) + 1e-8)
        if t % 20 == 0:
            historia.append(acierto(red, X, Y))
    return red, historia
