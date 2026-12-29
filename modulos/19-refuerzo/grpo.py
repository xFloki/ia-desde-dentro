"""Del laberinto a los LLM: GRPO con recompensa verificable, y qué pasa si se puede hacer trampa.

La política recibe una suma (a+b) y escribe una respuesta entre 0 y 18. Nadie le enseña
la solución: solo un verificador que dice si acertó.
"""

import sys

import numpy as np

from minia import MLP, Adam, Tensor

TRUCO = 19  # acción extra: «la respuesta correcta es la correcta», no dice nada


def representar(a, b):
    return Tensor(np.concatenate([np.eye(10)[a], np.eye(10)[b]], 1))


def verificador(a, b, r):
    """Recompensa honrada: 1 si la cuenta está bien."""
    return (r == a + b).astype(np.float32)


def verificador_con_agujero(a, b, r):
    """Un juez mal escrito que da por buena la respuesta tramposa con premio extra."""
    return verificador(a, b, r) + 1.2 * (r == TRUCO)


def grpo(recompensa, rng, pasos=600, preguntas=24, grupo=16, lr=3e-3, normalizar=True):
    """Para cada pregunta, muestrea un grupo de respuestas. La línea base es la media del grupo."""
    red = MLP([20, 96, 20], rng, "relu")
    red.capas[-1].b.datos[TRUCO] = -4.0  # al principio el truco es rarísimo
    opt = Adam(red.parametros(), lr=lr)
    historia = []
    for paso in range(pasos + 1):
        a, b = np.repeat(rng.integers(0, 10, (2, preguntas)), grupo, axis=1)
        p = red(representar(a, b)).softmax()
        azar = rng.random(len(a))[:, None]
        r = np.minimum((p.datos.cumsum(1) < azar).sum(1), 19)
        premio = recompensa(a, b, r).reshape(preguntas, grupo)
        ventaja = premio - premio.mean(1, keepdims=True)
        if normalizar:
            ventaja = ventaja / (premio.std(1, keepdims=True) + 1e-6)
        elegidas = p[np.arange(len(a)), r]
        (-((elegidas + 1e-9).log() * Tensor(ventaja.reshape(-1)))).mean().backward()
        opt.paso()
        if paso % (pasos // 4) == 0:
            historia.append((paso, float(premio.mean()), acierto(red), float((r == TRUCO).mean())))
    return red, historia


def acierto(red) -> float:
    """Mide lo que de verdad importa, no la recompensa."""
    a, b = np.divmod(np.arange(100), 10)
    return float((red(representar(a, b)).datos.argmax(1) == a + b).mean())


def main():
    for nombre, f in (("verificador correcto", verificador),
                      ("verificador con un agujero", verificador_con_agujero)):
        print(f"{nombre}\n   {'paso':>5}{'recompensa':>12}{'sumas correctas':>17}{'usa el truco':>14}")
        _, historia = grpo(f, np.random.default_rng(0))
        for paso, premio, ok, truco in historia:
            print(f"   {paso:>5}{premio:>12.2f}{ok:>17.0%}{truco:>14.0%}")
        print()
    print("Con el agujero la recompensa sube más que nunca y el modelo deja de sumar.")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
