"""Descifra un mensaje cifrado sin conocer la clave: solo sabiendo qué parejas de letras son normales en español.

    python proyectos/descifra-el-mensaje/cifra.py "Tu mensaje secreto"     # lo cifra y lo descifra delante de ti
    python proyectos/descifra-el-mensaje/cifra.py --archivo carta.txt       # descifra un texto ya cifrado
    python proyectos/descifra-el-mensaje/cifra.py --examen                   # ¿cuánto texto hace falta?
"""

from __future__ import annotations

import argparse
import json
import math
import sys
import unicodedata
from pathlib import Path

AQUI = Path(__file__).parent
RAIZ = AQUI.parents[1]
LETRAS = "abcdefghijklmnñopqrstuvwxyz"
SIMBOLOS = LETRAS + " "
PAREJAS = AQUI / "parejas.json"   # cuántas veces va cada letra detrás de otra en el Quijote


# --- azar con semilla, idéntico al de la web (mulberry32) ------------------------------------------
def azar(semilla: int):
    s = semilla & 0xFFFFFFFF

    def f() -> float:
        nonlocal s
        s = (s + 0x6D2B79F5) & 0xFFFFFFFF
        t = ((s ^ (s >> 15)) * (1 | s)) & 0xFFFFFFFF
        t = ((t + (((t ^ (t >> 7)) * (61 | t)) & 0xFFFFFFFF)) & 0xFFFFFFFF) ^ t
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return f


def normalizar(texto: str) -> str:
    """Minúsculas, sin tildes (pero con ñ), y todo lo que no es letra se vuelve un espacio."""
    t = texto.lower().replace("ñ", "\0")
    t = "".join(c for c in unicodedata.normalize("NFD", t) if unicodedata.category(c) != "Mn").replace("\0", "ñ")
    return " ".join("".join(c if c in LETRAS else " " for c in t).split())


def contar(texto: str) -> list[list[int]]:
    t = " " + normalizar(texto) + " "
    n = len(SIMBOLOS)
    c = [[0] * n for _ in range(n)]
    for a, b in zip(t, t[1:]):
        c[SIMBOLOS.index(a)][SIMBOLOS.index(b)] += 1
    return c


class Modelo:
    """Lo único que sabe de español: la probabilidad de que tras una letra (o un espacio) venga otra."""

    def __init__(self, cuentas):
        self.log = [[math.log((v + 1) / (sum(fila) + len(fila))) for v in fila] for fila in cuentas]
        total = [sum(fila) for fila in cuentas]
        self.orden = sorted(LETRAS, key=lambda c: (-total[SIMBOLOS.index(c)], c))   # de la más frecuente a la menos

    def nota(self, texto: str) -> float:
        """Cuánto se parece a español: suma de log-probabilidades de cada pareja (más alto, mejor)."""
        t = " " + texto + " "
        return sum(self.log[SIMBOLOS.index(a)][SIMBOLOS.index(b)] for a, b in zip(t, t[1:]))


def cargar() -> Modelo:
    return Modelo(json.loads(PAREJAS.read_text(encoding="utf-8")))


def cifrar(texto: str, semilla=7) -> tuple[str, dict]:
    """Sustitución: cada letra se cambia siempre por la misma otra letra. Los espacios se quedan."""
    rnd, mezcla = azar(semilla), list(LETRAS)
    for i in range(len(mezcla) - 1, 0, -1):
        j = int(rnd() * (i + 1))
        mezcla[i], mezcla[j] = mezcla[j], mezcla[i]
    clave = dict(zip(LETRAS, mezcla))
    return "".join(clave.get(c, c) for c in normalizar(texto)), clave


def aplicar(cifrado: str, clave: dict) -> str:
    return "".join(clave.get(c, c) for c in cifrado)


def por_frecuencia(cifrado: str, modelo: Modelo) -> dict:
    """El truco de siempre: la letra que más sale es la e, la siguiente la a..."""
    cuenta = {c: cifrado.count(c) for c in LETRAS}
    orden = sorted(LETRAS, key=lambda c: (-cuenta[c], c))
    return dict(zip(orden, modelo.orden))


def descifrar(cifrado: str, modelo: Modelo, pasos=20_000, semilla=1, cada=None):
    """Metropolis: prueba a intercambiar dos letras de la clave. Si el texto se parece más al español, se queda
    el cambio; si se parece menos, a veces también, para no quedarse atascado. Guarda la mejor clave vista."""
    rnd = azar(semilla)
    clave = por_frecuencia(cifrado, modelo)
    nota = modelo.nota(aplicar(cifrado, clave))
    mejor, mejor_nota = dict(clave), nota
    usadas = sorted(set(cifrado) - {" "})
    for paso in range(1, pasos + 1):
        a = usadas[int(rnd() * len(usadas))]
        b = LETRAS[int(rnd() * len(LETRAS))]
        if a != b:
            nueva = dict(clave)
            nueva[a], nueva[b] = clave[b], clave[a]
            n = modelo.nota(aplicar(cifrado, nueva))
            if n >= nota or rnd() < math.exp(n - nota):
                clave, nota = nueva, n
                if nota > mejor_nota:
                    mejor, mejor_nota = dict(clave), nota
        if cada and paso % cada == 0:
            yield paso, aplicar(cifrado, mejor), mejor_nota
    return mejor


def resolver(cifrado, modelo, pasos=20_000, semilla=1, intentos=4):
    """Reparte los pasos en varios intentos con distinto azar y se queda con el que suena más a español.
    Un intento solo puede quedarse atascado en una clave casi buena; cuatro rara vez lo hacen todos."""
    mejor, nota = None, -math.inf
    for i in range(intentos):
        g = descifrar(cifrado, modelo, pasos // intentos, semilla * 1000 + i)
        try:
            while True:
                next(g)
        except StopIteration as fin:
            n = modelo.nota(aplicar(cifrado, fin.value))
            if n > nota:
                mejor, nota = fin.value, n
    return mejor


def aciertos(texto: str, intento: str) -> float:
    letras = [(a, b) for a, b in zip(texto, intento) if a != " "]
    return sum(a == b for a, b in letras) / max(1, len(letras))


def frases_de_prueba() -> str:
    """Español de hoy, no del Quijote: los README de este curso, sin código ni enlaces.
    El examen usa prueba.txt, la copia de un día, para que sus cifras no cambien al editar el curso."""
    if (AQUI / "prueba.txt").exists():
        return (AQUI / "prueba.txt").read_text(encoding="utf-8").strip()
    texto = []
    for p in sorted((RAIZ / "modulos").glob("*/README.md"))[:12]:
        for linea in p.read_text(encoding="utf-8").splitlines():
            if linea and linea[0].isalpha() and "`" not in linea and "](" not in linea:
                texto.append(linea)
    return normalizar(" ".join(texto))


def examen():
    m = cargar()
    t = frases_de_prueba()
    print("Diez mensajes de cada largo, de español de hoy (los README del curso), cifrados con claves al azar.")
    print("En cada casilla: cuántos de los diez quedan del todo legibles (95 % de las letras o más) y la media de letras bien.\n")
    print(f"{'letras':>8}{'por frecuencia':>18}{'1 intento de 20.000':>24}{'4 intentos de 5.000':>24}")
    for largo in (50, 100, 200, 400, 800):
        f, u, c = [], [], []
        for k in range(10):
            trozo = t[k * 997:k * 997 + largo * 2]
            trozo = trozo[:largo].rsplit(" ", 1)[0] if len(trozo) > largo else trozo
            cifrado, _ = cifrar(trozo, semilla=100 + k)
            f.append(aciertos(trozo, aplicar(cifrado, por_frecuencia(cifrado, m))))
            u.append(aciertos(trozo, aplicar(cifrado, resolver(cifrado, m, 20_000, k, intentos=1))))
            c.append(aciertos(trozo, aplicar(cifrado, resolver(cifrado, m, 20_000, k))))
        print(f"{largo:>8}{casilla(f):>18}{casilla(u):>24}{casilla(c):>24}")


def casilla(xs) -> str:
    return f"{sum(x >= .95 for x in xs)} de 10, {pc(xs)}"


def pc(xs) -> str:
    return f"{sum(xs) / len(xs):.0%}".replace("%", " %")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mensaje", nargs="?", help="un texto para cifrar y luego descifrar")
    ap.add_argument("--archivo", help="un texto ya cifrado (sustitución de letras) para descifrar")
    ap.add_argument("--pasos", type=int, default=20_000)
    ap.add_argument("--examen", action="store_true", help="mide cuánto texto hace falta para descifrar")
    ap.add_argument("--contar", action="store_true", help=argparse.SUPPRESS)  # rehace parejas.json desde el Quijote
    a = ap.parse_args()
    if a.contar:
        PAREJAS.write_text(json.dumps(contar((RAIZ / "docs/datos/texto-quijote.txt").read_text(encoding="utf-8"))) + "\n", encoding="utf-8")
        return print(f"{PAREJAS.name} rehecho")
    if a.examen:
        return examen()
    m = cargar()
    if a.archivo:
        ruta = Path(a.archivo)
        if not ruta.is_file():
            ap.error(f"no encuentro {ruta}")
        cifrado, original = normalizar(ruta.read_text(encoding="utf-8", errors="replace")), None
    else:
        if a.mensaje is not None and not a.mensaje.strip():
            ap.error("el mensaje está vacío")
        original = normalizar(a.mensaje or "En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo que vivía un hidalgo")
        cifrado, _ = cifrar(original)
        print(f"Cifrado:     {cifrado}\n")
    if not cifrado.replace(" ", ""):
        ap.error("no hay ni una letra que descifrar")
    if len(cifrado.replace(" ", "")) < 40:
        print("(Con menos de 40 letras hay muy pocas parejas para saber qué es español: casi seguro que falla.)\n")
    clave, mejor = None, -math.inf
    for i in range(4):
        print(f"Intento {i + 1} de 4:")
        g = descifrar(cifrado, m, a.pasos // 4, 1000 + i, cada=max(1, a.pasos // 16))
        try:
            while True:
                paso, intento, nota = next(g)
                extra = f"  ({aciertos(original, intento):.0%} bien)".replace("%", " %") if original else ""
                print(f"   paso {paso:>6}: {intento[:80]}{extra}")
        except StopIteration as fin:
            if (n := m.nota(aplicar(cifrado, fin.value))) > mejor:
                clave, mejor = fin.value, n
    print(f"\nDescifrado:  {aplicar(cifrado, clave)}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
