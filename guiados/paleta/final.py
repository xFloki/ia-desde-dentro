# Trozo suelto: solo no funciona. Se une a motor.py y a lo que escribes en cada paso.
# El programa entero se descarga al terminar en https://xfloki.github.io/ia-desde-dentro/guiados/paleta.html

def guardar_png(ruta, foto):
    """Un PNG, solo con la biblioteca estándar."""
    alto, ancho, _ = foto.shape
    crudo = b"".join(b"\x00" + fila.astype(np.uint8).tobytes() for fila in foto)
    trozo = lambda tipo, d: struct.pack(">I", len(d)) + tipo + d + struct.pack(">I", zlib.crc32(tipo + d))  # noqa: E731
    Path(ruta).write_bytes(b"\x89PNG\r\n\x1a\n" + trozo(b"IHDR", struct.pack(">IIBBBBB", ancho, alto, 8, 2, 0, 0, 0))
                           + trozo(b"IDAT", zlib.compress(crudo, 9)) + trozo(b"IEND", b""))


if __name__ == "__main__":
    nombre = sys.argv[1] if len(sys.argv) > 1 else "neón"
    foto = atardecer(480, 320)
    pixeles, nueva = a_lista(foto), a_numeros(PALETAS[nombre])
    colores, momentos = buscar_paleta(pixeles, colores_al_azar(pixeles, len(nueva)))
    print(f"Los {len(colores)} colores de la foto, tras {len(momentos)} vueltas: " + " ".join(a_hexadecimal(c) for c in colores))
    guardar_png(f"atardecer-{nombre}.png", cambiar(colores, nueva)[repartir(pixeles, colores)].reshape(foto.shape))
    print(f"Guardada en atardecer-{nombre}.png. Prueba también con: {', '.join(PALETAS)}")
