"""Piensa en un animal: el programa lo adivina eligiendo cada vez la pregunta que más le enseña.

    python proyectos/adivina-tu-animal/animal.py              # a jugar (sí, no, no sé)
    python proyectos/adivina-tu-animal/animal.py --examen     # ¿cuántas preguntas necesita? ¿y si te equivocas?
    python proyectos/adivina-tu-animal/animal.py --arbol      # el árbol de preguntas entero, si contestas siempre bien
"""

from __future__ import annotations

import argparse
import json
import math
import re
import sys
from pathlib import Path

AQUI = Path(__file__).parent
DATOS = AQUI / "animales.json"
APRENDIDOS = AQUI / "aprendidos.json"   # los animales que le enseñas tú; no se sube a git
FIABLE = 0.95       # si el animal tiene esa cosa, cuánto creo que dirás «sí» (y 0,05 si no la tiene)
SEGURO = 0.9        # me lanzo a adivinar cuando un animal tiene esta probabilidad
MAXIMO = 20         # como en el juego de las veinte preguntas


def cargar(con_aprendidos=True):
    d = json.loads(DATOS.read_text(encoding="utf-8"))
    preguntas, animales = d["preguntas"], d["animales"]
    if con_aprendidos and APRENDIDOS.exists():
        animales.update(json.loads(APRENDIDOS.read_text(encoding="utf-8")))
    return list(preguntas), list(preguntas.values()), animales


def articulo(n: str) -> str:
    """«un león», «una cebra», «un águila». Basta para los animales de la tabla y casi todos los que enseñes."""
    una = n in {"serpiente", "liebre", "perdiz", "codorniz", "orca", "nutria"} or (n.endswith("a") and n not in {"panda", "koala", "gorila", "puma", "águila"})
    return ("una " if una else "un ") + n


def bits(probs) -> float:
    """Entropía: cuántas preguntas de sí o no harían falta, de media, si todas partieran en dos mitades."""
    return -sum(p * math.log2(p) for p in probs if p > 0)


class Adivino:
    """Lleva una probabilidad por animal. Cada respuesta las multiplica por lo bien que encaja con cada uno."""

    def __init__(self, animales: dict, fiable=FIABLE):
        self.nombres = list(animales)
        self.tabla = [animales[n] for n in self.nombres]
        self.fiable = fiable
        self.p = [1 / len(self.nombres)] * len(self.nombres)
        self.hechas: list[tuple[int, float]] = []   # (pregunta, respuesta: 1 sí, 0 no)

    def prob_si(self, valor: float) -> float:
        """Probabilidad de oír «sí» de alguien que piensa en un animal con ese valor (1, 0 o 0,5 si a veces)."""
        return valor * self.fiable + (1 - valor) * (1 - self.fiable)

    def ganancia(self, q: int) -> float:
        """Bits que espero ganar con la pregunta q: lo que dudo ahora menos lo que dudaré tras la respuesta."""
        si = [p * self.prob_si(fila[q]) for p, fila in zip(self.p, self.tabla)]
        no = [p - s for p, s in zip(self.p, si)]
        ps, pn = sum(si), sum(no)
        despues = sum(t * bits([x / t for x in lado]) for t, lado in ((ps, si), (pn, no)) if t > 0)
        return bits(self.p) - despues

    def siguiente(self) -> int | None:
        hechas = {q for q, _ in self.hechas}
        libres = [q for q in range(len(self.tabla[0])) if q not in hechas]
        if not libres or max(self.p) >= SEGURO or len(self.hechas) >= MAXIMO:
            return None
        mejor = max(libres, key=lambda q: (round(self.ganancia(q), 12), -q))
        return mejor if self.ganancia(mejor) > 1e-3 else None

    def responder(self, q: int, si: bool):
        self.hechas.append((q, 1.0 if si else 0.0))
        for i, fila in enumerate(self.tabla):
            v = self.prob_si(fila[q])
            self.p[i] *= v if si else 1 - v
        total = sum(self.p) or 1
        self.p = [x / total for x in self.p]

    def ranking(self, n=5):
        return sorted(zip(self.nombres, self.p), key=lambda x: -round(x[1], 12))[:n]   # redondeo: los empates, igual que en la web


def jugar_solo(adivino: Adivino, respuestas, azar=None, error=0.0):
    """Juega con un animal de mentira: respuestas[q] es su valor. Con error > 0, a veces contesta mal."""
    while (q := adivino.siguiente()) is not None:
        v = respuestas[q]
        si = (azar.random() < 0.5) if v == 0.5 else v == 1
        if error and azar.random() < error:
            si = not si
        adivino.responder(q, si)
    return adivino.ranking(1)[0][0], len(adivino.hechas)


def en_orden(animales, respuestas, nombres_q):
    """Sin pensar: pregunta siempre en el mismo orden y tacha a los que no encajan."""
    vivos, n = list(animales), 0
    for q in range(len(nombres_q)):
        if len(vivos) <= 1:
            break
        n += 1
        vivos = [a for a in vivos if animales[a][q] in (0.5, respuestas[q])]
    return vivos, n


def examen():
    import random
    _, preguntas, animales = cargar(con_aprendidos=False)
    n = len(animales)
    print(f"{n} animales y {len(preguntas)} preguntas. Para distinguir {n} cosas hacen falta, como poco, "
          f"log2({n}) = {str(round(math.log2(n), 1)).replace('.', ',')} preguntas de sí o no.\n")
    print(f"{'':<46}{'acierta':>9}{'preguntas':>11}")
    res = [en_orden(animales, animales[a], preguntas) for a in animales]
    acierta = sum(r[0] == [a] for r, a in zip(res, animales)) / n
    print(f"{'Siempre en el mismo orden, tachando':<46}{acierta:>9.0%}{media([r[1] for r in res]):>11}")
    for titulo, fiable, error in (("La que más enseña, tachando", 0.999, 0.0),
                                  ("La que más enseña, tachando; fallas 1 de 10", 0.999, 0.1),
                                  ("La que más enseña, perdonando", FIABLE, 0.0),
                                  ("La que más enseña, perdonando; fallas 1 de 10", FIABLE, 0.1)):
        aciertos, cuantas = 0, []
        for semilla in range(20):
            azar = random.Random(semilla)
            for a in animales:
                dice, k = jugar_solo(Adivino(animales, fiable), animales[a], azar, error)
                aciertos += dice == a
                cuantas.append(k)
        print(f"{titulo:<46}{aciertos / (20 * n):>9.0%}{media(cuantas):>11}")


def media(xs) -> str:
    return f"{sum(xs) / len(xs):.1f}".replace(".", ",")


def arbol(adivino: Adivino, preguntas, vivos=None, sangria=""):
    """Dibuja lo que preguntaría según cada respuesta: el árbol de decisión que sale de elegir por bits.
    Solo sigue las ramas por las que pasa algún animal, contestando sin errores."""
    vivos = set(range(len(adivino.nombres))) if vivos is None else vivos
    q = adivino.siguiente() if len(vivos) > 1 else None
    if q is None:
        nombre, p = adivino.ranking(1)[0]
        print(f"{sangria}→ {nombre} ({p:.0%})")
        return
    print(f"{sangria}{preguntas[q]}  [{str(round(adivino.ganancia(q), 2)).replace('.', ',')} bits]")
    for si in (True, False):
        rama = {i for i in vivos if adivino.tabla[i][q] == 0.5 or (adivino.tabla[i][q] == 1) == si}
        if not rama:
            continue
        hijo = Adivino(dict(zip(adivino.nombres, adivino.tabla)), adivino.fiable)
        for pq, r in adivino.hechas:
            hijo.responder(pq, r == 1)
        hijo.responder(q, si)
        print(f"{sangria}  {'sí' if si else 'no'}:")
        arbol(hijo, preguntas, rama, sangria + "    ")


def preguntar(texto: str, opciones: dict):
    while True:
        r = input(texto).strip().lower()
        if r in opciones:
            return opciones[r]
        print("   Contesta " + ", ".join(sorted({k for k in opciones if len(k) > 1})) + ".")


def jugar():
    claves, preguntas, animales = cargar()
    print(f"Piensa en un animal. Conozco {len(animales)}. Contesta sí, no o no sé.\n")
    a = Adivino(animales)
    respuestas = {}
    while (q := a.siguiente()) is not None:
        antes = bits(a.p)
        r = preguntar(f"{len(a.hechas) + 1:>2}. {preguntas[q]} ", {"sí": 1, "si": 1, "s": 1, "no": 0, "n": 0, "no sé": None, "no se": None, "?": None})
        if r is None:   # no sé: no pregunto lo mismo, pero no cambio de idea
            a.hechas.append((q, 0.5))
            respuestas[claves[q]] = 0.5
            continue
        a.responder(q, r == 1)
        respuestas[claves[q]] = r
        print(f"    (dudaba entre unos {2 ** antes:.0f}; ahora, entre unos {max(1, 2 ** bits(a.p)):.0f})")
    nombre, p = a.ranking(1)[0]
    if preguntar(f"\n¿Es {articulo(nombre)}? (seguro al {p:.0%}) ", {"sí": 1, "si": 1, "s": 1, "no": 0, "n": 0}):
        print(f"¡Lo sabía! Con {len(a.hechas)} preguntas.")
        return
    otros = ", ".join(n for n, _ in a.ranking(4)[1:])
    print(f"Vaya. Mis siguientes ideas eran: {otros}.")
    nuevo = limpiar(input("¿En qué animal pensabas? "))
    if not nuevo:
        return
    fila = list(animales.get(nuevo, [0.5] * len(claves)))
    for k, v in respuestas.items():
        fila[claves.index(k)] = v
    faltan = [q for q in range(len(claves)) if claves[q] not in respuestas]
    if faltan and preguntar(("¿Me contestas la pregunta que no te hice?" if len(faltan) == 1 else f"¿Me contestas las {len(faltan)} preguntas que no te hice?") + " Así lo encontraré mucho mejor. ",
                            {"sí": 1, "si": 1, "s": 1, "no": 0, "n": 0}):
        for q in faltan:
            r = preguntar(f"   {preguntas[q]} ", {"sí": 1, "si": 1, "s": 1, "no": 0, "n": 0, "no sé": None, "no se": None, "?": None})
            fila[q] = 0.5 if r is None else r
    aprendidos = json.loads(APRENDIDOS.read_text(encoding="utf-8")) if APRENDIDOS.exists() else {}
    aprendidos[nuevo] = fila
    APRENDIDOS.write_text(json.dumps(aprendidos, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Apuntado: {articulo(nuevo)}. Lo guardo en {APRENDIDOS.name} y la próxima vez lo tendré en cuenta.")
    if gemelo := next((a for a, f in {**animales, **aprendidos}.items() if a != nuevo and f == fila), None):
        print(f"Ojo: para mis preguntas, {articulo(nuevo)} y {articulo(gemelo)} son iguales. No podré distinguirlos hasta que añadas una pregunta que los separe.")


def limpiar(texto: str) -> str:
    """«Un zorro» y «zorro» son el mismo animal."""
    t = " ".join(texto.strip().lower().split())
    return re.sub(r"^(un|una|el|la|los|las|unos|unas)\s+", "", t)

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--examen", action="store_true", help="mide cuántas preguntas necesita y cuánto le afectan tus errores")
    ap.add_argument("--arbol", action="store_true", help="dibuja todas las preguntas posibles, si contestas siempre bien")
    a = ap.parse_args()
    if a.examen:
        return examen()
    if a.arbol:
        _, preguntas, animales = cargar()
        return arbol(Adivino(animales), preguntas)
    try:
        jugar()
    except (KeyboardInterrupt, EOFError):
        print("\nHasta otra.")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
