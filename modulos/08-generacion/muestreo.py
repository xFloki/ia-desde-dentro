"""El modelo da probabilidades; el texto lo escribe la estrategia de muestreo."""

import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "modulos" / "07-transformer"))
from transformer import GPT  # noqa: E402


def filtrar(logits, temperatura=1.0, top_k=0, top_p=1.0, min_p=0.0) -> np.ndarray:
    """Convierte logits en la distribución de la que finalmente se sortea."""
    if temperatura == 0:  # voraz: siempre la más probable
        p = np.zeros(len(logits))
        p[np.argmax(logits)] = 1
        return p
    z = np.asarray(logits, dtype=np.float64) / temperatura
    p = np.exp(z - z.max())
    p /= p.sum()
    orden = np.argsort(-p)
    vale = np.ones(len(p), bool)
    if top_k:
        vale[orden[top_k:]] = False
    if top_p < 1:  # el grupo más pequeño que acumula top_p
        antes = np.cumsum(p[orden]) - p[orden]
        vale[orden[antes >= top_p]] = False
    if min_p:  # al menos una fracción de la favorita
        vale[p < min_p * p.max()] = False
    p = np.where(vale, p, 0)
    return p / p.sum()


def entropia(p) -> float:
    """Bits de incertidumbre. 0 = certeza."""
    p = p[p > 0]
    return float(-(p * np.log2(p)).sum())


def generar(modelo, vocab, inicio, n, semilla=0, **ajustes) -> str:
    rng = np.random.default_rng(semilla)
    ids = list(vocab.codificar(inicio))
    for _ in range(n):
        logits = modelo(np.array([ids[-modelo.contexto:]])).datos[0, -1]
        ids.append(int(rng.choice(len(logits), p=filtrar(logits, **ajustes))))
    return vocab.decodificar(ids)


def repeticion(texto, n=8) -> float:
    """Fracción de trozos de n letras que ya habían salido."""
    trozos = [texto[i:i + n] for i in range(len(texto) - n)]
    return 1 - len(set(trozos)) / len(trozos)


def main():
    modelo, vocab = GPT.cargar(RAIZ / "datos" / "gpt-quijote.npz")
    print("1) Qué letra viene después de 'don Quijot' y de 'don '")
    for t in ("don Quijot", "don "):
        p = filtrar(modelo(vocab.codificar(t)[None]).datos[0, -1])
        mejores = ", ".join(f"{vocab.letras[i]!r} {p[i]:.0%}" for i in np.argsort(-p)[:5])
        print(f"   {t!r:<14} entropía {entropia(p):.2f} bits   {mejores}")

    print("\n2) La misma semilla con distintos ajustes")
    for nombre, aj in (
        ("voraz (T=0)", dict(temperatura=0)),
        ("T=0.7", dict(temperatura=0.7)),
        ("T=1", dict(temperatura=1)),
        ("T=1.6", dict(temperatura=1.6)),
        ("T=1.6 + top-p 0.8", dict(temperatura=1.6, top_p=0.8)),
        ("T=1 + top-k 5", dict(temperatura=1, top_k=5)),
    ):
        t = generar(modelo, vocab, "Respondió Sancho", 200, **aj)
        print(f"\n   [{nombre}]  repetición {repeticion(t):.0%}\n   " + t.replace("\n", " / "))


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
