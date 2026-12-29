"""Un GPT que compone melodías con acordes, entrenado con música tradicional inglesa, escocesa e irlandesa.

    python proyectos/compone-una-melodia/componer.py                      # compone una giga y la guarda en melodia.wav
    python proyectos/compone-una-melodia/componer.py 3/4 --semilla 5      # un vals. También 4/4, 2/4 y 6/8
    python proyectos/compone-una-melodia/componer.py --examen             # ¿sabe música? ¿copia?
    python proyectos/compone-una-melodia/componer.py --entrenar 25        # la entrena desde cero, 25 minutos
"""

from __future__ import annotations

import argparse
import io
import json
import re
import sys
import tarfile
import time
import urllib.request
import wave
from collections import Counter
from fractions import Fraction
from pathlib import Path

import numpy as np

from minia import Adam, entropia_cruzada

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]
sys.path.insert(0, str(RAIZ / "modulos" / "07-transformer"))
sys.path.insert(0, str(RAIZ / "proyectos" / "tu-propio-gpt"))
import mi_gpt  # noqa: E402
from transformer import GPT, Vocabulario, lote, perdida_media  # noqa: E402

PESOS = AQUI / "pesos.npz"
ORIGEN = "https://codeload.github.com/jukedeck/nottingham-dataset/tar.gz/refs/heads/master"
COMPASES = {"6/8": 36, "4/4": 48, "2/4": 24, "3/4": 36, "9/8": 54}  # cuánto dura, en ticks: una negra son 12
FIN, BARRA = "fin", "|"
NOMBRES = "Do Do♯ Re Mi♭ Mi Fa Fa♯ Sol La♭ La Si♭ Si".split()


# --- 1. leer partituras en ABC ---------------------------------------------------------------
GRADO = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
MODOS = dict(maj=0, ion=0, mix=-1, dor=-2, min=-3, m=-3, aeo=-3, phr=-4, loc=-5, lyd=1)
SOSTENIDOS = "FCGDAEB"
PIEZA = re.compile(r"""\"(?P<acorde>[^\"]*)\" | (?P<barra>:?\|[\]|:]?|::|\[[12]) | \[(?P<campo>[A-Z]):(?P<valor>[^\]]*)\]
                       | \((?P<tresillo>\d) | (?P<ritmo>[<>]) | (?P<liga>-)
                       | (?P<alt>\^\^?|__?|=)?(?P<nota>[A-Ga-gzx])(?P<octava>[,']*)(?P<largo>\d*(?:/+\d*)?)""", re.X)


def tonalidad(texto: str):
    """«Am» -> tónica 9 y las alteraciones de su armadura."""
    m = re.match(r"([A-G])([#b]?)\s*([a-z]*)", texto.strip(), re.I)
    letra, signo, modo = m[1].upper(), m[2], m[3].lower()[:3]
    tonica = GRADO[letra] + (signo == "#") - (signo == "b")
    quintas = "FCGDAEB".index(letra) - 1 + 7 * ((signo == "#") - (signo == "b")) + MODOS.get(modo, 0)
    cambios = {n: 1 for n in SOSTENIDOS[:max(quintas, 0)]} | {n: -1 for n in SOSTENIDOS[::-1][:max(-quintas, 0)]}
    return tonica % 12, MODOS.get(modo, 0) <= -2, cambios


def largo(texto: str) -> Fraction:
    if not texto:
        return Fraction(1)
    arriba, barra, abajo = texto.partition("/")
    return Fraction(int(arriba or 1), int(abajo) if abajo.isdigit() else 2 ** (1 + abajo.count("/")) if barra else 1)


def acorde_simple(texto: str, mueve: int) -> str | None:
    """«F#m7» -> raíz de 0 a 11 y una de tres clases: mayor, menor o séptima."""
    m = re.match(r"([A-G])([#b]?)(m(?!aj)|d|)?(7)?", texto)
    if not m:
        return None
    raiz = (GRADO[m[1]] + (m[2] == "#") - (m[2] == "b") + mueve) % 12
    return f"{raiz}{'m' if m[3] else '7' if m[4] else ''}"


def leer_abc(texto: str) -> list[tuple[str, list[str]]]:
    """Cada pieza, como lista de fichas: compás, acordes, notas (altura:duración) y barras."""
    piezas = []
    for bloque in re.split(r"\n(?=X:)", texto):
        campos = dict(re.findall(r"^([MLK]):\s*(\S+.*)$", bloque, re.M)[::-1])
        titulo = re.search(r"^T:\s*(.+)$", bloque, re.M)
        compases = re.findall(r"^M:\s*(\S+)", bloque, re.M)
        if not titulo or "K" not in campos or not compases:
            continue
        compas = {"C": "4/4", "C|": "4/4", "2/2": "4/4"}.get(compases[-1], compases[-1])
        if compas not in COMPASES or len(set(re.findall(r"^K:\s*(\S+)", bloque, re.M))) > 1:
            continue  # las que cambian de tono a mitad se quedan fuera
        tonica, menor, cambios = tonalidad(campos["K"])
        mueve = ((9 if menor else 0) - tonica + 6) % 12 - 6     # todas a Do mayor o La menor
        unidad = Fraction(campos["L"]) if "L" in campos else Fraction(1, 8 if Fraction(compas) >= Fraction(3, 4) else 16)
        musica = "\n".join(x for x in bloque.split("\n") if not re.match(r"[A-Za-z]:|%", x))
        fichas, notas, sueltas, quedan, pendiente, liga = [], [], {}, 0, None, False
        for m in PIEZA.finditer(re.sub(r"\{[^}]*\}|![^!]*!", "", musica)):
            if m["acorde"] is not None:
                if a := acorde_simple(m["acorde"], mueve):
                    fichas.append(a)
            elif m["barra"]:
                sueltas = {}
                if fichas and fichas[-1] != BARRA:
                    fichas.append(BARRA)
            elif m["tresillo"]:
                quedan = 3 if m["tresillo"] == "3" else 0
            elif m["ritmo"] and notas:                           # «a>b»: la primera roba tiempo a la segunda
                i = notas[-1]
                alt, dura = fichas[i].split(":")
                fichas[i] = f"{alt}:{int(int(dura) * (1.5 if m['ritmo'] == '>' else 0.5))}"
                pendiente = Fraction(1, 2) if m["ritmo"] == ">" else Fraction(3, 2)
            elif m["liga"]:
                liga = True
            elif m["nota"]:
                dura = largo(m["largo"]) * unidad * 48
                if quedan:
                    dura, quedan = dura * Fraction(2, 3), quedan - 1
                if pendiente:
                    dura, pendiente = dura * pendiente, None
                dura = max(1, round(dura))
                letra = m["nota"].upper()
                if letra in "ZX":
                    altura = "r"
                else:
                    sitio = letra, m["nota"].islower(), m["octava"]
                    if m["alt"]:
                        sueltas[sitio] = m["alt"].count("^") - m["alt"].count("_")
                    altura = (60 + GRADO[letra] + 12 * m["nota"].islower() + 12 * (m["octava"].count("'") - m["octava"].count(","))
                              + sueltas.get(sitio, cambios.get(letra, 0)) + mueve)
                if liga and notas and fichas[notas[-1]].split(":")[0] == str(altura) and notas[-1] == len(fichas) - 1:
                    fichas[-1] = f"{altura}:{int(fichas[-1].split(':')[1]) + dura}"
                else:
                    fichas.append(f"{altura}:{dura}")
                    notas.append(len(fichas) - 1)
                liga = False
        if len(notas) >= 24:
            piezas.append((titulo[1].strip(), [compas, *fichas, FIN]))
    return piezas


def cargar() -> list[tuple[str, list[str]]]:
    """Unas mil danzas y canciones tradicionales, de la Nottingham Music Database."""
    archivo = AQUI / "datos" / "nottingham.tar.gz"
    if not archivo.exists():
        archivo.parent.mkdir(exist_ok=True)
        print("Descargando las partituras...")
        temporal = archivo.with_suffix(".parte")
        urllib.request.urlretrieve(ORIGEN, temporal)
        temporal.rename(archivo)
    with tarfile.open(archivo) as t:
        textos = [t.extractfile(m).read().decode("utf-8", "replace") for m in sorted(t.getmembers(), key=lambda m: m.name)
                  if "/ABC_cleaned/" in m.name and m.name.endswith(".abc")]
    return [p for texto in textos for p in leer_abc(texto)]


# --- 2. de fichas a letras -------------------------------------------------------------------------
# Un GPT no sabe si lee letras o notas. Se le da a cada ficha una letra inventada, y sirve el del módulo 7.
def letra(i: int) -> str:
    return chr(0x4E00 + i)


def vocabulario(piezas, minimo=15) -> list[str]:
    cuenta = Counter(f for _, p in piezas for f in p)
    return sorted((f for f, n in cuenta.items() if n >= minimo), key=lambda f: (-cuenta[f], f))


def a_texto(pieza: list[str], fichas: list[str]) -> str:
    """Las rarezas se cambian por la nota igual de alta y de duración más parecida, o se quitan."""
    sitio, salida = {f: i for i, f in enumerate(fichas)}, []
    for f in pieza:
        if f not in sitio and ":" in f:
            altura, dura = f.split(":")
            iguales = [g for g in fichas if g.startswith(altura + ":")]
            f = min(iguales, key=lambda g: abs(int(g.split(":")[1]) - int(dura)), default="")
        if f in sitio:
            salida.append(letra(sitio[f]))
    return "".join(salida)


def preparar():
    """Una de cada veinte piezas, entera, se guarda para el examen."""
    piezas = cargar()
    orden = np.random.default_rng(0).permutation(len(piezas))
    corte = len(piezas) // 20
    return [piezas[i] for i in orden[corte:]], [piezas[i] for i in orden[:corte]]


def entrenar(minutos: float, contexto=96, d=96, cabezas=4, capas=3, lr=3e-3, tamano=32, borrones=0.15):
    aprende, examina = preparar()
    fichas = vocabulario(aprende)
    vocab = Vocabulario("".join(letra(i) for i in range(len(fichas))))
    ids, prueba = (vocab.codificar("".join(a_texto(p, fichas) for _, p in g)) for g in (aprende, examina))
    modelo = GPT(len(fichas), contexto=contexto, d=d, cabezas=cabezas, capas=capas)
    print(f"{len(aprende)} piezas, {len(ids):,} fichas, {len(fichas)} distintas. {modelo.n_parametros():,} parámetros")
    rng, opt = np.random.default_rng(1), Adam(modelo.parametros(), lr=lr, decaimiento=0.05)
    inicio, paso, aviso, mejor = time.time(), 0, 0.0, float("inf")
    while (avance := (time.time() - inicio) / 60 / minutos) < 1:
        opt.lr = lr * min(1, (paso + 1) / 100) * (0.03 + 0.97 * (1 + np.cos(np.pi * avance)) / 2)
        x, y = lote(ids, contexto, tamano, rng)
        # Con tan pocas piezas se las aprendería de memoria. Emborronar una de cada siete fichas que lee lo retrasa.
        x = np.where(rng.random(x.shape) < borrones, rng.integers(0, len(fichas), x.shape), x)
        perdida = entropia_cruzada(modelo(x), y)
        perdida.backward()
        opt.paso()
        paso += 1
        if avance >= aviso:
            aviso += 0.05
            nota = perdida_media(modelo, prueba, np.random.default_rng(2), 12)
            print(f"{avance:4.0%}  paso {paso:5}  entreno {float(perdida.datos):.3f}  piezas nuevas {nota:.3f}", flush=True)
            if nota < mejor:  # cuando empieza a memorizar, nos quedamos con el de antes
                mejor = nota
                modelo.guardar(PESOS, vocab.letras)
                (AQUI / "fichas.json").write_text(json.dumps(fichas), encoding="utf-8")


# --- 3. componer --------------------------------------------------------------------------------------
class Compositor:
    def __init__(self):
        self.modelo, self.vocab = GPT.cargar(PESOS)
        self.fichas = json.loads((AQUI / "fichas.json").read_text(encoding="utf-8"))

    def seguir(self, inicio: list[str], rng, temperatura=0.9, min_p=0.03, tope=400, contar=True) -> list[str]:
        """Añade fichas de una en una hasta que decide terminar, con ocho compases como mínimo.

        Con `contar`, una regla escrita a mano le impide pasarse del compás: no es parte de la red."""
        sobran = [i for i, f in enumerate(self.fichas) if f in COMPASES]  # el compás solo se dice al empezar
        barra, fin = self.fichas.index(BARRA), self.fichas.index(FIN)
        ids = list(self.vocab.codificar(a_texto(inicio, self.fichas)))
        mide = COMPASES[inicio[0]]
        duran = np.array([int(f.split(":")[1]) if ":" in f else 0 for f in self.fichas])
        while len(ids) < tope and self.fichas[ids[-1]] != FIN:
            z = self.modelo(np.array([ids[-self.modelo.contexto:]])).datos[0, -1].astype(float)
            z[sobran] = -np.inf
            if ids.count(barra) < 8:
                z[fin] = -np.inf
            if contar and barra in ids:  # el primer compás puede ir incompleto: a veces se empieza a contratiempo
                quedan = mide - sum(duran[ids[len(ids) - ids[::-1].index(barra):]])
                z[duran > quedan] = -np.inf
                if ids[-1] == barra:
                    z[barra] = -np.inf  # justo después de una barra puede acabar
                elif quedan > 0:
                    z[[barra, fin]] = -np.inf
                else:
                    z[duran > 0] = -np.inf
            p = np.exp((z - z.max()) / temperatura)
            p[p < min_p * p.max()] = 0  # lo que casi nunca pega, fuera
            ids.append(int(rng.choice(len(p), p=p / p.sum())))
        return [self.fichas[i] for i in ids]


def notas(pieza: list[str]) -> list[str]:
    return [f for f in pieza if ":" in f]


def en_letra(pieza: list[str]) -> str:
    """Para leerla: acordes entre corchetes, notas por su nombre y barras."""
    salida = []
    for f in pieza[1:]:
        if f == FIN:
            break
        if f == BARRA:
            salida.append("|")
        elif ":" in f:
            altura = f.split(":")[0]
            salida.append("·" if altura == "r" else NOMBRES[int(altura) % 12])
        elif m := re.fullmatch(r"(1[01]|\d)(m|7)?", f):
            salida.append(f"[{NOMBRES[int(m[1])]}{m[2] or ''}]")
    return " ".join(salida)


def sonar(pieza: list[str], ruta: Path, negras_por_minuto=120, hz=22050):
    """Escribe un .wav: cada nota es una suma de senos que se apaga, y cada acorde, tres notas graves."""
    tick, ahora, sonidos = 60 / negras_por_minuto / 12, 0.0, []
    for f in pieza[1:]:
        if ":" in f:
            altura, dura = f.split(":")
            if altura != "r":
                sonidos.append((ahora, int(altura), int(dura) * tick, 0.22))
            ahora += int(dura) * tick
        elif m := re.fullmatch(r"(1[01]|\d)(m|7)?", f):
            raiz = 48 + (int(m[1]) + 5) % 12 - 5
            sonidos += [(ahora, raiz + k, 1.1, 0.07) for k in ((0, 3, 7) if m[2] == "m" else (0, 4, 10) if m[2] else (0, 4, 7))]
    onda = np.zeros(int((ahora + 2) * hz))
    for t0, altura, dura, fuerza in sonidos:
        t = np.arange(int((dura + 0.25) * hz)) / hz
        f = 440 * 2 ** ((altura - 69) / 12)
        tono = sum(np.sin(2 * np.pi * f * k * t) / k**2 for k in (1, 2, 3, 4))
        volumen = np.minimum(t / 0.01, 1) * np.exp(-2.2 * t) * np.clip((dura + 0.25 - t) / 0.2, 0, 1)
        i = int(t0 * hz)
        onda[i:i + len(t)] += fuerza * tono * volumen
    datos = (np.clip(onda, -1, 1) * 32000).astype("<i2").tobytes()
    memoria = io.BytesIO()
    with wave.open(memoria, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(hz)
        w.writeframes(datos)
    ruta.write_bytes(memoria.getvalue())


# --- 4. ¿sabe música? ¿copia? -----------------------------------------------------------------------------
def compases_justos(pieza: list[str]) -> tuple[int, int]:
    """De los compases de en medio, cuántos duran lo que tienen que durar."""
    trozos, dura = [], 0
    for f in pieza[1:]:
        if f in (BARRA, FIN):
            trozos.append(dura)
            dura = 0
        elif ":" in f:
            dura += int(f.split(":")[1])
    trozos = trozos[1:-2]
    return sum(t == COMPASES[pieza[0]] for t in trozos), len(trozos)


def copia_mas_larga(pieza, trozos: list[set]) -> int:
    """Cuántas notas seguidas de la pieza están, iguales, en alguna de las piezas con las que aprendió."""
    n, mejor = notas(pieza), 0
    for i in range(len(n)):
        while mejor < len(trozos) - 1 and i + mejor < len(n) and tuple(n[i:i + mejor + 1]) in trozos[mejor + 1]:
            mejor += 1
    return mejor


def examen(cuantas=100, tope=60):
    aprende, examina = preparar()
    c = Compositor()
    ids, prueba = (c.vocab.codificar("".join(a_texto(p, c.fichas) for _, p in g)) for g in (aprende, examina))
    print(f"{c.modelo.n_parametros():,} parámetros. {len(aprende)} piezas para aprender y {len(examina)} para el examen\n")
    print("Entre cuántas fichas duda, en piezas que no ha visto:")
    for n in (1, 2, 3):
        p = mi_gpt.Contador(ids, n, len(c.fichas)).perdida(prueba)
        print(f"   {f'contar las {n} fichas anteriores' if n > 1 else 'contar la ficha anterior':<34}{np.exp(p):5.1f}")
    print(f"   {'el GPT':<34}{np.exp(perdida_media(c.modelo, prueba, np.random.default_rng(0), 40)):5.1f}\n")

    normales = [[f for f in (c.fichas[i] for i in c.vocab.codificar(a_texto(p, c.fichas)))] for _, p in aprende]
    trozos = [set() for _ in range(tope)]
    for p in normales:
        n = notas(p)
        for k in range(1, tope):
            trozos[k].update(tuple(n[i:i + k]) for i in range(len(n) - k + 1))
    rng = np.random.default_rng(0)
    grupos = {"de personas, sin ver": [p for _, p in examina]}
    for temperatura in (0.6, 0.9, 1.2):
        grupos[f"del GPT, temperatura {temperatura}"] = [
            c.seguir([("6/8", "4/4", "3/4")[i % 3]], rng, temperatura, contar=False) for i in range(cuantas)]
    grupos["con la regla del compás, 0.9"] = [c.seguir([("6/8", "4/4", "3/4")[i % 3]], rng) for i in range(cuantas)]
    print(f"{'':<30}{'compases justos':>16}{'notas de la escala':>20}{'copia más larga (mediana y máxima)':>38}")
    for nombre, piezas in grupos.items():
        justos = np.sum([compases_justos(p) for p in piezas], 0)
        alturas = [int(f.split(":")[0]) % 12 for p in piezas for f in notas(p) if f[0] != "r"]
        copias = [copia_mas_larga(p, trozos) for p in piezas]
        print(f"{nombre:<30}{justos[0] / justos[1]:>16.0%}{np.mean([a in (0, 2, 4, 5, 7, 9, 11) for a in alturas]):>20.0%}"
              f"{np.median(copias):>26.0f}{max(copias):>12}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("compas", nargs="?", default="6/8", choices=["6/8", "4/4", "2/4", "3/4"])
    ap.add_argument("--semilla", type=int)
    ap.add_argument("--temperatura", type=float, default=0.9)
    ap.add_argument("--salida", type=Path, default=Path("melodia.wav"))
    ap.add_argument("--examen", action="store_true")
    ap.add_argument("--entrenar", type=float, metavar="MINUTOS")
    a = ap.parse_args()
    if a.entrenar:
        return entrenar(a.entrenar)
    if a.examen:
        return examen()
    pieza = Compositor().seguir([a.compas], np.random.default_rng(a.semilla), a.temperatura)
    sonar(pieza, a.salida)
    print(en_letra(pieza))
    print(f"\nGuardada en {a.salida}: {len(notas(pieza))} notas.")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
