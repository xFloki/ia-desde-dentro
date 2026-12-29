"""Que responda antes y ocupe menos: caché KV, cuantización y decodificación especulativa."""

import sys
import time
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "modulos" / "07-transformer"))
from transformer import GPT, perdida_media  # noqa: E402


def softmax(z):
    z = np.exp(z - z.max(-1, keepdims=True))
    return z / z.sum(-1, keepdims=True)


class ConCache:
    """El mismo GPT, pero guarda claves y valores para no recalcular lo ya leído."""

    def __init__(self, modelo: GPT):
        self.m = modelo
        self.reiniciar()

    def reiniciar(self):
        self.K = [None] * len(self.m.bloques)
        self.V = [None] * len(self.m.bloques)
        self.pos = 0

    def recortar(self, n: int):
        """Olvida todo a partir de la posición n (lo usa la decodificación especulativa)."""
        self.K = [k[:, :n] for k in self.K]
        self.V = [v[:, :n] for v in self.V]
        self.pos = n

    @staticmethod
    def _norma(capa, x):
        return x * ((x * x).mean(-1, keepdims=True) + 1e-5) ** -0.5 * capa.ganancia.datos

    def avanzar(self, ids) -> np.ndarray:
        """Procesa solo los tokens nuevos. Devuelve los logits de cada uno."""
        ids = np.asarray(ids)
        T, m = len(ids), self.m
        x = m.tokens.datos[ids] + m.posiciones.datos[self.pos:self.pos + T]
        for i, b in enumerate(m.bloques):
            h = b.atencion.cabezas
            q, k, v = (b_.reshape(T, h, -1).transpose(1, 0, 2) for b_ in
                       np.split(self._norma(b.norma1, x) @ b.atencion.qkv.W.datos, 3, axis=1))
            if self.K[i] is not None:
                k = np.concatenate([self.K[i], k], 1)
                v = np.concatenate([self.V[i], v], 1)
            self.K[i], self.V[i] = k, v
            afinidad = q @ k.transpose(0, 2, 1) / np.sqrt(q.shape[-1])
            visible = np.arange(k.shape[1]) <= (self.pos + np.arange(T))[:, None]
            mezcla = softmax(np.where(visible, afinidad, -1e9)) @ v
            x = x + mezcla.transpose(1, 0, 2).reshape(T, -1) @ b.atencion.salida.W.datos
            x = x + np.maximum(self._norma(b.norma2, x) @ b.sube.W.datos, 0) @ b.baja.W.datos
        self.pos += T
        return self._norma(m.norma, x) @ m.cabeza.W.datos


def voraz_sin_cache(modelo, ids, n):
    ids = list(ids)
    for _ in range(n):
        ids.append(int(modelo(np.array([ids])).datos[0, -1].argmax()))
    return ids


def voraz_con_cache(modelo, ids, n):
    c, ids = ConCache(modelo), list(ids)
    logits = c.avanzar(ids)
    for _ in range(n):
        ids.append(int(logits[-1].argmax()))
        logits = c.avanzar(ids[-1:])
    return ids


# --- cuantización --------------------------------------------------------------------
def cuantizar(W, bits):
    """Una escala por columna; se redondea a enteros y se vuelve a float para medir el daño."""
    tope = 2 ** (bits - 1) - 1
    escala = np.abs(W).max(0, keepdims=True) / tope + 1e-12
    return (np.round(W / escala) * escala).astype(np.float32)


def cuantizar_modelo(modelo, bits):
    for p in modelo.parametros():
        if p.datos.ndim == 2:
            p.datos = cuantizar(p.datos, bits)
    return modelo


# --- decodificación especulativa ----------------------------------------------------------
class Borrador:
    """Modelo minúsculo: la letra más frecuente tras las `n` anteriores."""

    def __init__(self, ids, n=4):
        self.n, cuentas = n, {}
        for i in range(len(ids) - n):
            d = cuentas.setdefault(tuple(ids[i:i + n]), {})
            d[ids[i + n]] = d.get(ids[i + n], 0) + 1
        self.mejor = {k: max(d, key=d.get) for k, d in cuentas.items()}

    def proponer(self, ids, k):
        ids = list(ids)
        for _ in range(k):
            ids.append(self.mejor.get(tuple(ids[-self.n:]), 0))
        return ids[-k:]


def especulativa(modelo, borrador, ids, n, k=4):
    """El borrador propone k letras; el grande las comprueba todas en una sola pasada.

    Con decodificación voraz el resultado es idéntico al del modelo grande solo.
    """
    c, ids, objetivo = ConCache(modelo), list(ids), len(ids) + n
    c.avanzar(ids[:-1])
    pasadas = 0
    while len(ids) < objetivo:
        propuesta = borrador.proponer(ids, k)
        logits = c.avanzar(ids[-1:] + propuesta)
        pasadas += 1
        correctas = logits.argmax(-1).tolist()
        aciertos = 0
        while aciertos < k and propuesta[aciertos] == correctas[aciertos]:
            aciertos += 1
        ids += correctas[:aciertos + 1]  # las acertadas y, gratis, la corrección
        c.recortar(len(ids) - 1)
    return ids[:objetivo], pasadas


def muestra_especulativa(p, q, rng, exacta=True) -> int:
    """Un token cuando el modelo muestrea en vez de elegir el máximo.

    p: probabilidades del modelo grande; q: del borrador. Aceptar con min(1, p/q) y, si se
    rechaza, sortear de lo que falta, deja la distribución exactamente igual a p.
    """
    x = rng.choice(len(q), p=q)
    if not exacta or rng.random() < p[x] / q[x]:
        return x
    resto = np.maximum(p - q, 0)
    return rng.choice(len(p), p=resto / resto.sum())


def main():
    ruta = RAIZ / "datos" / "gpt-quijote.npz"
    modelo, vocab = GPT.cargar(ruta)
    texto = (RAIZ / "datos" / "quijote.txt").read_text(encoding="utf-8")
    inicio = vocab.codificar("Respondió don ").tolist()
    n = modelo.contexto - len(inicio) - 6

    print("1) Caché KV")
    tiempos = {}
    for nombre, f in (("sin caché", voraz_sin_cache), ("con caché", voraz_con_cache)):
        t = time.perf_counter()
        for _ in range(5):
            salida = f(modelo, inicio, n)
        tiempos[nombre] = (time.perf_counter() - t) / 5 / n * 1000
        print(f"   {nombre}: {tiempos[nombre]:.2f} ms por letra   {vocab.decodificar(salida)!r}")

    print("\n2) Cuantización: bits por peso y calidad en texto no visto")
    ids = vocab.codificar(texto[-30_000:])
    for bits in (32, 8, 4, 3, 2):
        m, _ = GPT.cargar(ruta)
        if bits < 32:
            cuantizar_modelo(m, bits)
        kb = m.n_parametros() * bits / 8 / 1024
        print(f"   {bits:2d} bits  {kb:6.0f} KB   pérdida {perdida_media(m, ids, np.random.default_rng(0)):.3f}")

    print("\n3) Decodificación especulativa con un borrador de cuatro letras")
    borrador = Borrador(vocab.codificar(texto[:-30_000]).tolist())
    normal = voraz_con_cache(modelo, inicio, n)
    for k in (2, 4, 6):
        rapido, pasadas = especulativa(modelo, borrador, inicio, n, k)
        print(f"   k={k}: {n} letras en {pasadas} pasadas del modelo grande "
              f"({n / pasadas:.1f} por pasada), texto idéntico: {rapido == normal}")

    rng = np.random.default_rng(0)
    p, q = np.array([0.5, 0.3, 0.15, 0.05]), np.array([0.3, 0.3, 0.1, 0.3])
    print(f"   con muestreo: el grande quiere {p}")
    for nombre, exacta in (("aceptar siempre", False), ("aceptar con min(1, p/q)", True)):
        x = [muestra_especulativa(p, q, rng, exacta) for _ in range(20_000)]
        print(f"   {nombre:<24} sale {(np.bincount(x, minlength=4) / len(x)).round(2)}")

    print("\n4) Reutilizar un prefijo entre peticiones")
    comun = vocab.codificar("Don Quijote y Sancho Panza hablaban en el camino. ").tolist()
    cache = ConCache(modelo)
    cache.avanzar(comun)
    for pregunta in ("Dijo Sancho", "Dijo don Quijote"):
        cache.recortar(len(comun))
        nuevos = vocab.codificar(pregunta).tolist()
        rapido = cache.avanzar(nuevos)[-1]
        completo = modelo(np.array([comun + nuevos])).datos[0, -1]
        print(f"   {pregunta!r}: procesa {len(nuevos)} letras en vez de {len(comun + nuevos)}, "
              f"diferencia {np.abs(rapido - completo).max():.0e}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
