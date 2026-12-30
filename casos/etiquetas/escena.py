def nube(titulo, medidas, etiqueta):
    return puntos(titulo, "gramos", "color", ("limón", medidas[etiqueta == 0]), ("naranja", medidas[etiqueta == 1]))


def sintoma(opcion):
    dice = clasificar(MEDIDAS_NUEVAS)
    mal = int((dice != VERDAD_NUEVA).sum())
    return ver(f"De {len(dice)} frutas, {mal} acaban en la caja que no es.", nube("Lo que dice la máquina de cada fruta", MEDIDAS_NUEVAS, dice))


def pista_medidas(opcion):
    return ver("Coloreadas según lo que son de verdad, las frutas forman dos grupos bien separados. El peso y el color bastan.", nube("Lo que es cada fruta de verdad", MEDIDAS_NUEVAS, VERDAD_NUEVA))


def pista_etiquetas(opcion):
    return ver("Hay limones en el grupo de las naranjas, y al revés.", nube("Las frutas con las que aprendió, según su etiqueta", MEDIDAS, ETIQUETA))


def pista_tandas(opcion):
    d = distancias(MEDIDAS, MEDIDAS)
    cerca = np.argsort(d, axis=1)[:, 1:16]
    raro = (ETIQUETA[cerca].mean(1) > 0.5) != ETIQUETA
    return ver("Casi todas las raras se etiquetaron seguidas.", barras("Frutas que no se parecen a las de su etiqueta", [(f"{i + 1} a {i + 40}", raro[i:i + 40].sum(), str(int(raro[i:i + 40].sum()))) for i in range(0, FRUTAS, 40)]))


def pista_bascula(opcion):
    t = [(f"{i + 1} a {i + 40}", num(MEDIDAS[i:i + 40, 0].mean(), 0), num(MEDIDAS[i:i + 40, 1].mean(), 0)) for i in range(0, FRUTAS, 40)]
    return ver("El peso y el color medios bailan un poco en cada tanda, según cuántas naranjas tocaron. Nada raro.", tabla(["Frutas", "Gramos", "Color"], t))
