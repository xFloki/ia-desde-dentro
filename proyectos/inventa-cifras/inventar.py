"""Una red que inventa cifras: empieza con ruido y lo limpia hasta que aparece un número.

    python proyectos/inventa-cifras/inventar.py 2026                 # inventa cuatro cifras y las dibuja aquí
    python proyectos/inventa-cifras/inventar.py 7 --pelicula         # enseña cómo sale del ruido
    python proyectos/inventa-cifras/inventar.py --examen             # ¿se reconocen? ¿son copias?
    python proyectos/inventa-cifras/inventar.py --entrenar 50        # la entrena desde cero, 50 minutos
"""

from __future__ import annotations

import argparse
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

from minia import Adam, Lineal, Modulo, Tensor, concatenar

AQUI = Path(__file__).resolve().parent
PESOS = AQUI / "pesos.npz"
HILOS = 4
CUALQUIERA = 10  # la «cifra» que significa: dibuja lo que quieras


# --- el ruido ---------------------------------------------------------------------------
def senal(t):
    """Cuánta imagen queda en el instante t: 1 al principio (t = 0) y casi nada al final (t = 1)."""
    return np.cos(np.clip(t, 0, 1) * np.pi / 2 * 0.98)


def ensuciar(x, t, ruido):
    s = senal(t).reshape(-1, 1, 1, 1)
    return (s * x + np.sqrt(1 - s**2) * ruido).astype(np.float32)


# --- la red -------------------------------------------------------------------------------
class Conv(Modulo):
    """Convolución de 3×3: cada píxel mira a sus ocho vecinos."""

    def __init__(self, entra, sale, rng, escala=1.0):
        self.W = Tensor(rng.normal(0, escala * np.sqrt(2 / (9 * entra)), (9 * entra, sale)), entrenable=True)
        self.b = Tensor(np.zeros(sale), entrenable=True)

    def __call__(self, x: Tensor) -> Tensor:
        n, h, w, c = x.forma
        borde = np.pad(x.datos, ((0, 0), (1, 1), (1, 1), (0, 0)))
        trozos = [(slice(None), slice(i, i + h), slice(j, j + w)) for i in range(3) for j in range(3)]
        vecinos = np.concatenate([borde[t] for t in trozos], -1).reshape(-1, 9 * c)
        W = self.W

        def repartir(g):
            g = g.reshape(len(vecinos), -1)
            W._sumar_grad(vecinos.T @ g)
            atras, trozo = np.zeros_like(borde), (g @ W.datos.T).reshape(n, h, w, 9, c)
            for k, t in enumerate(trozos):
                atras[t] += trozo[:, :, :, k]
            x._sumar_grad(atras[:, 1:-1, 1:-1])

        return x._nuevo((vecinos @ W.datos).reshape(n, h, w, -1), (x, W), repartir) + self.b


def bajar(x: Tensor) -> Tensor:
    """La mitad de lado: cada 2×2 píxeles se quedan en su media."""
    n, h, w, c = x.forma

    def repartir(g):
        x._sumar_grad((g / 4).repeat(2, 1).repeat(2, 2))

    return x._nuevo(x.datos.reshape(n, h // 2, 2, w // 2, 2, c).mean((2, 4)), (x,), repartir)


def subir(x: Tensor) -> Tensor:
    """El doble de lado: cada píxel se repite en 2×2."""
    n, h, w, c = x.forma

    def repartir(g):
        x._sumar_grad(g.reshape(n, h, 2, w, 2, c).sum((2, 4)))

    return x._nuevo(x.datos.repeat(2, 1).repeat(2, 2), (x,), repartir)


class Bloque(Modulo):
    """Dos convoluciones que corrigen lo que entra. En medio se les dice la hora y la cifra."""

    def __init__(self, entra, sale, aviso, rng):
        self.c1, self.c2 = Conv(entra, sale, rng), Conv(sale, sale, rng, 0.1)
        self.aviso = Lineal(aviso, sale, rng)
        self.atajo = Lineal(entra, sale, rng, sesgo=False) if entra != sale else None

    def __call__(self, x, aviso):
        h = self.c1(x).relu() + self.aviso(aviso).reshape(len(aviso.datos), 1, 1, -1)
        return self.c2(h.relu()) + (self.atajo(x) if self.atajo else x)


class Red(Modulo):
    """U-Net: 28×28 -> 14×14 -> 7×7 y vuelta, con atajos. Dice qué parte de la imagen es ruido."""

    def __init__(self, semilla=0, d=16, aviso=64):
        rng = np.random.default_rng(semilla)
        self.hora, self.cifra = Lineal(16, aviso, rng), Tensor(rng.normal(0, 0.5, (11, aviso)), entrenable=True)
        self.entrada = Conv(1, d, rng)
        self.b1, self.b2 = Bloque(d, d, aviso, rng), Bloque(d, 2 * d, aviso, rng)
        self.b3, self.b4 = Bloque(2 * d, 4 * d, aviso, rng), Bloque(4 * d, 4 * d, aviso, rng)
        self.b5, self.b6 = Bloque(6 * d, 2 * d, aviso, rng), Bloque(3 * d, d, aviso, rng)
        self.salida = Conv(d, 1, rng, 0.1)

    def __call__(self, x: np.ndarray, t: np.ndarray, cifra: np.ndarray) -> Tensor:
        f = np.asarray(t, np.float32)[:, None] * np.pi * 2.0 ** np.arange(-1, 7)
        aviso = (self.hora(Tensor(np.concatenate([np.sin(f), np.cos(f)], 1))) + self.cifra[cifra]).relu()
        a = self.b1(self.entrada(Tensor(x)), aviso)      # 28×28
        b = self.b2(bajar(a), aviso)                      # 14×14
        c = self.b4(self.b3(bajar(b), aviso), aviso)      # 7×7
        b = self.b5(concatenar([subir(c), b]), aviso)
        a = self.b6(concatenar([subir(b), a]), aviso)
        return self.salida(a.relu())

    def guardar(self, ruta=PESOS):
        np.savez(ruta, **{f"p{i}": p.datos.astype(np.float16) for i, p in enumerate(self.parametros())})

    @staticmethod
    def cargar(ruta=PESOS):
        red, guardado = Red(), np.load(ruta)
        for i, p in enumerate(red.parametros()):
            p.datos = guardado[f"p{i}"].astype(np.float32)
        return red


# --- aprender -------------------------------------------------------------------------------
def entrenar(imagenes, etiquetas, minutos=60.0, semilla=0, lote=64, lr=2e-3, d=16):
    rng, red = np.random.default_rng(semilla), Red(semilla, d)
    pesos = red.parametros()
    opt, media = Adam(pesos, lr=lr), [p.datos.copy() for p in pesos]
    # Cuatro copias de la red con los mismos pesos: cada una estudia un trozo del lote en su hilo.
    copias = [Red(semilla, d) for _ in range(HILOS)]
    for copia in copias:
        for p, q in zip(pesos, copia.parametros()):
            q.datos = p.datos

    def estudiar(copia, *trozo):
        sucia, t, cifra, ruido = trozo
        perdida = ((copia(sucia, t, cifra) - ruido) ** 2).mean()
        perdida.backward()
        return float(perdida.datos)

    hilos, t0, recientes, paso, aviso = ThreadPoolExecutor(HILOS), time.time(), [], 0, 0
    while (gastado := (time.time() - t0) / 60 / minutos) < 1:
        opt.lr = lr * min(1, (paso + 1) / 200) * (0.02 + 0.98 * np.cos(gastado * np.pi / 2) ** 2)
        i = rng.integers(0, len(imagenes), lote)
        x = imagenes[i][..., None] * 2 - 1
        t, ruido = rng.random(lote), rng.normal(size=x.shape).astype(np.float32)
        # A una de cada diez no se le dice qué cifra es: así aprende también a dibujar «cualquiera».
        cifra = np.where(rng.random(lote) < 0.1, CUALQUIERA, etiquetas[i])
        trozos = zip(*(np.array_split(v, HILOS) for v in (ensuciar(x, t, ruido), t, cifra, ruido)))
        perdida = np.mean(list(hilos.map(lambda v: estudiar(v[0], *v[1]), zip(copias, trozos))))
        for p, *otros in zip(pesos, *(c.parametros() for c in copias)):
            p.grad = sum(q.grad for q in otros) / HILOS
            for q in otros:
                q.grad = None
        norma = np.sqrt(sum(float((p.grad**2).sum()) for p in pesos))
        if norma > 1:
            for p in pesos:
                p.grad = p.grad / norma
        opt.paso()
        paso += 1
        # Se guarda la media de los últimos cientos de pasos: dibuja mucho mejor que el último.
        olvido = min(0.999, paso / (paso + 10))
        for m, p in zip(media, pesos):
            m += (1 - olvido) * (p.datos - m)
        recientes.append(float(perdida))
        if time.time() - aviso > 60:
            aviso = time.time()
            print(f"  minuto {gastado * minutos:4.0f}   paso {paso:6}   error {np.mean(recientes[-500:]):.4f}", flush=True)
    for m, p in zip(media, pesos):
        p.datos = m
    return red


# --- inventar -------------------------------------------------------------------------------
def inventar(red, cifras, rng, pasos=30, empuje=2.0, historia=None):
    """Del ruido a la cifra. `empuje` exagera la diferencia entre «un 7» y «cualquier cosa»."""
    cifras = np.asarray(cifras)
    n = len(cifras)
    x = rng.normal(size=(n, 28, 28, 1)).astype(np.float32)
    for k in range(pasos, 0, -1):
        s, s_sig = senal(k / pasos), senal((k - 1) / pasos)
        t = np.full(n, k / pasos)
        ruido = red(x, t, cifras).datos
        if empuje != 1:
            suelto = red(x, t, np.full(n, CUALQUIERA)).datos
            ruido = suelto + empuje * (ruido - suelto)
        limpia = np.clip((x - np.sqrt(1 - s**2) * ruido) / s, -1, 1)   # así cree que será al final
        ruido = (x - s * limpia) / np.sqrt(1 - s**2)
        x = s_sig * limpia + np.sqrt(1 - s_sig**2) * ruido             # un paso hacia allí
        if historia is not None:
            historia.append((x[..., 0].copy(), limpia[..., 0].copy()))
    return (x[..., 0] + 1) / 2


def dibujar(imagenes) -> str:
    """Varias cifras en fila, con medios bloques: dos píxeles por letra."""
    fila = np.concatenate(list(imagenes), 1)
    alto = np.where(fila > 0.5, 1, 0)
    return "\n".join("".join(" ▄▀█"[2 * a + b] for a, b in zip(alto[i], alto[i + 1])).rstrip() for i in range(0, 28, 2))


# --- ¿y es bueno? -----------------------------------------------------------------------------
def lector():
    """La red de lee-tu-letra hace de juez: no sabe qué cifra se pidió."""
    sys.path.insert(0, str(AQUI.parent / "lee-tu-letra"))
    import cifras
    juez = cifras.Red.cargar()
    return cifras.cargar, lambda x: cifras.predecir(juez, x).argmax(1)


def variedad(x) -> float:
    """Distancia media entre dos imágenes del mismo grupo."""
    p = x.reshape(len(x), -1)
    d = np.sqrt(np.maximum(0, (p**2).sum(1)[:, None] + (p**2).sum(1) - 2 * p @ p.T))
    return d.sum() / (len(p) * (len(p) - 1))


def examen(red, por_cifra=30):
    cargar, leer = lector()
    x, y = cargar("train")
    nuevas, etiquetas = cargar("t10k")
    hilos = ThreadPoolExecutor(HILOS)
    pedidas = np.repeat(np.arange(10), por_cifra)

    def medir(imagenes, cifras):
        return ((leer(imagenes) == cifras).mean(),
                np.mean([variedad(imagenes[cifras == c][:por_cifra]) for c in range(10)]))

    print(f"{red.n_parametros():,} parámetros. {len(pedidas)} cifras inventadas por fila\n")
    print(f"{'pasos':>7}{'empuje':>8}{'se lee la pedida':>19}{'variedad':>11}")
    for pasos, empuje in ((30, 1), (30, 2), (30, 4), (30, 8), (3, 2), (5, 2), (10, 2)):
        grupos = np.array_split(pedidas, 12)  # de pocas en pocas y en varios hilos: mucho más rápido
        hechas = np.concatenate(list(hilos.map(
            lambda g, p=pasos, e=empuje: inventar(red, g[1], np.random.default_rng(g[0]), p, e), enumerate(grupos))))
        acierto, var = medir(hechas, pedidas)
        print(f"{pasos:>7}{empuje:>8}{acierto:>18.1%}{var:>12.2f}")
        if (pasos, empuje) == (30, 2):
            buenas = hechas
    acierto, var = medir(nuevas, etiquetas)
    print(f"{'escritas por personas':<21}{acierto:>12.1%}{var:>12.2f}")

    # ¿Copia? Se busca, para cada una, la más parecida de las 60.000 con las que aprendió.
    base = x.reshape(len(x), -1)

    def vecina(imagenes):
        p = imagenes.reshape(len(imagenes), -1)
        return np.sqrt(np.maximum(0, (p**2).sum(1)[:, None] + (base**2).sum(1) - 2 * p @ base.T)).min(1)

    print("\nDistancia a la más parecida de las 60.000 con las que aprendió:")
    for nombre, grupo in (("inventadas", buenas), ("de personas que no ha visto", nuevas[:len(buenas)])):
        d = vecina(grupo)
        print(f"   {nombre:<30} mediana {np.median(d):.2f}   la más cercana {d.min():.2f}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("numero", nargs="?", default="2026", help="las cifras que quieres, seguidas")
    ap.add_argument("--pasos", type=int, default=30, help="en cuántos pasos quita el ruido")
    ap.add_argument("--empuje", type=float, default=2.0, help="cuánto insiste en la cifra que pides")
    ap.add_argument("--semilla", type=int, help="con la misma salen las mismas")
    ap.add_argument("--pelicula", action="store_true", help="enseña cuatro momentos del camino")
    ap.add_argument("--examen", action="store_true")
    ap.add_argument("--entrenar", type=float, metavar="MINUTOS")
    a = ap.parse_args()
    if not a.numero.isdecimal() or not 1 <= len(a.numero) <= 6 or a.pasos < 1:
        ap.error("pide entre una y seis cifras, y al menos un paso")
    if a.entrenar:
        red = entrenar(*lector()[0]("train"), minutos=a.entrenar)
        red.guardar()
    red = Red.cargar()
    if a.examen:
        return examen(red)
    historia = []
    hechas = inventar(red, [int(c) for c in a.numero], np.random.default_rng(a.semilla), a.pasos, a.empuje, historia)
    if a.pelicula:
        for k in (0, a.pasos // 3, 2 * a.pasos // 3):
            print(f"Paso {k + 1} de {a.pasos}\n{dibujar((historia[k][0] + 1) / 2)}\n")
    print(dibujar(hechas))
    print(f"\nLa red que lee cifras ve: {''.join(map(str, lector()[1](hechas.astype(np.float32))))}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
