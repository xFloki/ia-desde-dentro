"""Lo que comparten las escenas de los proyectos guiados: hablar con la página y empaquetar imágenes.

Cada proyecto define `escena(paso, mandos, accion, estado)` y devuelve un diccionario:
    vistas   lo que se dibuja: tableros, fotos, barras, curvas... (los pinta docs/js/guiado-vistas.js)
    frase    qué está pasando, en palabras
    estado   lo que hay que recordar hasta la próxima vez; la página lo guarda y lo devuelve tal cual
"""

import base64
import json


def empaquetar(pixeles) -> str:
    """Una matriz de números entre 0 y 255, en texto."""
    return base64.b64encode(np.asarray(pixeles).round().clip(0, 255).astype(np.uint8).tobytes()).decode()


def desempaquetar(texto: str):
    return np.frombuffer(base64.b64decode(texto), np.uint8)


def escena_json(paso: int, mandos: str, accion: str, estado: str) -> str:
    return json.dumps(escena(paso, json.loads(mandos), json.loads(accion), json.loads(estado)), ensure_ascii=False)
