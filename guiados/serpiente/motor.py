"""Una serpiente que aprende sola. Las reglas del juego: las funciones que faltan las escribes tú."""

import random

LADO = 10
RUMBOS = [(0, -1), (1, 0), (0, 1), (-1, 0)]  # arriba, derecha, abajo, izquierda: lo que cambian x e y
SIGUE, IZQUIERDA, DERECHA = GIROS = (0, 1, 2)
RITMO = 0.2     # cuánto cambia la tabla con cada experiencia
PACIENCIA = 0.9  # cuánto cuenta lo que venga después


def girar(rumbo, giro):
    return (rumbo + (0, -1, 1)[giro]) % 4


def poner_comida(cuerpo):
    return random.choice([(x, y) for x in range(LADO) for y in range(LADO) if (x, y) not in cuerpo])


def partida_nueva():
    cuerpo = [(5, 5), (5, 6), (5, 7)]  # la primera casilla es la cabeza
    return dict(cuerpo=cuerpo, rumbo=0, comida=poner_comida(cuerpo), comidas=0, hambre=0, viva=True)


def vecina(cuerpo, rumbo, giro):
    """La casilla que pisaría la cabeza si hiciera ese giro."""
    return avanzar(cuerpo[0], girar(rumbo, giro))


def donde(cabeza, rumbo, comida):
    """La comida vista desde la cabeza: (delante 1 o detrás -1, derecha 1 o izquierda -1). Un 0 es a la misma altura."""
    dx, dy = comida[0] - cabeza[0], comida[1] - cabeza[1]
    fx, fy = RUMBOS[rumbo]
    signo = lambda n: (n > 0) - (n < 0)  # noqa: E731
    return signo(dx * fx + dy * fy), signo(dy * fx - dx * fy)


def mover(p, giro):
    """Da un paso y devuelve (ha comido, ha muerto)."""
    p["rumbo"] = girar(p["rumbo"], giro)
    casilla = avanzar(p["cuerpo"][0], p["rumbo"])
    p["hambre"] += 1
    choque = choca(casilla, p["cuerpo"]) if "choca" in globals() else False
    if choque or p["hambre"] > LADO * LADO:
        p["viva"] = False
        return False, True
    p["cuerpo"].insert(0, casilla)
    if casilla != p["comida"]:
        p["cuerpo"].pop()
        return False, False
    p["comidas"], p["hambre"] = p["comidas"] + 1, 0
    if len(p["cuerpo"]) == LADO * LADO:
        p["viva"] = False
    else:
        p["comida"] = poner_comida(p["cuerpo"])
    return True, False


def lo_que_ve(p):
    return mirar(p["cuerpo"], p["rumbo"], p["comida"])


def premio_de_siempre(ha_comido, ha_muerto, se_acerca):
    return 10 if ha_comido else -10 if ha_muerto else 0


def distancia(p):
    (x, y), (cx, cy) = p["cuerpo"][0], p["comida"]
    return abs(x - cx) + abs(y - cy)


def entrenar(tabla, partidas, hechas=0, premiar=premio_de_siempre):
    """Juega y aprende. Al principio prueba mucho al azar; con la experiencia, cada vez menos."""
    comidas = []
    for n in range(hechas, hechas + partidas):
        p, explora = partida_nueva(), max(0.01, 0.5 * (1 - n / 200))
        antes = lo_que_ve(p)
        while p["viva"]:
            giro, lejos = elegir(tabla.setdefault(antes, [0, 0, 0]), explora), distancia(p)
            ha_comido, ha_muerto = mover(p, giro)
            despues = lo_que_ve(p) if p["viva"] else antes
            tabla.setdefault(despues, [0, 0, 0])
            aprender(tabla, antes, giro, premiar(ha_comido, ha_muerto, distancia(p) < lejos), despues, not p["viva"])
            antes = despues
        comidas.append(p["comidas"])
    return comidas


def jugar(tabla, explora=0.0):
    """Una partida entera sin aprender. Devuelve una copia de cada momento."""
    p = partida_nueva()
    momentos = [dict(p, cuerpo=p["cuerpo"][:])]
    while p["viva"]:
        mover(p, elegir(tabla.get(lo_que_ve(p), [0, 0, 0]), explora))
        momentos.append(dict(p, cuerpo=p["cuerpo"][:]))
    return momentos
