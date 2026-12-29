"""¿En qué idioma está escrito? Un clasificador que cuenta trozos de letras (naive Bayes).

    python proyectos/adivina-el-idioma/idiomas.py "Bon dia, com estàs?"   # adivina el idioma
    python proyectos/adivina-el-idioma/idiomas.py --examen                 # ¿con cuántas letras acierta?
    python proyectos/adivina-el-idioma/idiomas.py --entrenar               # vuelve a contar (un segundo)
"""

from __future__ import annotations

import argparse
import json
import math
import random
import sys
import unicodedata
import urllib.request
import zipfile
from collections import Counter
from pathlib import Path

AQUI = Path(__file__).resolve().parent
ORIGEN = "https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/udhr.zip"
MODELO = AQUI / "modelo.json"
# Nombre en español y archivo de la Declaración Universal de Derechos Humanos (corpus UDHR de NLTK).
IDIOMAS = {
    "español": "Spanish_Espanol-Latin1", "gallego": "Galician_Galego-Latin1",
    "portugués": "Portuguese_Portugues-Latin1", "catalán": "Catalan_Catala-Latin1", "euskera": "Basque_Euskara-Latin1",
    "francés": "French_Francais-Latin1", "italiano": "Italian_Italiano-Latin1", "rumano": "Romanian_Romana-Latin2",
    "latín": "Latin_Latina-Latin1", "inglés": "English-Latin1", "alemán": "German_Deutsch-Latin1",
    "neerlandés": "Dutch_Nederlands-Latin1", "sueco": "Swedish_Svenska-Latin1", "polaco": "Polish_Polski-Latin2",
    "finés": "Finnish_Suomi-Latin1", "turco": "Turkish_Turkce-UTF8", "esperanto": "Esperanto-UTF8",
}
SUAVIZADO = 0.5
# Frases de todos los días, lejos del lenguaje de una declaración de derechos. Solo para el examen.
DE_CASA = {
    "español": ["Mañana voy a la playa con mis amigos", "¿Dónde está el baño?", "Tengo que ir al médico hoy",
                "Quiero un café con leche", "El perro se ha comido mis zapatillas", "Llámame cuando llegues a casa",
                "Hace mucho calor esta tarde", "¿Me pasas la sal, por favor?", "No encuentro las llaves del coche",
                "Mi hermana trabaja en un hospital", "Este fin de semana juega el Betis", "Se me ha olvidado el paraguas"],
    "inglés": ["See you tomorrow at the station", "Can I have the bill, please?", "My phone is almost dead",
               "We ran out of milk again", "The kids are watching cartoons", "I missed the last bus home",
               "What time does the shop close?", "She bought a new bike yesterday", "Turn left after the bakery",
               "It rained all weekend", "Could you call me back later?", "The coffee here is great"],
}


def limpiar(texto: str) -> str:
    """Minúsculas, sin números ni signos. Las tildes se quedan: dicen mucho del idioma."""
    texto = unicodedata.normalize("NFC", texto.lower())
    return " ".join("".join(c if c.isalpha() else " " for c in texto).split())


def trozos(texto: str) -> list[str]:
    """Cada palabra, con un espacio a cada lado, partida en trozos de 1, 2 y 3 letras. «el» da: e, l, ␣e, el, l␣, ␣el, el␣."""
    salida = []
    for palabra in limpiar(texto).split():
        p = f" {palabra} "
        for n in (1, 2, 3):
            salida += [p[i:i + n] for i in range(len(p) - n + 1) if p[i:i + n].strip()]
    return salida


def cargar() -> dict[str, str]:
    archivo = AQUI / "datos" / "udhr.zip"
    if not archivo.exists():
        archivo.parent.mkdir(exist_ok=True)
        print("Descargando la Declaración de Derechos Humanos en 17 idiomas (1,2 MB)...")
        temporal = archivo.with_suffix(".parte")
        urllib.request.urlretrieve(ORIGEN, temporal)
        temporal.rename(archivo)
    with zipfile.ZipFile(archivo) as z:
        def leer(nombre):
            datos = z.read(f"udhr/{nombre}")
            return datos.decode("utf-8" if nombre.endswith("UTF8") else "latin2" if nombre.endswith("Latin2") else "latin1")
        return {idioma: leer(nombre) for idioma, nombre in IDIOMAS.items()}


def partir(texto: str) -> tuple[str, str]:
    """Las tres primeras cuartas partes de las líneas, para aprender; el resto, para el examen."""
    lineas = [x for x in texto.splitlines() if x.strip()]
    corte = len(lineas) * 3 // 4
    return "\n".join(lineas[:corte]), "\n".join(lineas[corte:])


class Clasificador:
    def __init__(self, cuentas: dict[str, dict[str, int]]):
        self.cuentas = cuentas
        self.vocabulario = sorted({g for c in cuentas.values() for g in c})
        self.total = {i: sum(c.values()) for i, c in cuentas.items()}

    @classmethod
    def entrenar(cls, textos: dict[str, str], partes=trozos, minimo=2) -> Clasificador:
        cuentas = {i: Counter(partes(t)) for i, t in textos.items()}
        todas = Counter()
        for c in cuentas.values():
            todas.update(c)
        # Los trozos que solo salen una vez en todo el corpus pesan poco y ocupan mucho: fuera.
        return cls({i: {g: n for g, n in sorted(c.items()) if todas[g] >= minimo} for i, c in cuentas.items()})

    def logp(self, idioma: str, g: str) -> float:
        return math.log((self.cuentas[idioma].get(g, 0) + SUAVIZADO) / (self.total[idioma] + SUAVIZADO * len(self.vocabulario)))

    def puntuar(self, texto: str, partes=trozos) -> dict[str, float]:
        """Probabilidad de cada idioma. Los trozos que nunca ha visto en ningún idioma no cuentan."""
        conocidos = [g for g in partes(texto) if any(g in c for c in self.cuentas.values())]
        log = {i: sum(self.logp(i, g) for g in conocidos) for i in self.cuentas}
        tope = max(log.values())
        z = {i: math.exp(v - tope) for i, v in log.items()}
        s = sum(z.values())
        return {i: v / s for i, v in sorted(z.items(), key=lambda x: -x[1])}

    def pistas(self, texto: str, a: str, b: str, n=6) -> list[tuple[str, float]]:
        """Los trozos que más empujan hacia `a` y en contra de `b`."""
        aporte = Counter()
        for g in trozos(texto):
            if any(g in c for c in self.cuentas.values()):
                aporte[g] += self.logp(a, g) - self.logp(b, g)
        return [(g, v) for g, v in aporte.most_common(n) if v > 0]


def palabras(texto: str) -> list[str]:
    return limpiar(texto).split()


def fragmentos(texto: str, letras: int, cuantos: int, rng) -> list[str]:
    """Trozos del examen de unas `letras` letras, cortados por palabras enteras."""
    ps, salida = limpiar(texto).split(), []
    for _ in range(cuantos):
        i, f = rng.randrange(len(ps)), []
        while i < len(ps) and len(" ".join(f)) < letras:
            f.append(ps[i])
            i += 1
        salida.append(" ".join(f))
    return salida


def examen():
    textos = cargar()
    aprender = {i: partir(t)[0] for i, t in textos.items()}
    examinar = {i: partir(t)[1] for i, t in textos.items()}
    por_letras, por_palabras = Clasificador.entrenar(aprender), Clasificador.entrenar(aprender, palabras, 1)
    print(f"{len(IDIOMAS)} idiomas. Aprende con tres cuartas partes de cada texto y se examina con el resto, que no ha visto.")
    print(f"Trozos de letras distintos: {len(por_letras.vocabulario):,}. Palabras distintas: {len(por_palabras.vocabulario):,}.\n".replace(",", "."))
    print(f"{'Largo de la frase':<22}{'por trozos de letras':>22}{'por palabras enteras':>22}")
    rng, fallos = random.Random(0), Counter()
    for letras in (5, 10, 20, 40, 80):
        bien_l = bien_p = total = 0
        for idioma, t in examinar.items():
            for f in fragmentos(t, letras, 100, rng):
                dice = next(iter(por_letras.puntuar(f)))
                bien_l += dice == idioma
                bien_p += next(iter(por_palabras.puntuar(f, palabras))) == idioma
                total += 1
                if dice != idioma and letras == 20:
                    fallos[(idioma, dice)] += 1
        print(f"{'unas ' + str(letras) + ' letras':<22}{bien_l / total:>22.0%}{bien_p / total:>22.0%}")
    print("\nCon frases de todos los días, que no se parecen a la Declaración:")
    for idioma, frases in DE_CASA.items():
        dice = [next(iter(por_letras.puntuar(f))) for f in frases]
        otros = Counter(d for d in dice if d != idioma)
        print(f"   {idioma}: acierta {sum(d == idioma for d in dice)} de {len(frases)}" + (f" (cree {', '.join(f'{i} {n}' for i, n in otros.most_common())})" if otros else ""))
    print("\nLo que más confunde, con unas 20 letras (de 100 frases):")
    for (de, con), n in fallos.most_common(6):
        print(f"   {de} que cree {con}: {n}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("frase", nargs="?", help="la frase que quieres que adivine")
    ap.add_argument("--examen", action="store_true", help="mide cuánto acierta con frases que no ha visto")
    ap.add_argument("--entrenar", action="store_true", help="vuelve a contar los trozos, con todo el texto")
    a = ap.parse_args()
    if a.examen:
        return examen()
    if a.entrenar or not MODELO.exists():
        modelo = Clasificador.entrenar(cargar())
        MODELO.write_text(json.dumps(modelo.cuentas, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(f"Contados {len(modelo.vocabulario):,} trozos distintos en {len(IDIOMAS)} idiomas.".replace(",", "."))
    if not a.frase:
        return None if a.entrenar else ap.print_help()
    modelo = Clasificador(json.loads(MODELO.read_text(encoding="utf-8")))
    if not any(g in modelo.vocabulario for g in trozos(a.frase)):
        return print("No conoce ni una de estas letras: solo ha leído idiomas con alfabeto latino.")
    p = modelo.puntuar(a.frase)
    (uno, x), (dos, _) = list(p.items())[:2]
    print(f"{uno} ({x:.0%})" + "".join(f", {i} {v:.0%}" for i, v in list(p.items())[1:3] if v >= 0.01))
    print("Pistas a favor de " + uno + " y no de " + dos + ": " + ", ".join(f"«{g.replace(' ', '_')}»" for g, _ in modelo.pistas(a.frase, uno, dos)))


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
