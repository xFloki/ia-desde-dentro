"""Predecir lo que viene: rivales sencillos, exámenes sin trampa y lo que no se puede saber."""

import sys

import numpy as np

from minia import MLP, Adam, Tensor

HORIZONTE = 14  # se predicen dos semanas


def ventas(rng, dias=1100):
    """Tres años de una panadería inventada: sube despacio, vende más el fin de semana y en verano, y cierra algún festivo."""
    t = np.arange(dias)
    semana = np.array([0.85, 0.80, 0.85, 0.95, 1.10, 1.35, 1.10])[t % 7]
    anual = 1 + 0.18 * np.sin(2 * np.pi * (t - 100) / 365)
    ruido = np.zeros(dias)
    for i in range(1, dias):
        ruido[i] = 0.6 * ruido[i - 1] + rng.normal(0, 0.05)  # una buena racha dura unos días
    y = 200 * (1 + 0.0004 * t) * semana * anual * (1 + ruido)
    y[rng.choice(dias, 12, replace=False)] *= 0.3  # cerrado por la tarde
    return y


# --- los rivales que hay que ganar --------------------------------------------------------------------
def como_ayer(pasado):
    return np.full(HORIZONTE, pasado[-1])


def como_la_semana_pasada(pasado):
    return np.tile(pasado[-7:], HORIZONTE // 7 + 1)[:HORIZONTE]


def media_de_semanas(pasado, semanas=4):
    return np.tile(pasado[-7 * semanas:].reshape(semanas, 7).mean(0), HORIZONTE // 7 + 1)[:HORIZONTE]


def suavizado(pasado, a=0.15, c=0.15):
    """Holt-Winters sin tendencia: un nivel y siete días, y cada dato nuevo los corrige un poco."""
    nivel, dia = pasado[:28].mean(), pasado[:28].reshape(4, 7).mean(0) / pasado[:28].mean()
    dia = dia.copy()
    for t, y in enumerate(pasado):
        antes = nivel
        nivel += a * (y / dia[t % 7] - nivel)
        dia[t % 7] += c * (y / antes - dia[t % 7])
    return nivel * dia[(len(pasado) + np.arange(HORIZONTE)) % 7]


# --- los que aprenden: de los últimos 28 días a los 14 siguientes ---------------------------------------
def ventanas(y, mira=28):
    n = len(y) - mira - HORIZONTE + 1
    X = np.array([y[i:i + mira] for i in range(n)])
    Y = np.array([y[i + mira:i + mira + HORIZONTE] for i in range(n)])
    return X, Y


def lineal(pasado, freno=1.0, mira=28):
    """Cada día futuro es una suma con pesos de los 28 últimos. Se resuelve de una vez."""
    X, Y = ventanas(pasado, mira)
    m = X.mean(1, keepdims=True)  # cada ventana se mide en relación a su propia media
    X, Y = np.hstack([X / m, np.ones_like(m)]), Y / m
    W = np.linalg.solve(X.T @ X + freno * np.eye(X.shape[1]), X.T @ Y)
    m = pasado[-mira:].mean()
    return np.append(pasado[-mira:] / m, 1) @ W * m


def red(pasado, mira=28, pasos=300, semilla=0):
    """Lo mismo con una red de una capa oculta."""
    rng = np.random.default_rng(semilla)
    X, Y = ventanas(pasado, mira)
    m = X.mean(1, keepdims=True)
    X, Y = (X / m - 1).astype(np.float32), (Y / m - 1).astype(np.float32)
    modelo = MLP([mira, 32, HORIZONTE], rng)
    opt = Adam(modelo.parametros(), lr=3e-3, decaimiento=1e-2)
    for _ in range(pasos):
        i = rng.integers(0, len(X), 64)
        ((modelo(Tensor(X[i])) - Y[i]) ** 2).mean().backward()
        opt.paso()
    m = pasado[-mira:].mean()
    return (modelo(Tensor((pasado[-mira:][None] / m - 1).astype(np.float32))).datos[0] + 1) * m


# --- el examen ---------------------------------------------------------------------------------------------
def cortes(y, cuantos=12):
    """Origen móvil: se entrena con todo lo anterior al corte y se examina con las dos semanas siguientes."""
    fin = len(y) - HORIZONTE
    return [fin - 28 * k for k in reversed(range(cuantos))]


def error_relativo(y, predice, cuantos=12):
    """Error medio, dividido entre el de repetir la semana anterior en los mismos días. Menos de 1 es ganarle."""
    suyo = ingenuo = 0.0
    for c in cortes(y, cuantos):
        real = y[c:c + HORIZONTE]
        suyo += np.abs(real - predice(y[:c])).mean()
        ingenuo += np.abs(real - como_la_semana_pasada(y[:c])).mean()
    return suyo / ingenuo


def por_cercania(y, conocidos, cuales, vecinos=4):
    """Predice un día a partir de los días conocidos más cercanos en el calendario, corregidos por el día de la semana."""
    semana = np.array([y[conocidos[conocidos % 7 == d]].mean() for d in range(7)]) / y[conocidos].mean()
    nivel = y / semana[np.arange(len(y)) % 7]
    cerca = conocidos[np.argsort(np.abs(cuales[:, None] - conocidos), 1)[:, :vecinos]]
    return nivel[cerca].mean(1) * semana[cuales % 7]


def examen_con_trampa(y, semilla=0):
    """El mismo modelo con dos exámenes. En uno, los días se barajan; en el otro, el examen siempre es posterior."""
    def por_fechas(pasado):
        c = len(pasado)
        return por_cercania(np.append(pasado, np.zeros(HORIZONTE)), np.arange(c), np.arange(c, c + HORIZONTE))

    dias = np.random.default_rng(semilla).permutation(np.arange(7, len(y)))
    examen, conocidos = dias[:len(dias) // 5], np.sort(dias[len(dias) // 5:])
    al_azar = np.abs(por_cercania(y, conocidos, examen) - y[examen]).mean() / np.abs(y[examen - 7] - y[examen]).mean()
    return {"al azar": float(al_azar), "por fechas": float(error_relativo(y, por_fechas))}


def bandas(y, predice, confianza=0.8, cuantos=40, paso=14):
    """Una banda en vez de un número: se mide cuánto falló antes y se ensancha lo justo (predicción conforme)."""
    fin = len(y) - HORIZONTE
    fallos = np.array([(y[c:c + HORIZONTE] - predice(y[:c])) / y[c - 28:c].mean()
                       for c in (fin - paso * k for k in reversed(range(cuantos)))])
    calibra, examen = fallos[:cuantos // 2], fallos[cuantos // 2:]
    ancho = np.quantile(np.abs(calibra), confianza)
    return float(ancho), float((np.abs(examen) <= ancho).mean())


MODELOS = {"como ayer": como_ayer, "como la semana pasada": como_la_semana_pasada, "media de cuatro semanas": media_de_semanas,
           "suavizado exponencial": suavizado, "lineal sobre 28 días": lineal, "red neuronal": red}


def main():
    y = ventas(np.random.default_rng(0))
    print("Ventas diarias de diez panaderías durante tres años. Se predicen dos semanas, doce veces en cada una.\n")
    print(f"{'':<28}{'error':>6}   comparado con repetir la semana pasada")
    tiendas = [ventas(np.random.default_rng(s)) for s in range(10)]
    for nombre, f in MODELOS.items():
        v = np.mean([error_relativo(t, f) for t in tiendas])
        print(f"{nombre:<28}{v:>6.2f}   {'█' * round(v * 20)}")

    print("\nEl mismo modelo, con dos exámenes")
    notas = [examen_con_trampa(t) for t in tiendas]
    for nombre in notas[0]:
        print(f"   reparto {nombre:<12}{np.mean([n[nombre] for n in notas]):>6.2f}")

    print("\nUna banda que debería acertar el 80 % de las veces")
    for nombre in ("como la semana pasada", "suavizado exponencial"):
        ancho, acierta = np.mean([bandas(t, MODELOS[nombre]) for t in tiendas], 0)
        print(f"   {nombre:<24}±{ancho:.1%} de la venta media, y contiene el {acierta:.0%} de los días")

    print("\nCuando el mundo cambia: abren otra panadería enfrente y se vende un 35 % menos. Error al predecir...")
    print(f"{'':<28}{'el mismo día':>14}{'una semana después':>20}{'cuatro semanas':>16}")
    for nombre in ("como la semana pasada", "suavizado exponencial", "lineal sobre 28 días"):
        fila = []
        for d in (0, 7, 28):
            v = []
            for t in tiendas:
                y, c = t.copy(), len(t) - 60 + d
                y[-60:] *= 0.65
                real = y[c:c + HORIZONTE]
                v.append(np.abs(real - MODELOS[nombre](y[:c])).mean() / real.mean())
            fila.append(np.mean(v))
        print(f"{nombre:<28}{fila[0]:>14.0%}{fila[1]:>20.0%}{fila[2]:>16.0%}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
