"""Un motor de diferenciación automática en NumPy.

Es la pieza central del repositorio: redes, transformers, LoRA, difusión y CLIP se
entrenan con este archivo. El módulo 02 lo explica línea a línea.

La idea: cada operación guarda (1) de qué tensores viene y (2) cómo repartir el
gradiente hacia ellos. `backward()` recorre ese grafo al revés aplicando la regla
de la cadena.
"""

from __future__ import annotations

import numpy as np


def _deshacer_broadcast(g: np.ndarray, forma: tuple) -> np.ndarray:
    """Suma el gradiente en los ejes que NumPy expandió, para volver a `forma`."""
    while g.ndim > len(forma):
        g = g.sum(axis=0)
    for eje, n in enumerate(forma):
        if n == 1 and g.shape[eje] != 1:
            g = g.sum(axis=eje, keepdims=True)
    return g


class Tensor:
    def __init__(self, datos, padres=(), entrenable=False):
        self.datos = np.asarray(datos, dtype=np.float32)
        self.grad = None
        self.entrenable = entrenable or any(p.entrenable for p in padres)
        self._padres = padres if self.entrenable else ()
        self._repartir = None  # función: gradiente de salida -> gradiente de cada padre

    # --- utilidades -----------------------------------------------------------
    @property
    def forma(self):
        return self.datos.shape

    def __repr__(self):
        return f"Tensor(forma={self.forma}, entrenable={self.entrenable})"

    def _sumar_grad(self, g):
        if self.entrenable:
            g = _deshacer_broadcast(g, self.forma)
            self.grad = g if self.grad is None else self.grad + g

    def _nuevo(self, datos, padres, repartir):
        salida = Tensor(datos, padres)
        if salida.entrenable:
            salida._repartir = repartir
        return salida

    # --- operaciones ----------------------------------------------------------
    def __add__(self, otro):
        otro = a_tensor(otro)

        def repartir(g):
            self._sumar_grad(g)
            otro._sumar_grad(g)

        return self._nuevo(self.datos + otro.datos, (self, otro), repartir)

    def __mul__(self, otro):
        otro = a_tensor(otro)

        def repartir(g):
            self._sumar_grad(g * otro.datos)
            otro._sumar_grad(g * self.datos)

        return self._nuevo(self.datos * otro.datos, (self, otro), repartir)

    def __pow__(self, n: float):
        def repartir(g):
            self._sumar_grad(g * n * self.datos ** (n - 1))

        return self._nuevo(self.datos**n, (self,), repartir)

    def __matmul__(self, otro):
        otro = a_tensor(otro)
        def repartir(g):
            self._sumar_grad(g @ np.swapaxes(otro.datos, -1, -2))
            otro._sumar_grad(np.swapaxes(self.datos, -1, -2) @ g)

        return self._nuevo(self.datos @ otro.datos, (self, otro), repartir)

    def exp(self):
        y = np.exp(self.datos)
        return self._nuevo(y, (self,), lambda g: self._sumar_grad(g * y))

    def log(self):
        return self._nuevo(
            np.log(self.datos), (self,), lambda g: self._sumar_grad(g / self.datos)
        )

    def tanh(self):
        y = np.tanh(self.datos)
        return self._nuevo(y, (self,), lambda g: self._sumar_grad(g * (1 - y * y)))

    def relu(self):
        activa = self.datos > 0
        return self._nuevo(self.datos * activa, (self,), lambda g: self._sumar_grad(g * activa))

    def sigmoide(self):
        y = 1 / (1 + np.exp(-self.datos))
        return self._nuevo(y, (self,), lambda g: self._sumar_grad(g * y * (1 - y)))

    def softmax(self):
        """Softmax sobre el último eje."""
        z = self.datos - self.datos.max(axis=-1, keepdims=True)
        p = np.exp(z)
        p /= p.sum(axis=-1, keepdims=True)
        return self._nuevo(
            p, (self,), lambda g: self._sumar_grad(p * (g - (g * p).sum(-1, keepdims=True)))
        )

    def sum(self, eje=None, keepdims=False):
        def repartir(g):
            if eje is not None and not keepdims:
                g = np.expand_dims(g, eje)
            self._sumar_grad(np.broadcast_to(g, self.forma))

        return self._nuevo(self.datos.sum(axis=eje, keepdims=keepdims), (self,), repartir)

    def mean(self, eje=None, keepdims=False):
        n = self.datos.size if eje is None else self.forma[eje]
        return self.sum(eje, keepdims) * (1.0 / n)

    def reshape(self, *forma):
        return self._nuevo(
            self.datos.reshape(*forma),
            (self,),
            lambda g: self._sumar_grad(g.reshape(self.forma)),
        )

    def transponer(self, *ejes):
        inverso = np.argsort(ejes)
        return self._nuevo(
            self.datos.transpose(*ejes),
            (self,),
            lambda g: self._sumar_grad(g.transpose(*inverso)),
        )

    def __getitem__(self, indice):
        """Selección. Con un array de enteros es una tabla de embeddings."""

        def repartir(g):
            completo = np.zeros_like(self.datos)
            np.add.at(completo, indice, g)
            self._sumar_grad(completo)

        return self._nuevo(self.datos[indice], (self,), repartir)

    # --- azúcar sintáctico ----------------------------------------------------
    def __neg__(self):
        return self * -1.0

    def __sub__(self, otro):
        return self + (-a_tensor(otro))

    def __rsub__(self, otro):
        return a_tensor(otro) - self

    def __truediv__(self, otro):
        return self * a_tensor(otro) ** -1.0

    __radd__ = __add__
    __rmul__ = __mul__

    # --- retropropagación -----------------------------------------------------
    def backward(self):
        """Calcula d(self)/d(x) para todo x entrenable del que dependa `self`."""
        orden, vistos, pila = [], set(), [(self, False)]
        while pila:  # orden topológico sin recursión
            nodo, listo = pila.pop()
            if listo:
                orden.append(nodo)
            elif id(nodo) not in vistos:
                vistos.add(id(nodo))
                pila.append((nodo, True))
                pila.extend((p, False) for p in nodo._padres)

        self.grad = np.ones_like(self.datos)
        for nodo in reversed(orden):
            if nodo._repartir is not None:
                nodo._repartir(nodo.grad)
                nodo.grad = None  # solo conservamos el gradiente de las hojas


def a_tensor(x) -> Tensor:
    return x if isinstance(x, Tensor) else Tensor(x)


def concatenar(tensores: list[Tensor], eje: int = -1) -> Tensor:
    cortes = np.cumsum([t.forma[eje] for t in tensores])[:-1]

    def repartir(g):
        for t, trozo in zip(tensores, np.split(g, cortes, axis=eje)):
            t._sumar_grad(trozo)

    salida = Tensor(np.concatenate([t.datos for t in tensores], axis=eje), tuple(tensores))
    if salida.entrenable:
        salida._repartir = repartir
    return salida


def entropia_cruzada(logits: Tensor, objetivos: np.ndarray) -> Tensor:
    """Media de -log p(objetivo). Softmax y logaritmo juntos: más estable y más rápido."""
    n_clases = logits.forma[-1]
    z = logits.datos.reshape(-1, n_clases)
    y = np.asarray(objetivos).reshape(-1)
    filas = np.arange(len(y))
    z = z - z.max(axis=1, keepdims=True)
    log_p = z - np.log(np.exp(z).sum(axis=1, keepdims=True))

    def repartir(g):
        d = np.exp(log_p)
        d[filas, y] -= 1  # el gradiente es, sencillamente, (probabilidad - realidad)
        logits._sumar_grad((g * d / len(y)).reshape(logits.forma))

    return logits._nuevo(-log_p[filas, y].mean(), (logits,), repartir)
