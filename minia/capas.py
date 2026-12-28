"""Capas y optimizadores construidos sobre `Tensor`."""

from __future__ import annotations

import numpy as np

from .tensor import Tensor


class Modulo:
    """Reúne los parámetros entrenables de sus atributos, también los anidados."""

    def parametros(self) -> list[Tensor]:
        encontrados: list[Tensor] = []

        def visitar(x):
            if isinstance(x, Tensor):
                if x.entrenable and all(x is not p for p in encontrados):
                    encontrados.append(x)
            elif isinstance(x, Modulo):
                for v in vars(x).values():
                    visitar(v)
            elif isinstance(x, (list, tuple)):
                for v in x:
                    visitar(v)

        visitar(self)
        return encontrados

    def n_parametros(self) -> int:
        return sum(p.datos.size for p in self.parametros())


class Lineal(Modulo):
    """y = xW + b"""

    def __init__(self, entrada: int, salida: int, rng: np.random.Generator, sesgo=True):
        self.W = Tensor(rng.normal(0, 1 / np.sqrt(entrada), (entrada, salida)), entrenable=True)
        self.b = Tensor(np.zeros(salida), entrenable=True) if sesgo else None

    def __call__(self, x: Tensor) -> Tensor:
        y = x @ self.W
        return y + self.b if self.b is not None else y


class MLP(Modulo):
    """Perceptrón multicapa: MLP([2, 16, 16, 1])."""

    def __init__(self, tamanos: list[int], rng: np.random.Generator, activacion="tanh"):
        self.capas = [Lineal(a, b, rng) for a, b in zip(tamanos, tamanos[1:])]
        self.activacion = activacion

    def __call__(self, x: Tensor) -> Tensor:
        for capa in self.capas[:-1]:
            x = getattr(capa(x), self.activacion)()
        return self.capas[-1](x)


class Adam:
    """Descenso de gradiente con inercia (m) y un paso adaptado a cada parámetro (v)."""

    def __init__(self, parametros, lr=1e-3, b1=0.9, b2=0.999, decaimiento=0.0):
        self.parametros = list(parametros)
        self.lr, self.b1, self.b2, self.decaimiento = lr, b1, b2, decaimiento
        self.m = [np.zeros_like(p.datos) for p in self.parametros]
        self.v = [np.zeros_like(p.datos) for p in self.parametros]
        self.t = 0

    def paso(self):
        self.t += 1
        for p, m, v in zip(self.parametros, self.m, self.v):
            if p.grad is None:
                continue
            m += (1 - self.b1) * (p.grad - m)
            v += (1 - self.b2) * (p.grad**2 - v)
            m_c = m / (1 - self.b1**self.t)
            v_c = v / (1 - self.b2**self.t)
            p.datos -= self.lr * (m_c / (np.sqrt(v_c) + 1e-8) + self.decaimiento * p.datos)
            p.grad = None
