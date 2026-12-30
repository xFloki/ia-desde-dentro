# Trozo suelto: solo no funciona. Se une a motor.py y a lo que escribes en cada paso.
# El programa entero se descarga al terminar en https://xfloki.github.io/ia-desde-dentro/guiados/serpiente.html

if __name__ == "__main__":
    tabla = {}
    for ronda in range(4):
        comidas = entrenar(tabla, 100, ronda * 100, premio)
        print(f"Tras {(ronda + 1) * 100} partidas come {sum(comidas) / len(comidas):.1f} de media.")
    ultima = jugar(tabla)[-1]
    letras = {casilla: "o" for casilla in ultima["cuerpo"]} | {ultima["cuerpo"][0]: "@", ultima["comida"]: "*"}
    print("\n".join(" ".join(letras.get((x, y), ".") for x in range(LADO)) for y in range(LADO)))
    print(f"Una partida suya: ha comido {ultima['comidas']}.")
