"""Decir qué hay, dónde está y qué píxeles ocupa."""

import argparse
import os
import sys
from concurrent.futures import ProcessPoolExecutor

os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")  # una red en cada procesador

import numpy as np  # noqa: E402

from minia import Adam, Lineal, Modulo, Tensor, concatenar, entropia_cruzada  # noqa: E402

LADO, CLASES = 32, ("círculo", "cuadrado", "cruz")


# --- los dibujos ----------------------------------------------------------------------------------
def escena(rng):
    """De una a cuatro figuras con ruido. Devuelve la imagen, el mapa de píxeles y las cajas."""
    img, mapa, cajas = np.zeros((LADO, LADO)), np.zeros((LADO, LADO), int), []
    for _ in range(rng.integers(1, 5)):
        r, clase = rng.integers(4, 7), rng.integers(3)
        f, c = rng.integers(r, LADO - r, 2)
        caja = (c - r, f - r, c + r, f + r)
        if any(solape(caja, otra) > 0.1 for _, otra in cajas):
            continue
        y, x = np.mgrid[:LADO, :LADO] + 0.5
        dy, dx = np.abs(y - f), np.abs(x - c)
        dentro = [dy**2 + dx**2 < r**2, np.maximum(dy, dx) < r, (np.maximum(dy, dx) < r) & (np.minimum(dy, dx) < r / 3)][clase]
        img[dentro], mapa[dentro] = rng.uniform(0.5, 1), clase + 1
        cajas.append((int(clase), caja))
    return img + rng.normal(0, 0.15, img.shape), mapa, cajas


def lote(rng, n):
    imgs, mapas, cajas = zip(*(escena(rng) for _ in range(n)))
    return np.array(imgs, np.float32)[..., None], np.array(mapas), cajas


# --- las piezas -------------------------------------------------------------------------------------
class Conv(Modulo):
    """Convolución de 3×3. La imagen se desplaza nueve veces y cada copia tiene sus pesos."""

    def __init__(self, entra, sale, rng):
        self.W = Tensor(rng.normal(0, np.sqrt(2 / (9 * entra)), (9, entra, sale)), entrenable=True)
        self.b = Tensor(np.zeros(sale), entrenable=True)

    def __call__(self, x: Tensor) -> Tensor:
        W, (n, h, w, _) = self.W, x.forma
        borde = np.pad(x.datos, ((0, 0), (1, 1), (1, 1), (0, 0)))
        trozos = [(slice(None), slice(i, i + h), slice(j, j + w)) for i in range(3) for j in range(3)]

        def repartir(g):
            atras, gW, g = np.zeros_like(borde), np.zeros_like(W.datos), g.reshape(-1, g.shape[-1])
            for k, t in enumerate(trozos):
                gW[k] = borde[t].reshape(len(g), -1).T @ g
                atras[t] += (g @ W.datos[k].T).reshape(n, h, w, -1)
            W._sumar_grad(gW)
            x._sumar_grad(atras[:, 1:-1, 1:-1])

        y = sum(borde[t] @ W.datos[k] for k, t in enumerate(trozos))
        return x._nuevo(y, (x, W), repartir) + self.b


def bajar(x: Tensor) -> Tensor:
    """La mitad de lado: cada cuadro de 2×2 se queda en su media."""
    n, h, w, c = x.forma
    return x.reshape(n, h // 2, 2, w // 2, 2, c).mean(4).mean(2)


def subir(x: Tensor) -> Tensor:
    """El doble de lado: cada píxel se repite en un cuadro de 2×2."""
    n, h, w, c = x.forma
    unos = Tensor(np.ones((1, 1, 2, 1, 2, 1), np.float32))
    return (x.reshape(n, h, 1, w, 1, c) * unos).reshape(n, 2 * h, 2 * w, c)


# --- segmentar: una clase por píxel ---------------------------------------------------------------------
class UNet(Modulo):
    """Baja para entender, sube para señalar, y los atajos recuperan el detalle."""

    def __init__(self, rng, d=12, atajos=True, bajadas=2):
        self.atajos, self.bajadas = atajos, bajadas
        anchos = [d * 2**i for i in range(bajadas + 1)]
        self.baja = [Conv(a, b, rng) for a, b in zip([1] + anchos, anchos)]
        self.sube = [Conv(anchos[i + 1] + anchos[i] * atajos, anchos[i], rng) for i in reversed(range(bajadas))]
        self.fin = Lineal(d, 1 + len(CLASES), rng)

    def __call__(self, x):
        guardado, h = [], self.baja[0](Tensor(x)).relu()
        for capa in self.baja[1:]:
            guardado.append(h)
            h = capa(bajar(h)).relu()
        for capa in self.sube:
            h, fino = subir(h), guardado.pop()
            h = capa(concatenar([h, fino]) if self.atajos else h).relu()
        return self.fin(h)


class DeCerca(Modulo):
    """Tres convoluciones seguidas: cada píxel solo ve 7×7 a su alrededor."""

    def __init__(self, rng, d=24):
        self.capas, self.fin = [Conv(1, d, rng), Conv(d, d, rng), Conv(d, d, rng)], Lineal(d, 1 + len(CLASES), rng)

    def __call__(self, x):
        h = Tensor(x)
        for capa in self.capas:
            h = capa(h).relu()
        return self.fin(h)


def entrenar_mapa(red, rng, pasos, tamano=16):
    opt = Adam(red.parametros(), lr=3e-3)
    for paso in range(pasos):
        x, mapa, _ = lote(rng, tamano)
        entropia_cruzada(red(x).reshape(-1, 1 + len(CLASES)), mapa.ravel()).backward()
        opt.lr = 3e-3 * (1 - 0.9 * paso / pasos)
        opt.paso()
    return red


def iou_por_clase(dicho, real) -> np.ndarray:
    """De los píxeles que son o se dicen de una clase, cuántos coinciden."""
    return np.array([((dicho == c) & (real == c)).sum() / max(1, ((dicho == c) | (real == c)).sum())
                     for c in range(1 + len(CLASES))])


# --- detectar: una caja por objeto --------------------------------------------------------------------------
def solape(a, b) -> float:
    """IoU: superficie común entre superficie total de las dos cajas."""
    ancho, alto = min(a[2], b[2]) - max(a[0], b[0]), min(a[3], b[3]) - max(a[1], b[1])
    comun = max(0, ancho) * max(0, alto)
    return comun / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - comun)


def sin_repetir(cajas, tope=0.5):
    """NMS: se queda con la más segura y descarta las que la pisan, una y otra vez."""
    quedan, pendientes = [], sorted(cajas, key=lambda c: -c[0])
    while pendientes:
        mejor = pendientes.pop(0)
        quedan.append(mejor)
        pendientes = [c for c in pendientes if solape(c[2], mejor[2]) < tope]
    return quedan


class Detector(Modulo):
    """La imagen acaba en una rejilla de 8×8. Cada casilla dice si ve algo, qué es y hasta dónde llega."""

    CASILLA = 4

    def __init__(self, rng, d=16):
        self.capas = [Conv(1, d, rng), Conv(d, 2 * d, rng), Conv(2 * d, 2 * d, rng), Conv(2 * d, 2 * d, rng)]
        self.fin = Lineal(2 * d, 1 + len(CLASES) + 4, rng)

    def __call__(self, x):
        h = self.capas[0](Tensor(x)).relu()
        h = self.capas[1](bajar(h)).relu()
        h = self.capas[2](bajar(h)).relu()
        return self.fin(self.capas[3](h).relu())

    def objetivo(self, cajas, una_sola):
        """Qué debería decir cada casilla. O todas las que caen dentro del objeto, o solo la del centro."""
        lado = LADO // self.CASILLA
        hay, clase, bordes = np.zeros((lado, lado)), np.zeros((lado, lado), int), np.zeros((lado, lado, 4))
        for c, (x0, y0, x1, y1) in cajas:
            for f in range(lado):
                for k in range(lado):
                    cx, cy = (k + 0.5) * self.CASILLA, (f + 0.5) * self.CASILLA
                    if una_sola:
                        toca = (k, f) == (int((x0 + x1) / 2 / self.CASILLA), int((y0 + y1) / 2 / self.CASILLA))
                    else:
                        toca = min(cx - x0, x1 - cx, cy - y0, y1 - cy) > 1
                    if toca:
                        hay[f, k], clase[f, k] = 1, c
                        bordes[f, k] = np.array([cx - x0, cy - y0, x1 - cx, y1 - cy]) / 8
        return hay, clase, bordes

    def entrenar(self, rng, pasos, una_sola=False, tamano=16):
        opt = Adam(self.parametros(), lr=3e-3)
        for paso in range(pasos):
            x, _, cajas = lote(rng, tamano)
            hay, clase, bordes = (np.array(v) for v in zip(*(self.objetivo(c, una_sola) for c in cajas)))
            y, si = self(x), np.nonzero(hay)
            p = y[..., 0].sigmoide()
            seguro = (p * hay + (1 - p) * (1 - hay) + 1e-6).log().mean() * -8
            que = entropia_cruzada(y[si][:, 1:4], clase[si])
            donde = ((y[si][:, 4:] - bordes[si]) ** 2).mean()
            (seguro + que + donde * 4).backward()
            opt.lr = 3e-3 * (1 - 0.9 * paso / pasos)
            opt.paso()
        return self

    def detectar(self, x, minimo=0.5):
        """Lista de (confianza, clase, caja) por imagen, con las repetidas incluidas."""
        y, salida = self(x).datos, []
        for img in y:
            p, cajas = 1 / (1 + np.exp(-img[..., 0])), []
            for f, k in zip(*np.nonzero(p >= minimo)):
                cx, cy, b = (k + 0.5) * self.CASILLA, (f + 0.5) * self.CASILLA, img[f, k, 4:] * 8
                cajas.append((float(p[f, k]), int(img[f, k, 1:4].argmax()),
                              (float(cx - b[0]), float(cy - b[1]), float(cx + b[2]), float(cy + b[3]))))
            salida.append(cajas)
        return salida


def puntuar(dichas, reales, tope=0.5):
    """Precisión y cobertura. Una caja acierta si la clase es la suya y solapa; la segunda del mismo objeto es un fallo."""
    bien = total = objetos = 0
    for cajas, verdad in zip(dichas, reales):
        libres = list(verdad)
        for _, clase, caja in sorted(cajas, key=lambda c: -c[0]):
            suya = max(libres, key=lambda v: solape(caja, v[1]), default=None)
            if suya and suya[0] == clase and solape(caja, suya[1]) >= tope:
                libres.remove(suya)
                bien += 1
        total, objetos = total + len(cajas), objetos + len(verdad)
    return bien / max(1, total), bien / objetos


REDES = {"solo mira de cerca": DeCerca, "baja y sube, sin atajos": lambda rng: UNet(rng, atajos=False), "U-Net, con atajos": UNet}
FORMAS = {"aprenden todas las casillas del objeto": False, "aprende solo la del centro": True}


def aprender(nombre, pasos):
    """Entrena una de las cinco redes. Va aparte para poder hacerlas a la vez."""
    rng = np.random.default_rng(0)
    if nombre in REDES:
        return entrenar_mapa(REDES[nombre](rng), np.random.default_rng(1), pasos)
    return Detector(rng).entrenar(np.random.default_rng(1), pasos, FORMAS[nombre])


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--pasos", type=int, default=600)
    a = ap.parse_args()
    x, mapa, cajas = lote(np.random.default_rng(99), 200)
    print("Entrenando cinco redes a la vez. Tarda alrededor de un minuto.\n", flush=True)
    with ProcessPoolExecutor() as grupo:
        nombres = [*REDES, *FORMAS]
        redes = dict(zip(nombres, grupo.map(aprender, nombres, [a.pasos] * len(nombres))))

    print("1) Segmentar: ¿qué es cada píxel? IoU de cada clase (1 es perfecto)\n")
    print(f"{'':<30}{'números':>9}" + "".join(f"{c:>11}" for c in CLASES) + f"{'media':>9}")
    for nombre in REDES:
        iou = iou_por_clase(redes[nombre](x).datos.argmax(-1), mapa)[1:]
        print(f"{nombre:<30}{redes[nombre].n_parametros():>9}" + "".join(f"{v:>11.2f}" for v in iou) + f"{iou.mean():>9.2f}")

    print("\n2) Detectar: ¿dónde está cada objeto?\n")
    print(f"{'':<40}{'cajas por objeto':>17}{'precisión':>11}{'cobertura':>11}")
    objetos = sum(map(len, cajas))
    for nombre in FORMAS:
        print(nombre)
        crudas = redes[nombre].detectar(x)
        for que, dichas in (("sin filtrar", crudas), ("con NMS", [sin_repetir(c) for c in crudas])):
            p, c = puntuar(dichas, cajas)
            print(f"   {que:<37}{sum(map(len, dichas)) / objetos:>17.1f}{p:>11.0%}{c:>11.0%}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
