"""Reordenar: una primera búsqueda barata y amplia, una segunda lenta y fina.

Interacción tardía (ColBERT): cada palabra de la pregunta busca su mejor pareja en el
pasaje y se suman esos máximos. Los vectores por token están precalculados con E5.
"""

import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "modulos" / "13-rag"))
from rag import Recuperador, cargar_documentos, cargar_preguntas, trocear  # noqa: E402


class PorToken:
    def __init__(self, ruta=RAIZ / "datos" / "tokens-e5.npz"):
        z = np.load(ruta)
        cortes = z["cortes"]
        V = z["vectores"].astype(np.float32)
        V /= np.linalg.norm(V, axis=1, keepdims=True) + 1e-9
        self.V = {t: V[a:b] for t, a, b in zip(z["textos"].tolist(), cortes, cortes[1:])}

    def maxsim(self, pregunta: str, pasaje: str) -> float:
        afinidad = self.V[pregunta] @ self.V[pasaje].T  # (tokens pregunta, tokens pasaje)
        return float(afinidad.max(1).mean())


def puesto(textos, clave):
    return next((i for i, t in enumerate(textos, 1) if clave in t), None)


def main():
    trozos, preguntas, tokens = trocear(cargar_documentos()), cargar_preguntas(), PorToken()
    r = Recuperador(trozos)
    print("Puesto del pasaje correcto antes y después de reordenar\n")
    print(f"{'candidatos':>11}{'llega al reordenador':>23}{'acierto@1 antes':>18}{'después':>10}")
    for n in (3, 10, len(trozos)):
        llega, antes, despues = [], [], []
        for p in preguntas:
            candidatos = [t.texto for t, _ in r.buscar(p["pregunta"], n, "lexico")]
            final = sorted(candidatos, key=lambda t: -tokens.maxsim(p["pregunta"], t))
            llega.append(puesto(candidatos, p["clave"]) is not None)
            antes.append(puesto(candidatos, p["clave"]) == 1)
            despues.append(puesto(final, p["clave"]) == 1)
        print(f"{n:>11}{np.mean(llega):>23.0%}{np.mean(antes):>18.0%}{np.mean(despues):>10.0%}")
    print("\nEl reordenador no puede rescatar lo que la primera búsqueda dejó fuera.")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
