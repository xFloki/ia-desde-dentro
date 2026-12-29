"""Un corrector de faltas que no sabe gramática: solo cuenta palabras y mide parecidos.

    python proyectos/corrige-mis-faltas/corrector.py "nesecito aprobechar el tienpo"
    python proyectos/corrige-mis-faltas/corrector.py --examen        # ¿cuántas arregla?
    python proyectos/corrige-mis-faltas/corrector.py --entrenar      # vuelve a contar las palabras
"""

from __future__ import annotations

import argparse
import json
import math
import random
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]
MODELO = AQUI / "palabras.json"
LETRAS = "abcdefghijklmnñopqrstuvwxyzáéíóúü"
TILDES = {"a": "á", "e": "é", "i": "í", "o": "ó", "u": "úü", "n": "ñ"}
# Lo probable que es cada tipo de error. Una tilde olvidada es muy común; cambiar dos letras, raro.
COSTE = {"bien escrita": math.log(0.95), "tilde": math.log(0.1), "suena igual": math.log(0.05), "una letra": math.log(0.01),
         "dos letras": math.log(0.0001)}
PALABRA = re.compile(r"[a-záéíóúüñ]+")
# Lo probable que es una palabra que no ha leído nunca, pero que está bien escrita. Si es alto, corrige menos.
NUEVA = 1e-7
# Frases sin faltas: un buen corrector no debe tocarlas.
BIEN = ["Mañana cogemos el autobús para ir a ver a la abuela", "Los huevos fritos me gustan con patatas",
        "Esta tarde vamos al cine con unos amigos", "Llueve tanto que no podemos salir al parque",
        "Mi vecino arregla bicicletas en su garaje", "Ya sé que se ha hecho tarde", "Pásame la sal, por favor",
        "El tren de las ocho siempre llega con retraso", "Compramos pan, leche y fruta en el mercado",
        "Tengo una cita con el dentista el jueves", "Los niños juegan al fútbol en el patio", "Hoy hace un día precioso"]
# Faltas de verdad, de las que se ven a diario. Solo para el examen.
FALTAS = [("tambien", "también"), ("nesecito", "necesito"), ("aprobechar", "aprovechar"), ("tienpo", "tiempo"),
          ("dificil", "difícil"), ("ultimo", "último"), ("enpezar", "empezar"), ("haci", "así"),
          ("aver", "haber"), ("ojala", "ojalá"), ("pasiencia", "paciencia"), ("exepcion", "excepción"), ("cojer", "coger"),
          ("hechar", "echar"), ("volber", "volver"), ("deveria", "debería"), ("travajo", "trabajo"), ("sige", "sigue"),
          ("asta", "hasta"), ("haora", "ahora"), ("despues", "después"), ("ningun", "ningún"),
          ("pequenio", "pequeño"), ("sigiente", "siguiente"), ("ejenplo", "ejemplo"), ("caracter", "carácter"), ("lapiz", "lápiz"), ("veses", "veces"), ("desicion", "decisión")]


def textos() -> str:
    """El Quijote, para el español de siempre, y los README del curso, para el de hoy."""
    curso = [p.read_text(encoding="utf-8") for carpeta, patron in (("modulos", "*/README.md"), ("proyectos", "*/README.md"), ("guias", "*.md"))
             for p in sorted((RAIZ / carpeta).glob(patron))
             if p.parent != AQUI and not p.name.endswith(".en.md")]  # el README de este proyecto está lleno de faltas a propósito
    curso = [re.sub(r"```.*?```|`[^`]*`|\(http[^)]*\)|\$[^$]*\$|<[^>]*>", " ", t, flags=re.S) for t in curso]
    return (RAIZ / "datos" / "quijote.txt").read_text(encoding="utf-8") + "\n".join(curso)


def contar(texto: str) -> Counter:
    return Counter(PALABRA.findall(texto.lower()))


def sin_tildes(p: str) -> str:
    return p.translate(str.maketrans("áéíóúüñ", "aeiouun"))


def sonido(p: str) -> str:
    """Cómo suena, más o menos: la h no suena, b y v son iguales, y también ll e y, c, z y s (con seseo), g y j delante de e, i."""
    p = sin_tildes(p).replace("h", "").replace("v", "b").replace("ll", "y").replace("qu", "k")
    p = re.sub(r"c(?=[ei])", "s", p).replace("z", "s").replace("c", "k")
    return re.sub(r"g(?=[ei])", "j", p)


def a_un_cambio(p: str) -> set[str]:
    """Todo lo que sale de borrar, cambiar, intercambiar o meter una letra."""
    partes = [(p[:i], p[i:]) for i in range(len(p) + 1)]
    borrar = [a + b[1:] for a, b in partes if b]
    cambiar = [a + b[1] + b[0] + b[2:] for a, b in partes if len(b) > 1]
    sustituir = [a + c + b[1:] for a, b in partes if b for c in LETRAS]
    meter = [a + c + b for a, b in partes for c in LETRAS]
    return set(borrar + cambiar + sustituir + meter)


class Corrector:
    def __init__(self, cuentas: dict[str, int], oido=True, nueva=NUEVA):
        self.cuentas, self.oido, self.nueva = cuentas, oido, nueva
        self.total = sum(cuentas.values())
        self.por_tildes, self.por_sonido = {}, {}
        for w in sorted(cuentas):
            self.por_tildes.setdefault(sin_tildes(w), []).append(w)
            self.por_sonido.setdefault(sonido(w), []).append(w)

    def candidatas(self, p: str) -> list[tuple[str, str, float]]:
        """(palabra, qué error sería, nota). La nota suma lo frecuente que es la palabra y lo probable que es el error."""
        tipo = {}
        uno = a_un_cambio(p)
        for w in uno:
            if w in self.cuentas:
                tipo[w] = "una letra"
        if self.oido:
            for w in self.por_sonido.get(sonido(p), []):
                tipo[w] = "suena igual"
        for w in self.por_tildes.get(sin_tildes(p), []):
            tipo[w] = "tilde"
        if p in self.cuentas:
            tipo[p] = "bien escrita"
        if not tipo and len(p) <= 12:  # solo si no hay nada más cerca: son decenas de miles de pruebas
            for w in {e for u in uno if len(u) > 1 for e in a_un_cambio(u)}:
                if w in self.cuentas:
                    tipo[w] = "dos letras"
        notas = [(w, t, math.log(self.cuentas[w] / self.total) + COSTE[t]) for w, t in tipo.items()]
        if p not in self.cuentas and self.nueva:
            notas.append((p, "palabra nueva", math.log(self.nueva) + COSTE["bien escrita"]))
        # Una palabra que existe no se toca, aunque otra parecida sea más frecuente: «sé» no es una falta de «se».
        return sorted(notas, key=lambda x: (x[1] != "bien escrita", -x[2], x[0]))

    def corregir(self, p: str) -> str:
        c = self.candidatas(unicodedata.normalize("NFC", p.lower()))
        return c[0][0] if c else p

    def frase(self, texto: str) -> str:
        def una(m):
            w, nueva = m.group(), self.corregir(m.group())
            if nueva == w.lower():
                return w
            return nueva.upper() if w.isupper() and len(w) > 1 else nueva[0].upper() + nueva[1:] if w[0].isupper() else nueva
        return re.sub(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+", una, unicodedata.normalize("NFC", texto))


def la_mas_parecida(corrector: Corrector, p: str) -> str:
    """Sin contar palabras: la primera, por orden alfabético, entre las más parecidas."""
    for tipos in (("bien escrita",), ("tilde", "suena igual", "una letra"), ("dos letras",)):
        ws = sorted(w for w, t, _ in corrector.candidatas(p) if t in tipos)
        if ws:
            return ws[0]
    return p


def examen():
    # El mismo modelo que corrige, el de palabras.json: así las cifras no cambian cada vez que se escribe el curso.
    cuentas = Counter(json.loads(MODELO.read_text(encoding="utf-8")))
    c, sordo = Corrector(cuentas), Corrector(cuentas, oido=False, nueva=0)
    print(f"Ha leído {c.total:,} palabras; {len(cuentas):,} distintas.\n".replace(",", "."))
    rng = random.Random(0)
    # Faltas fabricadas: palabras comunes de más de tres letras, con un cambio al azar.
    comunes = [w for w, n in cuentas.most_common(3000) if len(w) > 3]
    fabricadas = []
    for w in rng.sample(comunes, 300):
        mal = w
        while mal == w or mal in cuentas:
            mal = rng.choice(sorted(a_un_cambio(w) | ({sin_tildes(w)} if sin_tildes(w) != w else set())))
        fabricadas.append((mal, w))
    bien = [w for f in BIEN for w in PALABRA.findall(f.lower())]
    print(f"{'quién corrige':<36}{'faltas fabricadas':>20}{'faltas de verdad':>18}{'texto sin faltas, estropea':>30}")
    for nombre, f in (("nadie (lo deja como está)", lambda p: p), ("la palabra más parecida", lambda p: la_mas_parecida(sordo, p)),
                      ("la parecida más frecuente", sordo.corregir), ("y además sabe qué suena igual", Corrector(cuentas, nueva=0).corregir),
                      *((f"y se fía de las nuevas: {n:g}", Corrector(cuentas, nueva=n).corregir) for n in (1e-7, 1e-6, 1e-5))):
        nota = [sum(f(m) == b for m, b in lista) / len(lista) for lista in (fabricadas, FALTAS)]
        roto = sum(f(w) != w for w in bien)
        print(f"{nombre:<36}{nota[0]:>20.0%}{nota[1]:>18.0%}{f'{roto} de {len(bien)} palabras':>30}")
    print("\nLas palabras bien escritas que cambia: " + ", ".join(f"{w} por {c.corregir(w)}" for w in dict.fromkeys(bien) if c.corregir(w) != w))
    print(f"\nLas faltas de verdad que no arregla, de {len(FALTAS)}:")
    for m, b in FALTAS:
        if c.corregir(m) != b:
            print(f"   {m} → {c.corregir(m)} (era {b}{'' if b in cuentas else ', que no ha leído nunca'})")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("texto", nargs="?", help="lo que quieres corregir")
    ap.add_argument("--examen", action="store_true", help="mide cuántas faltas arregla")
    ap.add_argument("--entrenar", action="store_true", help="vuelve a contar las palabras de los textos")
    a = ap.parse_args()
    if a.examen:
        return examen()
    if a.entrenar or not MODELO.exists():
        cuentas = contar(textos())
        MODELO.write_text(json.dumps(dict(sorted(cuentas.items())), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(f"Contadas {len(cuentas):,} palabras distintas.".replace(",", "."))
    if not a.texto:
        return None if a.entrenar else ap.print_help()
    c = Corrector(json.loads(MODELO.read_text(encoding="utf-8")))
    print(c.frase(a.texto))
    for p in dict.fromkeys(PALABRA.findall(a.texto.lower())):
        cs = c.candidatas(p)
        if cs and cs[0][0] != p:
            print(f"   {p}: " + ", ".join(f"{w} ({t})" for w, t, _ in cs[:3]))


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
