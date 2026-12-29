"""Aprender de preferencias: 'esta respuesta me gusta más que esta otra' (DPO)."""

import sys

import numpy as np

from minia import Adam, Tensor

RESPUESTAS = [
    "Respuesta correcta y breve",
    "Respuesta correcta pero interminable",
    "«No lo sé» cuando no lo sabe",
    "Invención dicha con seguridad",
    "Respuesta grosera",
]
UTILIDAD_REAL = np.array([2.0, 0.8, 1.0, -1.0, -2.0])  # el algoritmo nunca la ve


def comparaciones(n, rng):
    """Personas que eligen entre dos respuestas, con sus incoherencias (Bradley-Terry)."""
    a = rng.integers(0, 5, n)
    b = (a + rng.integers(1, 5, n)) % 5
    gana_a = rng.random(n) < 1 / (1 + np.exp(UTILIDAD_REAL[b] - UTILIDAD_REAL[a]))
    return np.where(gana_a, a, b), np.where(gana_a, b, a)


def log_probs(logits: Tensor) -> Tensor:
    return logits.softmax().log()


def dpo(logits_ref, ganadora, perdedora, beta, pasos=400, lr=0.03):
    """pérdida = -log σ( β · [ (logπ - logπ_ref)(ganadora) - (logπ - logπ_ref)(perdedora) ] )"""
    politica = Tensor(logits_ref.copy(), entrenable=True)
    ref = log_probs(Tensor(logits_ref)).datos
    opt = Adam([politica], lr=lr)
    for _ in range(pasos):
        ventaja = log_probs(politica) - ref
        margen = (ventaja[ganadora] - ventaja[perdedora]) * beta
        (-(margen.sigmoide().log())).mean().backward()
        opt.paso()
    return politica.softmax().datos


def main():
    rng = np.random.default_rng(0)
    # modelo preentrenado: imita internet, donde abunda la seguridad sin fundamento
    base = np.log(np.array([0.15, 0.30, 0.03, 0.40, 0.12], dtype=np.float32))
    g, p = comparaciones(2000, rng)
    columnas = {"antes": np.exp(base)}
    for beta in (2.0, 0.5):
        columnas[f"DPO β={beta}"] = dpo(base, g, p, beta)
    print(f"{'':<38}" + "".join(f"{c:>12}" for c in columnas))
    for i, r in enumerate(RESPUESTAS):
        print(f"{r:<38}" + "".join(f"{v[i]:>12.1%}" for v in columnas.values()))
    print("\nβ alto: se queda cerca del modelo original. β bajo: persigue la preferencia.")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
