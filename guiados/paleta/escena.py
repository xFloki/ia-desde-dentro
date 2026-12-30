def con_coma(x, decimales=1):
    return f"{x:.{decimales}f}".replace(".", ",")


def la_foto(mandos):
    f = mandos.get("foto")
    return desempaquetar(f["pixeles"]).reshape(f["alto"], f["ancho"], 3).astype(float) if f else atardecer()


def como_foto(foto, pixeles_por_momento, **mas):
    alto, ancho = foto.shape[:2]
    return dict(tipo="foto", ancho=ancho, alto=alto, fotogramas=[empaquetar(p) for p in pixeles_por_momento], **mas)


def muestras_de(colores, grupo):
    partes = np.bincount(grupo, minlength=len(colores)) / len(grupo)
    return dict(tipo="colores", lista=[[a_hexadecimal(colores[j]), float(partes[j])] for j in np.argsort(-partes)])


def nube(pixeles, colores=None):
    """Cada píxel, en un punto: cuanto más rojo, más a la derecha; cuanto más azul, más arriba."""
    unos = pixeles[np.random.default_rng(0).permutation(len(pixeles))[:700]]
    return dict(tipo="nube", x="más rojo", y="más azul", puntos=[[int(r), int(b), a_hexadecimal((r, g, b))] for r, g, b in unos],
                centros=[] if colores is None else [[float(c[0]), float(c[2]), a_hexadecimal(c)] for c in colores])


def escena(paso, mandos, accion, estado):
    foto = la_foto(mandos)
    if paso == 1:
        pixeles = np.asarray(a_lista(foto))
        bien = pixeles.ndim == 2 and pixeles.shape[1] == 3
        n = f"{len(pixeles):,}".replace(",", ".")
        return dict(vistas=[como_foto(foto, [foto])] + ([nube(pixeles)] if bien else []),
                    frase=f"La foto son {n} píxeles, y cada uno es un punto según su color." if bien else f"Sale algo de forma {pixeles.shape}. Hace falta una fila por píxel, con 3 números.")
    pixeles, k = foto.reshape(-1, 3), int(mandos.get("k", 5))
    if paso == 2:
        n = (estado or 1) + (accion == "otra")
        colores = colores_al_azar(pixeles, k, n)
        grupo = repartir(pixeles, colores)
        return dict(vistas=[como_foto(foto, [pixeles, colores[grupo]], ritmo=900), muestras_de(colores, grupo)], estado=n,
                    frase=f"Con {k} colores cogidos al azar. Cada píxel queda, de media, a {con_coma(error(pixeles, colores, grupo))} de su color.")
    if paso == 3:
        if estado is None or accion == "cero" or len(estado["colores"]) != k or estado["pixeles"] != len(pixeles):
            estado = dict(colores=colores_al_azar(pixeles, k).tolist(), vueltas=0, pixeles=len(pixeles), errores=[])
        colores = np.array(estado["colores"])
        if accion == "vuelta":
            colores = np.asarray(recolocar(pixeles, repartir(pixeles, colores), colores), float)
            estado["vueltas"] += 1
        grupo = repartir(pixeles, colores)
        if accion == "vuelta" or not estado["errores"]:
            estado["errores"].append(error(pixeles, colores, grupo))
        estado["colores"] = colores.tolist()
        return dict(vistas=[como_foto(foto, [colores[grupo]]), muestras_de(colores, grupo), nube(pixeles, colores)], estado=estado,
                    frase=f"Vueltas: {estado['vueltas']}. Error: {' → '.join(con_coma(e) for e in estado['errores'][-6:])}.")
    if paso == 4:
        n = (estado or 1) + (accion == "otra")
        colores, momentos = buscar_paleta(pixeles, colores_al_azar(pixeles, k, n))
        grupo = repartir(pixeles, colores)
        cuales = momentos if len(momentos) <= 12 else [momentos[round(i)] for i in np.linspace(0, len(momentos) - 1, 12)]
        fotos = [np.asarray(c, float)[repartir(pixeles, np.asarray(c, float))] for c in cuales]
        return dict(vistas=[como_foto(foto, fotos, ritmo=160, descargar=True), muestras_de(colores, grupo), nube(pixeles, colores)], estado=n,
                    frase=f"Se ha parado sola tras {len(momentos)} vueltas, con un error de {con_coma(error(pixeles, colores, grupo))}.")
    nueva = a_numeros(PALETAS[mandos["paleta"]])
    colores, _ = buscar_paleta(pixeles, colores_al_azar(pixeles, len(nueva)))
    grupo = repartir(pixeles, colores)
    cambiados = np.asarray(cambiar(colores, nueva), float)
    return dict(vistas=[como_foto(foto, [colores[grupo], cambiados[grupo]], ritmo=700, descargar=True), muestras_de(colores, grupo), muestras_de(cambiados, grupo)],
                frase="Lo oscuro sigue oscuro y lo claro, claro. Por eso se reconoce la foto." if np.all(np.diff(brillo(cambiados)[np.argsort(brillo(colores))]) >= 0)
                else "Hay colores claros donde había sombra: la foto queda en negativo o revuelta.")
