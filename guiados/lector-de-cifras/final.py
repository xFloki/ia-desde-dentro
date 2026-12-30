# Trozo suelto: solo no funciona. Se une a motor.py y a lo que escribes en cada paso.
# El programa entero se descarga al terminar en https://xfloki.github.io/ia-desde-dentro/guiados/lector-de-cifras.html

if __name__ == "__main__":
    X = np.array([preparar(d) for d in DIBUJOS])
    corte, red = DE_ENTRENAR, dos_capas_al_azar()
    for vuelta in range(1, 601):
        red = corregir_dos(X[:corte], ETIQUETAS[:corte], red, 0.5)
        if vuelta % 100 == 0:
            P = apostar(capa(X[corte:], *red[:2]), *red[2:])
            print(f"Vuelta {vuelta}: error {medir(P, ETIQUETAS[corte:]):.3f}, acierta el {probar(P, ETIQUETAS[corte:]):.1%} de las que no ha visto.")
    falla = corte + int(np.flatnonzero(P.argmax(1) != ETIQUETAS[corte:])[0])
    print(f"\nUna en la que falla. Era un {ETIQUETAS[falla]}:")
    print("\n".join("".join(" .:oO#"[int(v // 3)] * 2 for v in fila) for fila in DIBUJOS[falla]))
