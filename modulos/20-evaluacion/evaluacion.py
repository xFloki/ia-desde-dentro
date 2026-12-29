"""Medir antes de opinar: métricas, incertidumbre y jueces que se equivocan."""

import sys

import numpy as np


def metricas(real, predicho) -> dict:
    vp = int(np.sum(real & predicho))
    precision = vp / max(predicho.sum(), 1)
    cobertura = vp / max(real.sum(), 1)
    f1 = 2 * precision * cobertura / max(precision + cobertura, 1e-9)
    return dict(exactitud=float((real == predicho).mean()), precision=float(precision),
                cobertura=float(cobertura), f1=float(f1))


def intervalo(valores, rng, n=2000, confianza=0.95):
    """Bootstrap: remuestrea el propio conjunto para saber cuánto bailaría la media."""
    valores = np.asarray(valores, dtype=float)
    medias = valores[rng.integers(0, len(valores), (n, len(valores)))].mean(1)
    cola = (1 - confianza) / 2
    return tuple(float(q) for q in np.quantile(medias, [cola, 1 - cola]))


def comparar_pareado(a, b, rng):
    """Intervalo de la diferencia caso a caso. Si contiene el 0, no hay ganador claro."""
    return intervalo(np.asarray(a, float) - np.asarray(b, float), rng)


def detectar_mejora(n, rng, emparejado: bool, veces=500) -> float:
    """Con qué frecuencia se detecta que B es mejor que A (80 % frente a 76 %) con n preguntas.

    B acierta casi todo lo que A acertaba y rescata algunos fallos, como al mejorar un prompt.
    Emparejar es hacer a ambos las mismas preguntas y restar una a una.
    """
    def sistema_a():
        return rng.random((veces, n)) < 0.76

    def sistema_b(a):
        return np.where(a, rng.random(a.shape) < 0.96, rng.random(a.shape) < 0.29)

    a = sistema_a()
    b = sistema_b(a if emparejado else sistema_a())
    diferencia = b.mean(1) - a.mean(1)
    if emparejado:
        error = (b.astype(float) - a).std(1) / np.sqrt(n)
    else:
        error = np.sqrt((a.var(1) + b.var(1)) / n)
    return float((diferencia > 1.96 * error).mean())


def contaminacion(rng, memorizado=0.3, sabe=0.5, n=2000):
    """Un modelo que ha visto parte del examen acierta más en el original que en variantes."""
    visto = rng.random(n) < memorizado
    original = visto | (rng.random(n) < sabe)
    variante = rng.random(n) < sabe  # misma dificultad, otras palabras: la memoria no ayuda
    return float(original.mean()), float(variante.mean())


def kappa(a, b) -> float:
    """Acuerdo entre dos evaluadores, descontando el que habría por azar."""
    a, b = np.asarray(a), np.asarray(b)
    observado = (a == b).mean()
    azar = sum((a == c).mean() * (b == c).mean() for c in np.unique(np.concatenate([a, b])))
    return float((observado - azar) / (1 - azar)) if azar < 1 else 1.0


def juez_sesgado(calidad_a, calidad_b, largo_a, largo_b, rng, posicion=0.9, longitud=0.4):
    """Juez simulado que premia al primero y al más largo, además de la calidad."""
    s = (calidad_a - calidad_b) + posicion + longitud * (largo_a - largo_b)
    return rng.random(np.shape(s)) < 1 / (1 + np.exp(-s))  # True: prefiere A


def experimento_juez(rng, n=4000):
    """Dos sistemas idénticos en calidad; el segundo escribe más. ¿Quién gana?"""
    qa, qb = rng.normal(size=n), rng.normal(size=n)
    la, lb = np.zeros(n), np.ones(n)
    siempre_primero = juez_sesgado(qa, qb, la, lb, rng).mean()
    ida = juez_sesgado(qa, qb, la, lb, rng)
    vuelta = ~juez_sesgado(qb, qa, lb, la, rng)
    alternando = (ida.mean() + vuelta.mean()) / 2
    sin_longitud = (juez_sesgado(qa, qb, la, la, rng).mean()
                    + (~juez_sesgado(qb, qa, la, la, rng)).mean()) / 2
    return float(siempre_primero), float(alternando), float(sin_longitud)


def main():
    rng = np.random.default_rng(0)
    print("1) La exactitud engaña con clases desequilibradas (1 % de fraude)")
    real = np.zeros(10_000, bool)
    real[:100] = True
    nunca = np.zeros_like(real)
    detector = np.where(real, rng.random(len(real)) < 0.8, rng.random(len(real)) < 0.02)
    for nombre, p in (("decir siempre «no»", nunca), ("detector real", detector)):
        print(f"   {nombre:<20}", {k: round(v, 3) for k, v in metricas(real, p).items()})

    print("\n2) ¿Es mejor el sistema B? Con infinitos casos: A 74 %, B 77 %")
    for n in (50, 200, 2000):
        dificultad = rng.random(n)  # los mismos casos para ambos
        a, b = dificultad < 0.80, dificultad < 0.84
        ruido = rng.random((2, n)) < 0.1
        a, b = a ^ ruido[0], b ^ ruido[1]
        lo, hi = comparar_pareado(b, a, rng)
        print(f"   {n:4d} casos: A {a.mean():.0%}, B {b.mean():.0%}, diferencia entre "
              f"{lo:+.1%} y {hi:+.1%}  ->  {'B gana' if lo > 0 else 'no se puede afirmar'}")

    print("   ¿con qué frecuencia se detecta una mejora del 76 al 80 %?")
    for n in (200, 500, 1000):
        print(f"   {n:4d} preguntas: mismas para ambos {detectar_mejora(n, rng, True):.0%}, "
              f"distintas {detectar_mejora(n, rng, False):.0%}")

    print("\n3) Un LLM como juez, con dos sistemas de idéntica calidad (lo justo: 50 %)")
    fijo, alterna, neutro = experimento_juez(rng)
    print(f"   A siempre primero: gana A el {fijo:.0%}")
    print(f"   alternando el orden: gana A el {alterna:.0%} (queda el sesgo por longitud)")
    print(f"   alternando y con longitudes iguales: gana A el {neutro:.0%}")

    print("\n4) Validar al juez contra personas")
    persona = rng.random(300) < 0.85
    vago = np.ones(300, bool)
    bueno = np.where(rng.random(300) < 0.92, persona, ~persona)
    for nombre, j in (("juez que aprueba todo", vago), ("juez cuidadoso", bueno)):
        print(f"   {nombre:<22} coincide {(j == persona).mean():.0%}   kappa {kappa(j, persona):.2f}")

    original, variante = contaminacion(rng)
    print("\n5) ¿Se sabe el examen de memoria?")
    print(f"   preguntas publicadas {original:.0%}   las mismas, reformuladas {variante:.0%}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
