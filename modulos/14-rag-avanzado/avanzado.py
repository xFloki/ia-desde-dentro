"""Cuando el RAG básico no llega: contexto en los trozos, diversidad y preguntas multisalto."""

import re
import sys
from collections import defaultdict, deque
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "modulos" / "13-rag"))
from rag import (  # noqa: E402
    Precalculados,
    Recuperador,
    cargar_documentos,
    cargar_preguntas,
    trocear,
)


# --- 1. un trozo suelto pierde el hilo ----------------------------------------------
def acierto(trozos, preguntas, emb, con_titulo: bool, k=1) -> float:
    """Mismo buscador semántico, con y sin el título del documento pegado a cada trozo."""
    V = emb([f"{t.titulo}. {t.texto}" if con_titulo else t.texto for t in trozos])
    aciertos = []
    for p in preguntas:
        s = V @ emb([p["pregunta"]])[0]
        aciertos.append(any(p["clave"] in trozos[i].texto for i in np.argsort(-s)[:k]))
    return float(np.mean(aciertos))


# --- 2. diversidad: no gastar el prompt en repetir lo mismo ---------------------------
def mmr(relevancia: np.ndarray, V: np.ndarray, k: int, equilibrio=0.9) -> list[int]:
    """Maximal Marginal Relevance: relevante para la pregunta, distinto de lo ya elegido."""
    elegidos = [int(relevancia.argmax())]
    while len(elegidos) < k:
        repetido = (V @ V[elegidos].T).max(1)
        nota = equilibrio * relevancia - (1 - equilibrio) * repetido
        nota[elegidos] = -np.inf
        elegidos.append(int(nota.argmax()))
    return elegidos


# --- 3. grafo de entidades: conectar documentos que no se parecen ------------------------
class Grafo:
    """Une los trozos que mencionan la misma entidad (aquí, nombres propios).

    En un sistema real, un LLM extrae entidades y relaciones; la idea es la misma.
    """

    def __init__(self, trozos):
        self.trozos = trozos
        self.menciones = defaultdict(set)
        self.entidades = []
        for i, t in enumerate(trozos):
            nombres = self.extraer(t.texto)
            self.entidades.append(nombres)
            for n in nombres:
                self.menciones[n].add(i)

    @staticmethod
    def extraer(texto: str) -> set[str]:
        """Mayúsculas que no abren frase, y nombres compuestos."""
        nombre = r"[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?: [A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)*"
        return {m.group() for m in re.finditer(rf"(?<=[a-záéíóúñ,] ){nombre}", texto)}

    def expandir(self, semillas: list[int], saltos=1) -> list[tuple[int, str]]:
        """Recorre el grafo en anchura desde los trozos encontrados."""
        visto, cola, salida = set(semillas), deque((s, 0) for s in semillas), []
        while cola:
            i, d = cola.popleft()
            if d == saltos:
                continue
            for entidad in sorted(self.entidades[i], key=lambda e: len(self.menciones[e])):
                for j in sorted(self.menciones[entidad] - visto):
                    visto.add(j)
                    salida.append((j, entidad))
                    cola.append((j, d + 1))
        return salida


def main():
    docs = cargar_documentos()
    frases, parrafos = trocear(docs, "frase"), trocear(docs)

    emb = Precalculados()
    print("1) Contexto pegado al trozo: ¿cuántas veces acierta el primer resultado?")
    for nombre, ts in (("frases", frases), ("párrafos", parrafos)):
        sin, con = (acierto(ts, cargar_preguntas(), emb, c) for c in (False, True))
        print(f"   {nombre:<9} solo el trozo {sin:.0%}   título + trozo {con:.0%}")

    print("\n2) MMR sobre frases: «¿Cuántos días de vacaciones tengo?»")
    textos = [t.texto for t in frases]
    V = emb(textos)
    rel = V @ emb(["¿Cuántos días de vacaciones tengo?"])[0]
    # Dos copias casi iguales, como pasa con versiones antiguas o correos reenviados.
    copias = np.concatenate([V, V[[rel.argmax()] * 2]])
    rel = np.concatenate([rel, [rel.max()] * 2])
    textos += [textos[rel.argmax()] + " (copia)"] * 2
    centrados = copias - V.mean(0)
    centrados /= np.linalg.norm(centrados, axis=1, keepdims=True)
    for nombre, ids in (("por relevancia", np.argsort(-rel, kind="stable")[:3]),
                        ("con MMR", mmr(rel, centrados, 3))):
        print(f"   {nombre}:")
        for i in ids:
            print(f"      {textos[i][:90]}")

    print("\n3) Pregunta multisalto: «¿Quién dirige al equipo que mantiene Clavileño?»")
    r = Recuperador(parrafos)
    consulta = "equipo que mantiene Clavileño"
    semilla = r.buscar(consulta, 1, "lexico")[0][0]
    print(f"   búsqueda: [{semilla.doc}] {semilla.texto[:95]}...")
    grafo = Grafo(parrafos)
    for j, entidad in grafo.expandir([parrafos.index(semilla)]):
        t = parrafos[j]
        print(f"   salto por «{entidad}»: [{t.doc}] {t.texto[:75]}...")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
