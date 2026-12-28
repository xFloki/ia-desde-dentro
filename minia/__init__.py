"""minia: el motor didáctico que usan todos los módulos."""

from .capas import MLP, Adam, Lineal, Modulo
from .tensor import Tensor, a_tensor, concatenar, entropia_cruzada

__all__ = [
    "MLP",
    "Adam",
    "Lineal",
    "Modulo",
    "Tensor",
    "a_tensor",
    "concatenar",
    "entropia_cruzada",
]
