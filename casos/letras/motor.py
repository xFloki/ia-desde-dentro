"""Cuenta las erres de una palabra. No la lee letra a letra: la recibe en trozos y ha aprendido cuántas erres suele llevar cada uno."""

from collections import Counter

PALABRAS = """rama rosa ratón radio tierra torre carro perro guerra barro cerrar correr borrar arroz arriba terraza
crear grande tren trabajo tres cuatro otro libro sobre padre madre abrir letra negro primo premio precio prisa
carta parte puerta fuerte cuerpo tarde verde norte corto fiesta casa mesa luna sol pan queso leche camino ventana
amar comer vivir cantar bailar hablar mirar soñar pintor doctor color flor calor amor mejor mayor mujer lugar
zapato cocina jardín pájaro número máquina teléfono helado manzana naranja limón tomate""".split()
EXAMEN = "ferrocarril carretera refrigerador murciélago desarrollar interruptor error".split()
UNIONES = 124  # los trozos salen de lo que más se lee, y se decidieron antes de enseñarle a contar


def unir(trozos, par):
    salida, i = [], 0
    while i < len(trozos):
        junto = tuple(trozos[i:i + 2]) == par
        salida.append("".join(par) if junto else trozos[i])
        i += 2 if junto else 1
    return salida


def aprender_trozos():
    """Junta una y otra vez los dos trozos que más veces van seguidos."""
    textos, uniones = [list(p) for p in PALABRAS + EXAMEN], []
    for _ in range(UNIONES):
        pares = Counter(par for t in textos for par in zip(t, t[1:]))
        par = max(pares, key=lambda x: (pares[x], x))
        uniones.append(par)
        textos = [unir(t, par) for t in textos]
    return uniones


TROZOS = aprender_trozos()


def en_trozos(palabra):
    trozos = list(palabra)
    for par in TROZOS:
        trozos = unir(trozos, par)
    return trozos


def entrenar():
    """Reparte las erres de cada palabra entre sus trozos, hasta que cuadren las cuentas."""
    partidas = [trocear(p) for p in PALABRAS]
    vistos = sorted({t for p in partidas for t in p})
    cuenta = np.array([[p.count(t) for t in vistos] for p in partidas], float)
    erres = np.array([p.count("r") for p in PALABRAS], float)
    pesos = np.linalg.solve(cuenta.T @ cuenta + 0.01 * np.eye(len(vistos)), cuenta.T @ erres)
    return dict(zip(vistos, pesos))


def contar_erres(sabe, palabra):
    return round(float(sum(sabe.get(t, 0) for t in trocear(palabra))))
