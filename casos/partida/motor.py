"""Contesta preguntas buscando en las normas de una piscina. No redacta: enseña el trozo que mejor encaja."""

import math
import re

NORMAS = (
    "La piscina abre de lunes a sábado desde las ocho de la mañana. "
    "Los domingos cierra por limpieza. "
    "El gorro es obligatorio en todas las calles. "
    "Los menores de doce años deben bañarse acompañados por un adulto en todo momento. "
    "Para devolver un abono hay que presentar el recibo en la ventanilla antes de quince días. "
    "Pasado ese plazo se pierde el dinero. "
    "Las taquillas funcionan con una moneda de un euro que se recupera al abrir. "
    "La temperatura del agua se mantiene en veintisiete grados durante todo el año. "
    "El curso de natación para principiantes empieza el primer martes de cada mes. "
    "Si se olvida una toalla se guarda en recepción una semana."
)
PREGUNTAS = {  # pregunta: lo que hace falta leer para contestarla
    "¿Cuántos días tengo para devolver un abono?": ("devolver", "quince"),
    "¿A qué temperatura está el agua?": ("temperatura", "veintisiete"),
    "¿Qué moneda necesito para las taquillas?": ("taquillas", "euro"),
    "¿Cuándo empieza el curso de natación?": ("curso", "martes"),
    "¿Pueden bañarse solos los menores?": ("menores", "acompañados"),
}
TAM = 10  # palabras por trozo
VACIAS = set("a al con de del el en es hay la las los para por que qué se si un una y cuántos cuándo está tengo necesito pueden".split())


def palabras(texto):
    return [p for p in re.findall(r"\w+", texto.lower()) if p not in VACIAS]


def buscar(pregunta, trozos):
    """Puntúa cada trozo por las palabras que comparte con la pregunta; las raras valen más."""
    bolsas = [set(palabras(t)) for t in trozos]
    def puntos(bolsa):
        return sum(math.log(1 + len(trozos) / sum(p in b for b in bolsas)) for p in palabras(pregunta) if p in bolsa)
    notas = [puntos(b) for b in bolsas]
    orden = sorted(range(len(trozos)), key=lambda i: -notas[i])
    return [(trozos[i], notas[i]) for i in orden]


def contesta(pregunta, trozos):
    return buscar(pregunta, trozos)[0][0]


def esta(pregunta, trozo):
    """¿Trae el trozo todo lo que hace falta?"""
    return all(p in trozo.lower() for p in PREGUNTAS[pregunta])
