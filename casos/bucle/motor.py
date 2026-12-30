"""Escribe cuentos palabra a palabra. Ha leído uno y sabe qué palabra suele venir detrás de cada una."""

from collections import Counter, defaultdict

CUENTO = """el zorro vivía en el bosque y el lobo vivía en la montaña . una noche el zorro oyó un ruido en la nieve y salió a mirar .
en la nieve había una niña que buscaba el camino de su casa . el zorro le dijo que el camino pasaba por el bosque y que el bosque de noche era frío .
la niña le dio un trozo de pan y el zorro la llevó hasta el río . en el río el lobo bebía agua y miraba la luna .
el lobo preguntó quién era la niña y la niña dijo que tenía frío y sueño . entonces el lobo la llevó en la espalda hasta la puerta de su casa .
la madre de la niña abrió la puerta y vio un lobo y un zorro en la nieve . les dio pan y leche y desde esa noche el lobo y el zorro duermen junto al fuego .""".split()

SIGUE = defaultdict(Counter)
for a, b in zip(CUENTO, CUENTO[1:]):
    SIGUE[a][b] += 1


def siguientes(palabra):
    """Las palabras que pueden venir detrás, de más a menos probable, y sus probabilidades."""
    lista = sorted(SIGUE[palabra].items(), key=lambda x: (-x[1], x[0]))
    total = sum(n for _, n in lista)
    return [p for p, _ in lista], np.array([n / total for _, n in lista])


def escribir(comienzo, semilla=0, largo=45):
    azar = np.random.default_rng(semilla)
    texto_nuevo = comienzo.split()
    for _ in range(largo):
        texto_nuevo.append(elegir(*siguientes(texto_nuevo[-1]), azar))
    return texto_nuevo


def repetido(palabras, n=6):
    """Qué parte de las secuencias de seis palabras ya había salido antes en el mismo texto."""
    grupos = [tuple(palabras[i:i + n]) for i in range(len(palabras) - n + 1)]
    return 1 - len(set(grupos)) / len(grupos)
