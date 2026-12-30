# Trozo suelto: solo no funciona. Se une a motor.py y a lo que escribes en cada paso.
# El programa entero se descarga al terminar en https://xfloki.github.io/ia-desde-dentro/guiados/cuatro-en-raya.html

def pintar(tablero):
    letras = {VACIA: ".", PERSONA: "X", RIVAL: "O"}
    print("\n".join(" ".join(letras[x] for x in fila) for fila in reversed(tablero)) + "\n1 2 3 4 5 6 7\n")


def partida(profundidad=5):
    tablero = tablero_nuevo()
    pintar(tablero)
    while True:
        pedida = input("Tu columna, del 1 al 7: ").strip()
        if pedida not in {str(c + 1) for c in libres(tablero)}:
            print("Ahí no se puede.")
            continue
        tablero = soltar(tablero, int(pedida) - 1, PERSONA)
        if not gana(tablero, PERSONA) and libres(tablero):
            notas = notas_por_columna(tablero, RIVAL, lambda t: -podar(t, PERSONA, profundidad - 1, -INFINITO, INFINITO))
            tablero = soltar(tablero, la_mejor(notas), RIVAL)
        pintar(tablero)
        for ficha, frase in ((PERSONA, "Has ganado."), (RIVAL, "Ha ganado tu programa.")):
            if gana(tablero, ficha):
                return print(frase)
        if not libres(tablero):
            return print("Empate.")


if __name__ == "__main__":
    partida()
