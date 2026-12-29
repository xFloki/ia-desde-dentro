"""Ingeniería de contexto: qué ve el modelo en cada paso, y cuánto cuesta.

Tres ideas medidas: el coste del historial, la carga gradual de habilidades y cómo se
acumulan los fallos.
"""

import re
import sys
from pathlib import Path

CARPETA = Path(__file__).with_name("habilidades")


def tokens(texto: str) -> int:
    """Estimación gruesa: unos cuatro caracteres por token."""
    return max(1, len(texto) // 4)


# --- 1. un historial que crece ---------------------------------------------------------
def simular_tarea(estrategia: str, pasos=20, resultado=1500, nota=40, base=800):
    """Tokens de entrada leídos en total por un agente que hace `pasos` llamadas.

    Cada llamada devuelve `resultado` tokens. El modelo relee todo su contexto cada vez.
    """
    total, contexto = 0, base
    for paso in range(1, pasos + 1):
        total += contexto
        if estrategia == "historial completo":
            contexto = base + resultado * paso
        elif estrategia == "recortar antiguos":  # deja 50 tokens de cada resultado viejo
            recientes = min(paso, 2)
            contexto = base + resultado * recientes + 50 * (paso - recientes)
        else:  # tomar notas: apunta lo importante y conserva solo el último resultado
            contexto = base + nota * paso + resultado
    return total, contexto


# --- 2. habilidades: se cargan solo cuando hacen falta --------------------------------------
class Habilidades:
    """Formato abierto Agent Skills: una carpeta con SKILL.md y dos metadatos obligatorios."""

    def __init__(self, carpeta=CARPETA):
        self.rutas, self.fichas = {}, {}
        for ruta in sorted(Path(carpeta).glob("*/SKILL.md")):
            cabecera = ruta.read_text(encoding="utf-8").split("---")[1]
            datos = dict(re.findall(r"^(\w+): (.+)$", cabecera, re.M))
            if datos["name"] != ruta.parent.name:
                raise ValueError(f"{ruta}: 'name' debe coincidir con la carpeta")
            self.rutas[datos["name"]], self.fichas[datos["name"]] = ruta, datos["description"]

    def indice(self) -> str:
        """Nivel 1, siempre en el contexto: nombre y cuándo usarla."""
        return "\n".join(f"- {n}: {d}" for n, d in self.fichas.items())

    def cargar(self, nombre: str) -> str:
        """Nivel 2, solo si el modelo la pide: las instrucciones completas."""
        return self.rutas[nombre].read_text(encoding="utf-8").split("---", 2)[2].strip()


# --- 3. los fallos se multiplican --------------------------------------------------------------
def exito_total(por_paso: float, pasos: int, reintentos=0) -> float:
    """Con verificación, cada paso puede repetirse `reintentos` veces."""
    return (1 - (1 - por_paso) ** (reintentos + 1)) ** pasos


def main():
    print("1) Veinte llamadas a herramientas de 1.500 tokens cada una")
    print(f"   {'estrategia':<20}{'tokens leídos en total':>24}{'contexto al final':>20}")
    for e in ("historial completo", "recortar antiguos", "tomar notas"):
        total, final = simular_tarea(e)
        print(f"   {e:<20}{total:>24,}{final:>20,}")

    h = Habilidades()
    completo = sum(tokens(h.cargar(n)) for n in h.fichas)
    print("\n2) Habilidades")
    print("   " + h.indice().replace("\n", "\n   "))
    print(f"   índice: {tokens(h.indice())} tokens, frente a {completo} si se cargan enteras")
    print("   con 50 habilidades como estas: "
          f"{25 * tokens(h.indice()):,} frente a {25 * completo:,} en cada llamada")

    print("\n3) Probabilidad de terminar bien una tarea de n pasos")
    print(f"   {'acierto por paso':<18}{'5 pasos':>9}{'20 pasos':>10}{'50 pasos':>10}   20 pasos con un reintento")
    for p in (0.90, 0.95, 0.99):
        print(f"   {p:<18.0%}{exito_total(p, 5):>9.0%}{exito_total(p, 20):>10.0%}"
              f"{exito_total(p, 50):>10.0%}   {exito_total(p, 20, 1):>10.0%}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
