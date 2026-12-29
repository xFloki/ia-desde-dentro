"""Entrena un GPT pequeño con el texto que quieras y ponlo a escribir.

    python proyectos/tu-propio-gpt/mi_gpt.py entrenar mi_texto.txt --minutos 5
    python proyectos/tu-propio-gpt/mi_gpt.py entrenar mi_texto.txt --minutos 5 --seguir   # retoma donde lo dejaste
    python proyectos/tu-propio-gpt/mi_gpt.py escribir "Había una vez"
    python proyectos/tu-propio-gpt/mi_gpt.py examinar mi_texto.txt                        # ¿ha aprendido o ha copiado?
"""

from __future__ import annotations

import argparse
import sys
import time
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

from minia import Adam, entropia_cruzada

RAIZ = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(RAIZ / "modulos" / "07-transformer"), str(RAIZ / "modulos" / "08-generacion")]
from muestreo import generar  # noqa: E402
from transformer import GPT, Vocabulario, lote, perdida_media  # noqa: E402

SALIDA = Path("mi-gpt.npz")
# nombre: letras de contexto, tamaño, cabezas, capas
TAMANOS = {"mini": (48, 48, 4, 2), "normal": (96, 96, 4, 3), "grande": (128, 160, 4, 4)}


# --- 1. el texto ------------------------------------------------------------------------
def mil(n) -> str:
    """600763 se escribe 600.763, como en español."""
    return f"{n:,}".replace(",", ".")


def dec(x, cifras: int) -> str:
    """4.2 se escribe 4,20."""
    return f"{x:.{cifras}f}".replace(".", ",")


def leer(ruta: Path, minimo=20) -> str:
    """Quita las letras rarísimas: ocupan sitio en el vocabulario y no da tiempo a aprenderlas."""
    crudo = ruta.read_bytes()
    try:
        texto = crudo.decode("utf-16" if crudo[:2] in (b"\xff\xfe", b"\xfe\xff") else "utf-8-sig")
    except UnicodeDecodeError:  # muchos .txt de Windows
        texto = crudo.decode("cp1252", errors="replace")
    texto = texto.replace("\r\n", "\n").replace("\t", " ")
    cuenta = Counter(texto)
    raras = {c for c, n in cuenta.items() if n < minimo}
    if raras:
        texto = "".join(c for c in texto if c not in raras)
        print(f"Quito {len(raras)} caracteres que salen menos de {minimo} veces: {''.join(sorted(raras))[:60]!r}")
    if len(texto) < 20_000:
        raise SystemExit(f"Con {mil(len(texto))} letras no hay de dónde aprender. Junta al menos 20.000; mejor, 200.000.\n"
                         "Para jugar con textos cortos, desde 3.000 letras, está la página: "
                         "https://xfloki.github.io/ia-desde-dentro/proyectos/tu-propio-gpt.html")
    return texto


def separar(ids: np.ndarray, trozos=20) -> tuple[np.ndarray, np.ndarray]:
    """Reserva para el examen un 5 % repartido por todo el texto, no solo el final."""
    partes = np.array_split(ids, trozos)
    corte = [int(len(p) * 0.95) for p in partes]
    return np.concatenate([p[:c] for p, c in zip(partes, corte)]), np.concatenate([p[c:] for p, c in zip(partes, corte)])


# --- 2. el rival: contar letras -------------------------------------------------------------
class Contador:
    """Predice la siguiente letra contando qué vino después de las últimas n. Sin redes."""

    def __init__(self, ids, n: int, vocabulario: int):
        self.n, self.v = n, vocabulario
        self.tablas = [defaultdict(Counter) for _ in range(n + 1)]
        lista = ids.tolist()
        for k in range(n + 1):
            for i in range(k, len(lista)):
                self.tablas[k][tuple(lista[i - k:i])][lista[i]] += 1

    def probabilidad(self, antes: tuple, letra: int) -> float:
        """Mezcla contextos cortos y largos: cuanto más visto un contexto, más manda."""
        p = 1 / self.v
        for k in range(self.n + 1):
            c = self.tablas[k].get(antes[len(antes) - k:])
            if c:
                total, distintas = sum(c.values()), len(c)
                p = (c[letra] + distintas * p) / (total + distintas)
        return p

    def perdida(self, ids) -> float:
        lista = ids.tolist()
        return float(-np.mean([np.log(self.probabilidad(tuple(lista[i - self.n:i]), lista[i]))
                               for i in range(self.n, len(lista))]))


# --- 3. entrenar con un presupuesto de tiempo -----------------------------------------------------
def entrenar(modelo: GPT, ids, prueba, minutos: float, vocab, ruta=SALIDA, lr=3e-3, tamano=32):
    rng, opt = np.random.default_rng(), Adam(modelo.parametros(), lr=lr, decaimiento=0.01)
    inicio, aviso, paso, mejor = time.time(), 0.0, 0, float("inf")
    while (avance := (time.time() - inicio) / max(60 * minutos, 1)) < 1:
        # Subida corta y bajada en coseno, medidas en tiempo y no en pasos.
        opt.lr = lr * min(1, (paso + 1) / 50) * (0.05 + 0.95 * (1 + np.cos(np.pi * avance)) / 2)
        x, y = lote(ids, modelo.contexto, tamano, rng)
        entropia_cruzada(modelo(x), y).backward()
        opt.paso()
        paso += 1
        if avance >= aviso:
            aviso += 0.1
            nota = perdida_media(modelo, prueba, np.random.default_rng(2), 5)
            print(f"{avance:4.0%}  {paso:6d} pasos  pérdida {dec(nota, 2)}  duda entre {dec(np.exp(nota), 1):>4} letras   "
                  f"{generar(modelo, vocab, ' ', 45, paso, temperatura=0.7).strip()!r}", flush=True)
            if nota < mejor:  # si empieza a memorizar, nos quedamos con el de antes
                mejor = nota
                modelo.guardar(ruta, vocab.letras)
    nota = perdida_media(modelo, prueba, np.random.default_rng(2), 20)
    if nota < perdida_media(GPT.cargar(ruta)[0], prueba, np.random.default_rng(2), 20):
        modelo.guardar(ruta, vocab.letras)
    print(f"Listo: {paso} pasos. Guardado en {ruta}")


# --- 4. ¿aprende o copia? ----------------------------------------------------------------------------
def copia_mas_larga(texto: str, original: str) -> str:
    """El trozo más largo de `texto` que aparece tal cual en `original`."""
    mejor, i = "", 0
    while i + len(mejor) < len(texto):
        if texto[i:i + len(mejor) + 1] in original:
            mejor = texto[i:i + len(mejor) + 1]
        else:
            i += 1
    return mejor


def examinar(modelo, vocab, texto: str):
    ids, prueba = separar(vocab.codificar(texto))
    prueba = prueba[:20_000]
    print(f"{'':<34}pérdida   duda entre")
    print(f"{'Al azar':<34}{dec(np.log(len(vocab.letras)), 2):>7}{dec(len(vocab.letras), 1):>10} letras")
    for n in (1, 3, 5):
        p = Contador(ids, n, len(vocab.letras)).perdida(prueba)
        print(f"{f'Contar las {n} letras anteriores' if n > 1 else 'Contar la letra anterior':<34}{dec(p, 2):>7}{dec(np.exp(p), 1):>10} letras")
    p = perdida_media(modelo, prueba, np.random.default_rng(0), 40)
    print(f"{'Tu GPT':<34}{dec(p, 2):>7}{dec(np.exp(p), 1):>10} letras")

    muestra = generar(modelo, vocab, "\n", 1500, 0, temperatura=0.8)[1:]
    existen, usadas = set(texto.lower().split()), muestra.lower().split()[1:-1]
    print(f"\nEn 1.500 letras nuevas, el {np.mean([p in existen for p in usadas]):.0%} de las palabras existen en tu texto.")
    print(f"El trozo más largo copiado tal cual: {copia_mas_larga(muestra, texto)!r}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("accion", choices=["entrenar", "escribir", "examinar"])
    ap.add_argument("que", nargs="?", default="", help="archivo de texto, o el comienzo de la frase")
    ap.add_argument("--minutos", type=float, default=5)
    ap.add_argument("--tamano", choices=TAMANOS, default="normal")
    ap.add_argument("--seguir", action="store_true", help="continúa con el modelo guardado")
    ap.add_argument("--modelo", type=Path, default=SALIDA)
    ap.add_argument("--letras", type=int, default=400)
    ap.add_argument("--temperatura", type=float, default=0.7)
    ap.add_argument("--semilla", type=int, default=0)
    a = ap.parse_args()

    if a.accion != "entrenar" or a.seguir:
        if not a.modelo.exists():
            ap.error(f"no encuentro {a.modelo}: entrena primero, o indica otro con --modelo")
        modelo, vocab = GPT.cargar(a.modelo)
    if a.accion == "escribir":
        inicio = a.que or "\n"
        if sin := [c for c in inicio if c not in vocab.a_id]:
            print(f"(no conozco {''.join(sin)!r} y me lo salto)")
        return print(generar(modelo, vocab, inicio if len(sin) < len(inicio) else " ", a.letras, a.semilla,
                             temperatura=a.temperatura, min_p=0.02).strip())
    if not Path(a.que).is_file():
        ap.error(f"no encuentro el archivo de texto {a.que}" if a.que else "falta el archivo de texto")
    texto = leer(Path(a.que))
    if a.accion == "examinar":
        return examinar(modelo, vocab, texto)

    if not a.seguir:
        if a.modelo.exists():
            ap.error(f"{a.modelo} ya existe: usa --seguir, o --modelo con otro nombre")
        vocab = Vocabulario(texto)
        contexto, d, cabezas, capas = TAMANOS[a.tamano]
        modelo = GPT(len(vocab.letras), contexto=contexto, d=d, cabezas=cabezas, capas=capas)
    print(f"{mil(len(texto))} letras, {len(vocab.letras)} distintas. Modelo de {mil(modelo.n_parametros())} parámetros.")
    entrenar(modelo, *separar(vocab.codificar(texto)), a.minutos, vocab, a.modelo)


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
