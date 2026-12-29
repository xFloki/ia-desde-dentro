"""¿Cuál es la página más importante de una carpeta? La que más visitaría alguien que va pinchando enlaces al azar.

    python proyectos/pagina-mas-importante/pagerank.py                  # las páginas de este curso
    python proyectos/pagina-mas-importante/pagerank.py ~/mi-web         # cualquier carpeta con .md o .html
    python proyectos/pagina-mas-importante/pagerank.py --examen         # ¿y si alguien hace trampas?
"""

from __future__ import annotations

import argparse
import json
import random
import re
import sys
from pathlib import Path
from urllib.parse import unquote

RAIZ = Path(__file__).resolve().parents[2]
FOTO = Path(__file__).with_name("curso.json")   # los enlaces del curso el día que se escribió el README: el examen no cambia aunque el curso crezca
SALTO = 0.15          # de cada 100 clics, 15 se van a una página cualquiera (el «factor de amortiguación» 0,85)
ENLACE_MD = re.compile(r"\]\(\s*(?:<([^>]+)>|([^)\s]+))")             # [texto](destino) y [texto](<con espacios.md>)
REFERENCIA = re.compile(r"^\s{0,3}\[[^\]]+\]:\s*<?([^\s>]+)", re.M)    # [1]: destino, para [texto][1]
OBSIDIAN = re.compile(r"\[\[([^\]|#]+)")                                # [[nota]], [[nota|texto]], [[nota#apartado]]
ENLACE_HTML = re.compile(r"""href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+))""", re.I)
CODIGO = re.compile(r"```.*?```|~~~.*?~~~|`[^`\n]*`", re.S)             # lo que está en un bloque de código no es un enlace
FUERA = ("node_modules", ".git", ".venv", "venv", "__pycache__")


def paginas(carpeta: Path) -> list[Path]:
    return sorted(p for p in carpeta.rglob("*") if p.suffix.lower() in (".md", ".html", ".htm")
                  and not any(parte in FUERA or parte.startswith(".") for parte in p.relative_to(carpeta).parts))


def destinos(texto: str, markdown: bool) -> list[str]:
    if not markdown:
        return [next(x for x in m if x) for m in ENLACE_HTML.findall(texto) if any(m)]
    texto = CODIGO.sub(" ", texto)
    return [a or b for a, b in ENLACE_MD.findall(texto)] + REFERENCIA.findall(texto) + ["[[" + x.strip() for x in OBSIDIAN.findall(texto)]


def enlaces(carpeta: Path) -> tuple[list[str], dict[str, set[str]]]:
    """Cada página y las páginas de la misma carpeta a las que enlaza (sin contar los enlaces a sí misma)."""
    carpeta = carpeta.resolve()
    todas = paginas(carpeta)
    nombre = {p.resolve(): p.relative_to(carpeta).as_posix() for p in todas}
    por_nombre = {}   # para [[nota]] de Obsidian: el nombre del archivo, sin carpeta ni extensión
    for p in todas:
        por_nombre.setdefault(p.stem.lower(), p.resolve())
    grafo = {n: set() for n in nombre.values()}

    def buscar(origen: Path, destino: str):
        if destino.startswith("[["):
            return por_nombre.get(destino[2:].lower().removesuffix(".md"))
        if destino.startswith("/"):   # desde la raíz de la web: probamos la carpeta, y la carpeta sin su primer nivel
            partes = destino.strip("/").split("/")
            opciones = [carpeta.joinpath(*partes), carpeta.joinpath(*partes[1:])] if partes[0] else [carpeta]
        else:
            opciones = [origen.parent / destino]
        for d in opciones:
            for prueba in (d, d.with_name(d.name + ".md"), d.with_name(d.name + ".html")):
                prueba = prueba.resolve()
                if prueba.is_dir():
                    prueba = next((prueba / i for i in ("README.md", "index.html") if (prueba / i).exists()), prueba)
                if prueba in nombre:
                    return prueba
        return None

    for p in todas:
        try:
            texto = p.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue   # sin permiso para leerla: cuenta como página, pero sin enlaces
        for destino in destinos(texto, p.suffix.lower() == ".md"):
            destino = unquote(destino.split("#")[0].split("?")[0])
            if not destino or re.match(r"[a-z][a-z0-9+.-]*:", destino, re.I):
                continue   # anclas dentro de la página, http:, mailto:...
            d = buscar(p, destino)
            if d is not None and nombre[d] != nombre[p.resolve()]:
                grafo[nombre[p.resolve()]].add(nombre[d])
    return list(grafo), grafo


def pagerank(nodos, grafo, salto=SALTO, confianza=None, tolerancia=1e-10, maximo=1000):
    """Reparte la visita de cada página entre sus enlaces, una y otra vez, hasta que deja de cambiar.
    Al saltar, cae en cualquier página, o solo en las de `confianza` si se da esa lista.
    Devuelve las probabilidades y cuántas vueltas hicieron falta."""
    n = len(nodos)
    destino = set(confianza or nodos)
    a_saltar = {x: (1 / len(destino) if x in destino else 0.0) for x in nodos}
    p = {x: 1 / n for x in nodos}
    vuelta = 0
    while vuelta < maximo:
        vuelta += 1
        sin_salida = sum(p[x] for x in nodos if not grafo[x])   # quien llega a una página sin enlaces, salta
        nuevo = {x: (salto + (1 - salto) * sin_salida) * a_saltar[x] for x in nodos}
        for x in nodos:
            for y in grafo[x]:
                nuevo[y] += (1 - salto) * p[x] / len(grafo[x])
        cambio = sum(abs(nuevo[x] - p[x]) for x in nodos)
        p = nuevo
        if cambio < tolerancia:
            break
    return p, vuelta


def surfista(nodos, grafo, clics=200_000, salto=SALTO, semilla=0):
    """Lo mismo, a lo bruto: alguien que pincha enlaces al azar. Cuenta dónde pasa el tiempo."""
    rng, visitas = random.Random(semilla), dict.fromkeys(nodos, 0)
    aqui = rng.choice(nodos)
    for _ in range(clics):
        visitas[aqui] += 1
        aqui = rng.choice(nodos) if rng.random() < salto or not grafo[aqui] else rng.choice(sorted(grafo[aqui]))
    return {x: v / clics for x, v in visitas.items()}


def entrantes(nodos, grafo):
    c = dict.fromkeys(nodos, 0)
    for x in nodos:
        for y in grafo[x]:
            c[y] += 1
    return c


def pc(x: float, cifras=1) -> str:
    return f"{x:.{cifras}%}".replace(".", ",").replace("%", " %")


def corto(nombre: str) -> str:
    return nombre.removesuffix("/README.md").removesuffix("/index.html")


def tabla(nodos, grafo, cuantas=12):
    p, vueltas = pagerank(nodos, grafo)
    e = entrantes(nodos, grafo)
    orden_e = sorted(nodos, key=lambda x: (-e[x], x))
    mayor = max(p.values())
    quieto = f"PageRank tras {vueltas} vueltas." if vueltas < 1000 else "Tras 1.000 vueltas los números aún se mueven: hay páginas que se pasan las visitas sin parar. Sube los saltos."
    print(f"{len(nodos)} páginas y {sum(map(len, grafo.values()))} enlaces entre ellas. {quieto}\n")
    print(f"{'':<4}{'página':<44}{'visitas':>8}  {'':<20}{'enlaces que recibe':>20}")
    for i, x in enumerate(sorted(nodos, key=lambda x: -p[x])[:cuantas], 1):
        barra = "█" * round(20 * p[x] / mayor)
        print(f"{i:>2}. {corto(x)[:43]:<44}{pc(p[x]):>8}  {barra:<20}{e[x]:>12}  (puesto {orden_e.index(x) + 1})")


def granja(nodos, grafo, victima, cuantas):
    """Una trampa clásica: muchas páginas inventadas que solo enlazan a una."""
    g = {x: set(v) for x, v in grafo.items()}
    falsas = [f"granja/{i}.md" for i in range(cuantas)]
    for f in falsas:
        g[f] = {victima}
    return nodos + falsas, g


def del_curso():
    nodos, grafo = enlaces(RAIZ)
    nodos = [x for x in nodos if not x.startswith("docs/") and not x.endswith(".en.md")]   # la web y la traducción repiten los README
    return nodos, {x: {y for y in grafo[x] if y in nodos} for x in nodos}


def examen():
    foto = json.loads(FOTO.read_text(encoding="utf-8"))
    nodos, grafo = list(foto), {x: set(v) for x, v in foto.items()}
    print(f"Con los enlaces del curso guardados en {FOTO.name}. Sin --examen, mira el curso tal como está hoy.\n")
    tabla(nodos, grafo, 8)

    print("\n¿Contar enlaces o pinchar al azar dan lo mismo? El surfista con 200.000 clics frente al cálculo:")
    p, _ = pagerank(nodos, grafo)
    s = surfista(nodos, grafo)
    peor = max(nodos, key=lambda x: abs(s[x] - p[x]))
    print(f"   la mayor diferencia es en {corto(peor)}: {pc(s[peor], 2)} frente a {pc(p[peor], 2)}")

    print("\n¿Cuánto salta a una página cualquiera?")
    for salto in (0.5, 0.15, 0.01):
        q, v = pagerank(nodos, grafo, salto)
        top = max(q, key=q.get)
        print(f"   {pc(salto, 0):>5} de saltos: {v:>4} vueltas; la primera es {corto(top)} con {pc(q[top])}")

    victima = min((x for x in nodos if x.startswith("proyectos/")), key=lambda x: (p[x], x))
    print(f"\nTrampa: páginas inventadas que solo enlazan a {corto(victima)}, hoy la última de los proyectos.")
    print(f"{'páginas falsas':>16}{'contando enlaces':>19}{'PageRank':>11}{'saltando solo a páginas de fiar':>34}")
    for cuantas in (0, 10, 50, 200):
        n2, g2 = granja(nodos, grafo, victima, cuantas)
        e2 = entrantes(n2, g2)
        q, _ = pagerank(n2, g2)
        f, _ = pagerank(n2, g2, confianza=nodos)
        puesto = lambda v: sorted(nodos, key=lambda x: (-v[x], x)).index(victima) + 1  # noqa: E731
        print(f"{cuantas:>16}{puesto(e2):>19}{puesto(q):>11}{puesto(f):>34}")
    print("\nNadie enlaza a las páginas falsas: lo que tienen les llega solo por los saltos al azar. "
          "Si los saltos van solo a páginas de fiar, no les llega nada, y la trampa no sirve.")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("carpeta", nargs="?", help="una carpeta con páginas .md o .html; sin ella, este curso")
    ap.add_argument("--examen", action="store_true", help="comprueba el cálculo y prueba una trampa")
    ap.add_argument("--foto", action="store_true", help=argparse.SUPPRESS)  # rehace curso.json
    ap.add_argument("-n", type=int, default=12, help="cuántas páginas enseñar")
    a = ap.parse_args()
    if a.examen:
        return examen()
    if a.foto:
        nodos, grafo = del_curso()
        FOTO.write_text(json.dumps({x: sorted(grafo[x]) for x in nodos}, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
        return print(f"{FOTO.name}: {len(nodos)} páginas")
    carpeta = Path(a.carpeta).expanduser() if a.carpeta else RAIZ
    if not carpeta.is_dir():
        ap.error(f"no encuentro la carpeta {carpeta}")
    nodos, grafo = del_curso() if not a.carpeta else enlaces(carpeta)
    if len(nodos) < 2:
        ap.error(f"en {carpeta} hay {len(nodos)} páginas .md o .html: hacen falta al menos dos")
    if not any(grafo.values()):
        print("Ninguna página enlaza a otra de la carpeta: todas valen lo mismo.")
        return
    tabla(nodos, grafo, a.n)


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
