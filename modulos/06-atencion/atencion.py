"""La atención, aislada: una búsqueda en un diccionario blando."""

import sys

import numpy as np

from minia import MLP, Adam, Lineal, Modulo, Tensor, concatenar, entropia_cruzada


def softmax(z):
    z = np.exp(z - z.max(-1, keepdims=True))
    return z / z.sum(-1, keepdims=True)


def atencion(Q, K, V, mascara=None):
    """softmax(QKᵀ/√d)·V. Devuelve también los pesos para poder mirarlos."""
    afinidad = Q @ K.swapaxes(-1, -2) / np.sqrt(Q.shape[-1])
    if mascara is not None:
        afinidad = np.where(mascara, afinidad, -np.inf)
    pesos = softmax(afinidad)
    return pesos @ V, pesos


def diccionario_blando():
    """Claves con significado; la consulta recupera el valor de la clave más parecida."""
    claves = ["animal", "comida", "lugar"]
    K = np.eye(3) * 6
    V = np.array([[10.0], [20.0], [30.0]])
    for nombre, q in (("animal", [6, 0, 0]), ("mitad comida, mitad lugar", [0, 4, 4])):
        salida, pesos = atencion(np.array([q], dtype=float), K, V)
        print(f"   consulta '{nombre}': pesos "
              f"{dict(zip(claves, pesos[0].round(2).tolist()))} -> {salida[0, 0]:.1f}")


class Buscador(Modulo):
    """Tarea: secuencia de pares (letra, número) y una letra final. Responder su número.

    Una sola capa de atención puede resolverla porque aprende a *buscar por contenido*.
    """

    def __init__(self, d, rng, con_atencion=True, letras=8, numeros=8):
        self.con_atencion = con_atencion
        self.letra = Tensor(rng.normal(0, 0.3, (letras, d)), entrenable=True)
        self.numero = Tensor(rng.normal(0, 0.3, (numeros, d)), entrenable=True)
        self.q, self.k = Lineal(d, d, rng), Lineal(d, d, rng)
        self.salida = MLP([2 * d, 32, numeros], rng)
        self.pesos = None

    def __call__(self, letras, numeros, pregunta):
        K, V = self.k(self.letra[letras]), self.numero[numeros]  # (B, T, d)
        q = self.letra[pregunta]  # (B, d)
        B, T, d = K.forma
        if self.con_atencion:
            afinidad = K @ self.q(q).reshape(B, d, 1) * d**-0.5
            pesos = afinidad.reshape(B, 1, T).softmax()
        else:
            pesos = Tensor(np.full((B, 1, T), 1 / T))  # media: todos pesan igual
        self.pesos = pesos.datos[:, 0]
        return self.salida(concatenar([(pesos @ V).reshape(B, d), q]))


def pares(n, rng, T=5):
    letras = np.argsort(rng.random((n, 8)), axis=1)[:, :T]  # sin repetir
    numeros = rng.integers(0, 8, (n, T))
    donde = rng.integers(0, T, n)
    f = np.arange(n)
    return letras, numeros, letras[f, donde], numeros[f, donde], donde


def entrenar(con_atencion, rng, pasos=700):
    m = Buscador(16, rng, con_atencion)
    opt = Adam(m.parametros(), lr=5e-3)
    for _ in range(pasos):
        letras, numeros, preg, resp, _ = pares(64, rng)
        entropia_cruzada(m(letras, numeros, preg), resp).backward()
        opt.paso()
    letras, numeros, preg, resp, donde = pares(1000, rng)
    acierto = (m(letras, numeros, preg).datos.argmax(1) == resp).mean()
    mira_bien = (m.pesos.argmax(1) == donde).mean()
    return m, float(acierto), float(mira_bien)


def main():
    rng = np.random.default_rng(0)
    print("1) Un diccionario blando")
    diccionario_blando()

    print("\n2) Máscara causal: cada fila solo puede mirar a su izquierda")
    X = rng.normal(size=(5, 8))
    _, pesos = atencion(X, X, X, np.tril(np.ones((5, 5), bool)))
    print("   " + str(pesos.round(2)).replace("\n", "\n   "))

    print("\n3) Por qué se divide entre √d: sin escalar, el softmax se satura")
    for d in (4, 64, 1024):
        q, K = rng.normal(size=(500, 1, d)), rng.normal(size=(500, 10, d))
        crudo = (q @ K.swapaxes(1, 2))[:, 0]
        print(f"   d={d:<5} peso máximo medio  sin escalar {softmax(crudo).max(1).mean():.2f}"
              f"   escalado {softmax(crudo / np.sqrt(d)).max(1).mean():.2f}")

    print("\n4) Aprender a buscar: 'c4 a7 f1 b2 e0, ¿a?' -> 7")
    for nombre, con in (("media simple", False), ("atención", True)):
        m, acierto, mira = entrenar(con, rng)
        print(f"   {nombre:<13} acierto {acierto:.0%}" +
              (f"   mira la posición correcta el {mira:.0%} de las veces" if con else ""))
    letras, numeros, preg, resp, _ = pares(1, rng)
    m(letras, numeros, preg)
    secuencia = " ".join(f"{'abcdefgh'[a]}{n}" for a, n in zip(letras[0], numeros[0]))
    print(f"\n   Ejemplo: {secuencia}, ¿{'abcdefgh'[preg[0]]}? -> {resp[0]}   "
          f"pesos {m.pesos[0].round(2)}")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
