"""Escucha el motor de una lavadora y dice si el rodamiento está roto. Compara con la grabación más parecida que conoce."""

azar = np.random.default_rng(3)
LAVADORAS, GRABACIONES = 40, 8


def grabar(cuantas, primera=0):
    """Cada lavadora tiene su propio sonido, muy marcado. El rodamiento roto lo cambia solo un poco."""
    maquina = np.repeat(np.arange(cuantas), GRABACIONES)
    rota = np.arange(cuantas) % 2
    suyo = azar.normal(0, 1, (cuantas, 10))
    suyo[:, 0] += 2.2 * rota
    return suyo[maquina] + azar.normal(0, 0.12, (len(maquina), 10)), rota[maquina], maquina + primera


SONIDO, ROTA, MAQUINA = grabar(LAVADORAS)
SONIDO_NUEVO, ROTA_NUEVO, MAQUINA_NUEVA = grabar(60, LAVADORAS)  # lavadoras que nadie había grabado


def parecidas(conocidas, sonido):
    """Para cada sonido, qué grabación conocida es la más cercana."""
    return ((sonido[:, None] - conocidas[None]) ** 2).sum(2).argmin(1)


def nota(estudia, etiquetas, sonido, verdad):
    return float((etiquetas[parecidas(estudia, sonido)] == verdad).mean())


def nota_del_examen():
    examen = repartir(MAQUINA)
    return nota(SONIDO[~examen], ROTA[~examen], SONIDO[examen], ROTA[examen])


def nota_en_la_calle():
    return nota(SONIDO, ROTA, SONIDO_NUEVO, ROTA_NUEVO)
