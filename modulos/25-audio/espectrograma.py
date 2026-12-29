"""Del sonido a los números: onda, transformada de Fourier y espectrograma mel."""

import sys

import numpy as np

HZ = 8000  # muestras por segundo
NOTAS = {"do": 261.63, "re": 293.66, "mi": 329.63, "fa": 349.23, "sol": 392.00}
MELODIA = "mi mi fa sol sol fa mi re do do re mi".split()


def fft(x: np.ndarray) -> np.ndarray:
    """Cooley-Tukey: una transformada de n puntos son dos de n/2. La longitud, potencia de 2."""
    n = len(x)
    if n == 1:
        return x.astype(complex)
    pares, impares = fft(x[::2]), fft(x[1::2])
    giro = np.exp(-2j * np.pi * np.arange(n // 2) / n) * impares
    return np.concatenate([pares + giro, pares - giro])


def tocar(melodia, rng, duracion=0.25, ruido=0.5) -> np.ndarray:
    t = np.arange(int(duracion * HZ)) / HZ
    notas = [(np.sin(2 * np.pi * NOTAS[n] * t) + 0.4 * np.sin(4 * np.pi * NOTAS[n] * t))
             * np.exp(-3 * t) for n in melodia]
    onda = np.concatenate(notas)
    return onda + rng.normal(0, ruido, len(onda))


def espectrograma(onda, ventana=1024, salto=256):
    """Energía de cada frecuencia en cada instante."""
    inicio = np.arange(0, len(onda) - ventana + 1, salto)
    trozos = onda[inicio[:, None] + np.arange(ventana)] * np.hanning(ventana)
    return np.abs(np.fft.rfft(trozos, axis=1)) ** 2


def filtros_mel(n_filtros=40, ventana=1024):
    """Triángulos estrechos en los graves y anchos en los agudos, como el oído."""
    def a_mel(f):
        return 2595 * np.log10(1 + f / 700)

    centros = 700 * (10 ** (np.linspace(0, a_mel(HZ / 2), n_filtros + 2) / 2595) - 1)
    f = np.fft.rfftfreq(ventana, 1 / HZ)
    izq, cen, der = centros[:-2, None], centros[1:-1, None], centros[2:, None]
    return np.maximum(0, np.minimum((f - izq) / (cen - izq), (der - f) / (der - cen)))


def reconocer(onda, ventana, duracion=0.25) -> list[str]:
    salida, paso = [], int(duracion * HZ)
    for i in range(0, len(onda), paso):
        energia = np.abs(np.fft.rfft(onda[i:i + ventana] * np.hanning(ventana))) ** 2
        f = np.fft.rfftfreq(ventana, 1 / HZ)
        pico = f[(energia * (f < 450)).argmax()]
        salida.append(min(NOTAS, key=lambda n: abs(NOTAS[n] - pico)))
    return salida


def main():
    rng = np.random.default_rng(0)
    x = rng.normal(size=512)
    print(f"1) FFT propia frente a NumPy: diferencia {np.abs(fft(x) - np.fft.fft(x)).max():.1e}")

    onda = tocar(MELODIA, rng)
    print("\n2) Ventana corta o larga: precisión en el tiempo o en la frecuencia")
    for ventana in (256, 1024):
        ok = sum(a == b for a, b in zip(reconocer(onda, ventana), MELODIA))
        print(f"   {ventana:4d} muestras ({1000 * ventana / HZ:3.0f} ms, distingue "
              f"{HZ / ventana:4.1f} Hz): {ok} de {len(MELODIA)} notas")

    mel = np.log10(espectrograma(onda) @ filtros_mel().T + 1e-6)
    print(f"\n3) Espectrograma mel: de {len(onda):,} muestras a {mel.shape[0]}x{mel.shape[1]} = "
          f"{mel.size:,} números")
    tramo = mel[:, :16].T[::-1]
    niveles = np.digitize(tramo, np.quantile(tramo, [0.5, 0.7, 0.85, 0.95]))
    for fila in niveles:
        print("   " + "".join(" .:*#"[v] for v in fila))
    print("   " + "graves abajo, agudos arriba; el tiempo avanza hacia la derecha")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
