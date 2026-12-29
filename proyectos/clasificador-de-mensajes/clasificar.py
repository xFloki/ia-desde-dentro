"""Un clasificador de mensajes hecho desde cero, que sabe cuándo no está seguro.

    python proyectos/clasificador-de-mensajes/clasificar.py                         # mide todo
    python proyectos/clasificador-de-mensajes/clasificar.py "no me llega el paquete" # clasifica y explica por qué
    python proyectos/clasificador-de-mensajes/clasificar.py --datos mis_datos.csv    # columnas: texto,etiqueta
"""

from __future__ import annotations

import argparse
import csv
import io
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

import numpy as np

MENSAJES = Path(__file__).with_name("mensajes.csv")
VECTORES = Path(__file__).with_name("mensajes-e5.npz")


# --- 1. de texto a números ------------------------------------------------------------
def rasgos(texto: str, letras=True) -> list[str]:
    """Palabras, parejas de palabras y trozos de 3 a 5 letras.

    Los trozos hacen que «devolver», «devolví» y «devolucion» tengan algo en común.
    """
    plano = unicodedata.normalize("NFD", texto.lower())
    plano = "".join(c for c in plano if not unicodedata.combining(c))
    p = re.findall(r"[a-z0-9]+", plano)
    salida = p + [f"{a} {b}" for a, b in zip(p, p[1:])]
    if letras:
        for palabra in p:
            w = f"<{palabra}>"
            salida += [f"~{w[i:i + n]}" for n in (3, 4, 5) for i in range(len(w) - n + 1) if n < len(w)]
    return salida


class TfIdf:
    """Cuánto sale cada rasgo aquí, por lo raro que es en general."""

    def __init__(self, textos, letras=True):
        self.letras = letras
        en_cuantos = Counter(r for t in textos for r in set(rasgos(t, letras)))
        # Lo que solo sale en un mensaje no enseña nada sobre los demás.
        self.columna = {r: i for i, r in enumerate(sorted(r for r, n in en_cuantos.items() if n > 1))}
        self.idf = np.array([np.log((1 + len(textos)) / (1 + en_cuantos[r])) + 1 for r in self.columna])

    def __call__(self, textos) -> np.ndarray:
        X = np.zeros((len(textos), len(self.columna)))
        for i, t in enumerate(textos):
            for r, n in Counter(rasgos(t, self.letras)).items():
                if r in self.columna:
                    X[i, self.columna[r]] = 1 + np.log(n)
        X *= self.idf
        return X / np.maximum(np.linalg.norm(X, axis=1, keepdims=True), 1e-9)


class E5:
    """Los mismos mensajes convertidos en vectores por un modelo ya entrenado (módulo 5).

    Están calculados de antemano con multilingual-e5-small. Para los tuyos, mira herramientas/calcular_embeddings.py.
    """

    guardados = dict(zip(*(np.load(VECTORES)[n] for n in ("textos", "vectores"))))

    def __init__(self, textos, _letras=None):
        self.media = np.mean([self.guardados[t] for t in textos], 0)

    def __call__(self, textos) -> np.ndarray:
        # Los vectores de E5 apuntan casi todos hacia el mismo lado: se resta esa parte común.
        X = np.array([self.guardados[t] for t in textos]) - self.media
        return X / np.linalg.norm(X, axis=1, keepdims=True)


# --- 2. el modelo ---------------------------------------------------------------------------
def softmax(z):
    p = np.exp(z - z.max(1, keepdims=True))
    return p / p.sum(1, keepdims=True)


class Clasificador:
    """Regresión logística con varias clases: una nota por etiqueta y un softmax."""

    def __init__(self, entrada=TfIdf, letras=True, freno=1e-3, pasos=100, ritmo=8.0):
        self.entrada = entrada
        self.letras, self.freno, self.pasos, self.ritmo = letras, freno, pasos, ritmo

    def ajustar(self, textos, etiquetas):
        self.clases = sorted(set(etiquetas))
        self.vector = self.entrada(textos, self.letras)
        X = self.vector(textos)
        Y = np.array([[e == c for c in self.clases] for e in etiquetas], dtype=float)
        self.W, self.b = np.zeros((X.shape[1], len(self.clases))), np.zeros(len(self.clases))
        for _ in range(self.pasos):
            error = softmax(X @ self.W + self.b) - Y  # el gradiente es así de corto
            self.W -= self.ritmo * (X.T @ error / len(X) + self.freno * self.W)
            self.b -= self.ritmo * error.mean(0)
        return self

    def probabilidades(self, textos) -> np.ndarray:
        return softmax(self.vector(textos) @ self.W + self.b)

    def predecir(self, textos) -> list[str]:
        return [self.clases[i] for i in self.probabilidades(textos).argmax(1)]

    def explicar(self, texto: str, etiqueta: str, n=5) -> list[tuple[str, float]]:
        """Qué rasgos empujan hacia la etiqueta. En un modelo lineal la explicación es exacta."""
        aporta = self.vector([texto])[0] * (self.W[:, self.clases.index(etiqueta)] - self.W.mean(1))
        nombres = list(self.vector.columna)
        return [(nombres[i], float(aporta[i])) for i in np.argsort(-aporta)[:n] if aporta[i] > 0]


# --- 3. medir sin engañarse ---------------------------------------------------------------------
def partes(etiquetas, k=5, semilla=0) -> np.ndarray:
    """Reparte en k grupos con la misma proporción de cada etiqueta."""
    rng, grupo = np.random.default_rng(semilla), np.zeros(len(etiquetas), int)
    e = np.array(etiquetas)
    for c in sorted(set(etiquetas)):
        filas = rng.permutation(np.flatnonzero(e == c))
        grupo[filas] = np.arange(len(filas)) % k
    return grupo


def validar(textos, etiquetas, k=5, semilla=0, por_clase=None, **ajustes):
    """Cada mensaje lo predice un modelo que no lo ha visto. Devuelve las probabilidades de todos."""
    grupo, clases = partes(etiquetas, k, semilla), sorted(set(etiquetas))
    P = np.zeros((len(textos), len(clases)))
    for g in range(k):
        dentro = np.flatnonzero(grupo != g)
        if por_clase:  # quedarse con pocos ejemplos, para la curva de aprendizaje
            cuenta = Counter()
            dentro = [i for i in np.random.default_rng(semilla).permutation(dentro)
                      if cuenta.update([etiquetas[i]]) or cuenta[etiquetas[i]] <= por_clase]
        m = Clasificador(**ajustes).ajustar([textos[i] for i in dentro], [etiquetas[i] for i in dentro])
        fuera = np.flatnonzero(grupo == g)
        P[fuera] = m.probabilidades([textos[i] for i in fuera])
    return P, clases


def cargar(ruta=MENSAJES):
    try:
        crudo = Path(ruta).read_bytes()
    except OSError:
        raise SystemExit(f"No puedo leer {ruta}") from None
    try:
        texto = crudo.decode("utf-16" if crudo[:2] in (b"\xff\xfe", b"\xfe\xff") else "utf-8-sig")
    except UnicodeDecodeError:  # lo que guarda Excel en Windows
        texto = crudo.decode("cp1252", errors="replace")
    cabecera = texto.partition("\n")[0]
    separa = max(",;\t", key=cabecera.count)  # Excel en español usa punto y coma
    filas = [{(c or "").strip().lower(): v for c, v in f.items()}
             for f in csv.DictReader(io.StringIO(texto, newline=""), delimiter=separa)]
    if not filas or not {"texto", "etiqueta"} <= set(filas[0]):
        raise SystemExit("El CSV necesita las columnas texto y etiqueta")
    filas = [(f["texto"].strip(), f["etiqueta"].strip()) for f in filas if f["texto"] and f["etiqueta"]]
    cuenta = Counter(e for _, e in filas)
    pocas = [e for e, n in cuenta.items() if n < 5]
    if pocas:
        print(f"Me salto las etiquetas con menos de 5 ejemplos: {', '.join(pocas)}")
    filas = [f for f in filas if f[1] not in pocas]
    if len(cuenta) - len(pocas) < 2:
        raise SystemExit("Hacen falta al menos dos etiquetas con 5 ejemplos cada una")
    return [t for t, _ in filas], [e for _, e in filas]


def informe(textos, etiquetas):
    real = np.array(etiquetas)
    cuenta = Counter(etiquetas)
    print(f"{len(textos)} mensajes: " + ", ".join(f"{c} {n}" for c, n in cuenta.items()))
    print(f"Decir siempre la más común acertaría el {max(cuenta.values()) / len(textos):.0%}\n")

    print("1) ¿Qué rasgos sirven? Media de tres repartos en cinco grupos")
    formas = [("solo palabras", dict(letras=False)), ("palabras y trozos de letras", {})]
    if set(textos) <= set(E5.guardados):
        formas.append(("vectores de un modelo entrenado", dict(entrada=E5)))
    for nombre, ajustes in formas:
        notas = []
        for s in range(3):
            P, clases = validar(textos, etiquetas, semilla=s, **ajustes)
            notas.append((np.array(clases)[P.argmax(1)] == real).mean())
        print(f"   {nombre:<34}{np.mean(notas):.0%}")

    print("\n2) ¿Merece la pena etiquetar más?")
    for n in (3, 6, 12, 24):
        if n <= 0.8 * min(cuenta.values()):
            notas = []
            for s in range(3):
                P, clases = validar(textos, etiquetas, semilla=s, por_clase=n)
                notas.append((np.array(clases)[P.argmax(1)] == real).mean())
            print(f"   {n:>3} ejemplos por etiqueta   {np.mean(notas):.0%}")

    P, clases = validar(textos, etiquetas)
    dice = np.array(clases)[P.argmax(1)]
    print("\n3) ¿Dónde falla? Filas: lo que era. Columnas: lo que dice")
    ancho = max(10, *(len(c) for c in clases))
    print(" " * (ancho + 4) + "".join(f"{c:>{ancho + 2}}" for c in clases))
    for c in clases:
        print(f"   {c:<{ancho + 1}}" + "".join(f"{((real == c) & (dice == d)).sum():>{ancho + 2}}" for d in clases))

    print("\n4) Si duda, que lo mire una persona")
    print(f"   {'confianza mínima':<20}{'contesta':>10}{'acierta':>10}")
    seguro = P.max(1)
    for corte in (0, 0.3, 0.4, 0.5, 0.6):
        si = seguro >= corte
        if si.any():
            print(f"   {corte:<20.0%}{si.mean():>10.0%}{(dice == real)[si].mean():>10.0%}")

    print("\n5) Los tres errores más seguros")
    for i in sorted(np.flatnonzero(dice != real), key=lambda i: -seguro[i])[:3]:
        print(f"   «{textos[i]}»\n      era {real[i]}, dice {dice[i]} ({seguro[i]:.0%})")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mensaje", nargs="?")
    ap.add_argument("--datos", type=Path, default=MENSAJES)
    ap.add_argument("--minima", type=float, default=0.4, help="por debajo de esta confianza, a una persona")
    a = ap.parse_args()
    textos, etiquetas = cargar(a.datos)
    if not a.mensaje:
        return informe(textos, etiquetas)
    m = Clasificador().ajustar(textos, etiquetas)
    p = m.probabilidades([a.mensaje])[0]
    orden = np.argsort(-p)
    for i in orden[:3]:
        print(f"{m.clases[i]:<14}{p[i]:>5.0%}  {'█' * round(p[i] * 30)}")
    print("\nDecisión:", m.clases[orden[0]] if p[orden[0]] >= a.minima else "que lo mire una persona")
    print("Porque lleva:", ", ".join(f"«{r}»" for r, _ in m.explicar(a.mensaje, m.clases[orden[0]])) or "nada conocido")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
