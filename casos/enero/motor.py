"""Calcula cuántos cafés se van a vender mañana: la media de todos los días iguales (los lunes, los martes...) que recuerda."""

azar = np.random.default_rng(6)
DIAS, CAMBIO = 420, 290  # lo que dura el cuaderno, y el día en que la oficina de enfrente pasó a teletrabajar
SEMANA = np.array([180, 205, 200, 190, 150, 60, 45])
VENTAS = (SEMANA[np.arange(DIAS) % 7] * np.where(np.arange(DIAS) < CAMBIO, 1, [0.35, 0.75, 0.75, 0.75, 0.3, 1, 1] * (DIAS // 7))
          + azar.normal(0, 9, DIAS)).round()


def prever(hoy):
    """Lo que se espera vender el día `hoy`, con lo apuntado hasta el día anterior."""
    dias = np.arange(desde_que_dia(hoy), hoy)
    return float(VENTAS[dias[dias % 7 == hoy % 7]].mean())


def error(desde, hasta):
    """Cafés de diferencia por día, de media."""
    return float(np.mean([abs(prever(d) - VENTAS[d]) for d in range(desde, hasta)]))
