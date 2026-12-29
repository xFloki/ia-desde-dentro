"""El asistente del modo historia, con las piezas de las soluciones.

    python historia/asistente.py                 # habla con él
    python historia/asistente.py --capitulo 4    # como estaba al acabar el capítulo 4
    python historia/asistente.py --examen        # la nota de cada capítulo
"""

import argparse
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
CAPITULOS = sorted(AQUI.glob("[0-9]*/solucion.py"))


def montar(hasta=None):
    """Junta los datos, las primeras `hasta` piezas (o todas) y el chasis. Devuelve todo lo definido."""
    espacio = {"__name__": "asistente", "__file__": str(AQUI / "base.py")}
    for ruta in [AQUI / "base.py", *CAPITULOS[:hasta], AQUI / "montaje.py"]:
        exec(compile(ruta.read_text(encoding="utf-8"), str(ruta), "exec"), espacio)
    return espacio


def notas(examen="EXAMEN"):
    """Aciertos al acabar cada capítulo. El primero aún no sabe corregir: lo corrige el segundo."""
    salida = []
    for n in range(1, len(CAPITULOS) + 1):
        a = montar(n)
        a.setdefault("nota", montar(2)["nota"])
        salida.append(sum(bien for *_, bien in a["corregir_examen"](a[examen])))
    return salida


def main():
    p = argparse.ArgumentParser(description="El asistente del modo historia")
    p.add_argument("--capitulo", type=int, default=len(CAPITULOS), choices=range(1, len(CAPITULOS) + 1))
    p.add_argument("--examen", action="store_true")
    a = p.parse_args()
    if not a.examen:
        return montar(a.capitulo)["charlar"]()
    datos = montar(2)
    total, nuevas = len(datos["EXAMEN"]), len(datos["INSPECCION"])
    print(f"{'capítulo':<16}{'examen':>10}{'inspección':>14}")
    for ruta, x, y in zip(CAPITULOS, notas(), notas("INSPECCION")):
        print(f"{ruta.parent.name:<16}{f'{x} de {total}':>10}{f'{y} de {nuevas}':>14}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
