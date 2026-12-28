# Cómo colaborar

Se agradece todo: avisar de una errata, decir «esta parte no la entiendo», mejorar un ejemplo o proponer un módulo.

## Preparar el entorno

```bash
pip install -e ".[dev,web]"
pytest                                   # un par de minutos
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
- Código, comentarios y textos, en español.

## Estructura de un README

`# NN · Título`, la pregunta que responde, `## La idea`, `## Cómo funciona`, `## En el código`, `## Dónde falla`, `## Ejercicios` y `## Para saber más`. El generador reconoce estas marcas:

| Marca | Qué hace en la web |
|---|---|
| `<!-- pregunta: … -->` … `<!-- /pregunta -->` | Pregunta con opciones A, B y C. La letra correcta abre la respuesta desplegable |
| `<!-- animacion: nombre -->` … | Pone la animación en lugar del GIF |
| `<!-- laboratorio: nombre -->` … | Pone el laboratorio de `docs/labs/` |

Los diagramas se explican en [`herramientas/diagramas`](herramientas/diagramas/README.md) y las animaciones en [`docs/animaciones`](docs/animaciones/README.md).
