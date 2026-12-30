def lote(n):
    return np.array([preparar(d) for d in DIBUJOS[:n]]), ETIQUETAS[:n]


def con_coma(x, decimales=0):
    return f"{x:.{decimales}f}".replace(".", ",")


def tinta(dibujo):
    """Un dibujo en blanco sobre negro, para verlo como foto."""
    gris = np.clip(dibujo, 0, 16).reshape(8, 8, 1) * 255 / 16
    return dict(tipo="foto", ancho=8, alto=8, fotogramas=[empaquetar(np.repeat(gris, 3, axis=2))], pequena=True)


def el_dibujo(mandos):
    """Lo que se ha dibujado o, si no hay nada, una cifra de ejemplo."""
    return np.array(mandos["dibujo"], float).reshape(8, 8) if mandos.get("dibujo") else DIBUJOS[-6]


def barras_de(p, titulo="Lo que apuesta"):
    p = np.asarray(p, float)
    return dict(tipo="barras", titulo=titulo, elegida=int(p.argmax()), filas=[[str(i), float(v), f"{con_coma(v * 100)} %"] for i, v in enumerate(p)])


def mapas(W, titulo):
    """Cada columna de pesos, como un dibujo de 8 x 8: a favor, en contra o indiferente."""
    tope = float(np.abs(W).max()) or 1.0
    return dict(tipo="mapas", titulo=titulo, lado=8, lista=[[str(j) if W.shape[1] == 10 else "", [round(float(v) / tope, 2) for v in W[:, j]]] for j in range(W.shape[1])])


def curva(errores):
    paso = max(1, len(errores) // 60)
    return dict(tipo="curva", x="vueltas", y="Error", cada=paso, series=[dict(nombre="Error", valores=errores[::paso])])


def entrenando(paso, mandos, accion, estado):
    if estado is None or accion == "cero":
        estado = dict(red=None, errores=[])
    red = [np.array(x) for x in estado["red"]] if estado["red"] else [*al_azar()] if paso == 4 else dos_capas_al_azar()
    apuesta = (lambda X: apostar(X, *red)) if paso == 4 else (lambda X: apostar(capa(X, red[0], red[1]), red[2], red[3]))
    errores, ritmo = estado["errores"], mandos["ritmo"] / 100
    if accion == "entrenar":
        X, y = lote(DE_ENTRENAR)
        for _ in range(25):
            errores = errores + [round(float(medir(apuesta(X), y)), 4)]
            red = [*corregir(X, y, *red, ritmo)] if paso == 4 else corregir_dos(X, y, red, ritmo)
    d = el_dibujo(mandos)
    p = apuesta(preparar(d)[None])[0]
    vistas = [barras_de(p, "Lo que apuesta para tu dibujo" if mandos.get("dibujo") else "Lo que apuesta para este ejemplo")]
    if not mandos.get("dibujo"):
        vistas = [tinta(d)] + vistas
    if errores:
        examen = np.array([preparar(x) for x in DIBUJOS[DE_ENTRENAR:]])
        nota = probar(apuesta(examen), ETIQUETAS[DE_ENTRENAR:])
        frase = f"Lleva {len(errores)} vueltas. Acierta el {con_coma(nota * 100, 1)} % de las 360 cifras que nunca ha visto."
        vistas.append(curva(errores))
    else:
        frase = "No ha visto ni una cifra: apuesta a ciegas. Pulsa «Entrenar»."
    vistas.append(mapas(red[0], "Lo que busca cada cifra: verde a favor, rojo en contra" if paso == 4 else "Lo que busca cada detector"))
    return dict(vistas=vistas, frase=frase, estado=dict(red=[np.round(x, 5).tolist() for x in red], errores=errores))


def escena(paso, mandos, accion, estado):
    if paso in (4, 6):
        return entrenando(paso, mandos, accion, estado)
    d = el_dibujo(mandos)
    if paso == 1:
        x = np.asarray(preparar(d), float)
        numeros = x.reshape(-1, 8) if x.size == 64 else x[None]
        lista = [[f"{v:.2f}".rstrip("0").rstrip(".").replace(".", ",") for v in fila] for fila in numeros]
        bien = x.shape == (64,)
        return dict(vistas=[tinta(d), dict(tipo="numeros", titulo="Lo que le llega a la red", filas=lista, valores=(numeros / max(1.0, float(numeros.max()))).round(2).tolist())],
                    frase="Son 64 números en fila; aquí van de ocho en ocho para que reconozcas el dibujo." if bien else
                    f"Tu función devuelve algo de forma {x.shape}, y la red espera 64 números en fila.")
    if paso == 2:
        p = apostar(preparar(d)[None], *al_azar())[0]
        return dict(vistas=[tinta(d), barras_de(p)],
                    frase=f"Suma {con_coma(p.sum(), 2)}. Con pesos al azar apuesta por el {int(p.argmax())}: de momento, no tiene ni idea.")
    if paso == 3:
        i = DE_ENTRENAR + int(mandos["cual"]) - 1
        p = apostar(preparar(DIBUJOS[i])[None], *al_azar())
        buena = int(ETIQUETAS[i])
        error = float(medir(p, ETIQUETAS[[i]]))
        ejes = [k / 50 for k in range(1, 51)]
        return dict(vistas=[tinta(DIBUJOS[i]), barras_de(p[0]),
                            dict(tipo="curva", x="lo que apostó por la buena", y="Error", equis=ejes, punto=[float(p[0, buena]), error],
                                 series=[dict(nombre="Error", valores=[float(medir(np.array([[v, 1 - v]]), np.array([0]))) for v in ejes])])],
                    frase=f"Era un {buena} y le dio un {con_coma(p[0, buena] * 100)} %. Error: {con_coma(error, 2)}.")
    H = capa(preparar(d)[None], *dos_capas_al_azar()[:2])[0]
    tope = float(np.abs(H).max()) or 1.0
    hablan = int((H > 0).sum())
    return dict(vistas=[tinta(d), dict(tipo="barras", titulo="Lo que dice cada uno de los 32 detectores", signo=bool((H < 0).any()), finas=True,
                                       filas=[[str(j + 1), float(v) / tope, con_coma(v, 2)] for j, v in enumerate(H)])],
                frase=f"Hablan {hablan} de {len(H)}." + (" Los que ven algo negativo deberían callarse." if (H < 0).any() else " El resto se calla. Dibuja otra cosa y hablarán otros."))
