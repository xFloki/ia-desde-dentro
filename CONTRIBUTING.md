# Cómo colaborar

Se agradece todo: avisar de una errata, decir «esta parte no la entiendo», mejorar un ejemplo o proponer un módulo.

## Preparar el entorno

```bash
pip install -e ".[dev,web]"
pytest                                   # unos segundos
ruff check .
python herramientas/construir_web.py     # regenera docs/ a partir de los README
```

`docs/modulos/`, `docs/index.html` y las demás páginas **se generan**. Cambia el README del módulo, no el HTML.

## Criterios

- **Primero un ejemplo, después la regla.** Quien lee tiene que poder imaginar algo antes de ver una fórmula.
- **Las cifras salen del programa.** Si cambias el código, ejecuta y actualiza la tabla.
- **Sin dependencias nuevas** en los módulos: NumPy y `minia`. Cada programa, por debajo de un minuto si es posible.
- **Decir dónde falla.** Un módulo sin límites está incompleto.
- **Fuentes originales**, con una frase que diga para qué sirve cada una.
- Código, comentarios y textos, en español. La versión inglesa se traduce aparte (abajo).

## Estructura de un README

`# NN · Título`, la pregunta que responde, `## La idea`, `## Cómo funciona`, `## En el código`, `## Dónde falla`, `## Ejercicios` y `## Para saber más`. El generador reconoce estas marcas:

| Marca | Qué hace en la web |
|---|---|
| `<!-- pregunta: … -->` … `<!-- /pregunta -->` | Pregunta con opciones A, B y C. La letra correcta abre la respuesta desplegable |
| `<!-- animacion: nombre -->` … | Pone la animación en lugar del GIF |
| `<!-- laboratorio: nombre -->` … | Pone el laboratorio de `docs/labs/` |

## Añadir algo

- **Un módulo.** Carpeta `modulos/NN-nombre/` con su README y su programa, y su número dentro de un bloque de `herramientas/web/temario.json`.
- **Un ejercicio que se corrige solo.** Una entrada en `modulos/NN-nombre/practica.py`: enunciado, pista, código inicial, solución y comprobaciones. La web pone el editor sola. `pytest tests/test_practica.py` mira que la solución pase y que el código inicial no. No cambies el `id` de uno publicado: con él se guarda el progreso. La traducción va en `practica.en.json`. En una guía, los archivos son `guias/nombre.practica.py` y `guias/nombre.practica.en.json`.
- **Un proyecto guiado.** Cada uno es una carpeta de `guiados/`: el texto, los pasos con sus comprobaciones, el motor del programa y la escena que se ve al lado. El principio de `herramientas/taller_guiado.py` explica cada archivo. Si cambias el código, ejecútalo antes de regenerar la web: `python herramientas/taller_guiado.py`.
- **Un caso.** Una carpeta de `casos/`: el aviso y la explicación en el README, la IA rota en `motor.py`, las pistas, los sospechosos y el arreglo en `caso.py`, y lo que se ve en `escena.py`. Su sitio en la lista lo pone `casos/orden.json`. Las pistas salen de ejecutar la IA rota, así que el fallo tiene que ocurrir de verdad. El principio de `herramientas/sala_de_casos.py` explica cada archivo, y hay que ejecutarlo antes de regenerar la web: `python herramientas/sala_de_casos.py`.
- **Un cambio en el modo historia.** Cada capítulo es una carpeta de `historia/`: el texto, el código inicial, la solución, las comprobaciones y la pista. Las notas del examen que salen en los textos las escribe `python herramientas/notas_historia.py`; no las pongas a mano. No ajustes nada mirando la inspección final: sus preguntas dejarían de ser nuevas.
- **Un proyecto.** Carpeta `proyectos/nombre/` con su README (título, una frase de entrada, la tabla «Lo básico» y el resto) y su nombre en la lista `proyectos` de `temario.json`. Pruebas en `tests/test_proyectos.py`, sin red. Para la portada, su sección en `herramientas/web/portada.html` y su grabación en los dos idiomas, que hace `herramientas/grabar_clips.mjs`.
- **Un laboratorio.** `docs/labs/nombre.js`, su entrada en `herramientas/web/laboratorios.json`, un dibujo en `herramientas/web/miniaturas/` y la marca en el README donde vaya.
- **Un modelo para la web.** Una función en `herramientas/exportar_modelos.py`, que lo guarda en 8 bits y vuelve a medirlo. Si cambias los pesos de un proyecto, expórtalos otra vez: una prueba compara Python con el navegador.

## La versión en inglés

El original es el español: escribe ahí y no te preocupes del resto. `construir_web.py` genera también `docs/en/`, y lo que no esté traducido sale en español.

- **README y guías.** La traducción va al lado: `README.en.md`, `guias/nombre.en.md`. Las marcas se dejan como están; `**Laboratorio.**` pasa a `**Lab.**`.
- **Textos de la web y de JavaScript.** Diccionarios «texto en español: texto en inglés» en `herramientas/web/en/`. El código no se toca.
- **Ejercicios e historia.** Cada ejercicio se traduce en su `practica.en.json`. En la historia, `README.en.md` y `pista.en.md` van al lado, y los comentarios del código, en `herramientas/web/en/historia.json`.
- **Diagramas.** Sus textos en inglés están en `herramientas/diagramas/en.json`, y salen al ejecutar `generar.py`.
- **Qué falta.** `python herramientas/construir_web.py --faltan`.

Para que se pueda traducir, escribe frases enteras (con sus huecos `${}`), no trozos sumados, y no compares en el código con un texto que se ve.

Los diagramas se explican en [`herramientas/diagramas`](herramientas/diagramas/README.md) y las animaciones en [`docs/animaciones`](docs/animaciones/README.md).
