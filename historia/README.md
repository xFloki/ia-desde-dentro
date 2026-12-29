# Modo historia

Primer día en Ínsula Barataria, una empresa de reparto. Tu encargo es construir su asistente desde cero. En cada capítulo le programas una pieza, hablas con él y repite el mismo examen.

<!-- capitulos -->

| | Capítulo | Pieza | Módulos | Examen |
|---|---|---|---|---|
| 1 | [Que hable](01-habla/README.md) | Voz | [Tokenización](../modulos/04-tokenizacion/README.md), [Generación de texto](../modulos/08-generacion/README.md) | 1 de 20 |
| 2 | [Que se deje examinar](02-mide/README.md) | Examen | [Evaluación](../modulos/20-evaluacion/README.md) | 1 de 20 |
| 3 | [Que entienda de qué le hablan](03-compara/README.md) | Significado | [Embeddings](../modulos/05-embeddings/README.md) | 0 de 20 |
| 4 | [Que vaya al grano](04-busca/README.md) | Buscador | [Búsqueda vectorial](../modulos/12-busqueda-vectorial/README.md), [RAG](../modulos/13-rag/README.md) | 3 de 20 |
| 5 | [Que se fije en los detalles](05-afina/README.md) | Puntería | [RAG avanzado](../modulos/14-rag-avanzado/README.md) | 7 de 20 |
| 6 | [Que sepa callarse](06-cita/README.md) | Citas | [Prompting y salidas estructuradas](../modulos/11-prompting/README.md) | 10 de 20 |
| 7 | [Que note el tono](07-distingue/README.md) | Oído | [Aprender de datos](../modulos/01-aprender-de-datos/README.md) | 12 de 20 |
| 8 | [Que se acuerde](08-recuerda/README.md) | Memoria | [Atención](../modulos/06-atencion/README.md) | 14 de 20 |
| 9 | [Que haga cosas](09-actua/README.md) | Manos | [Agentes](../modulos/15-agentes/README.md) | 15 de 20 |
| 10 | [Que se enchufe a todo](10-enchufa/README.md) | Enchufe | [MCP y sistemas multiagente](../modulos/16-mcp-y-multiagente/README.md) | 16 de 20 |
| 11 | [Que desconfíe](11-desconfia/README.md) | Cerradura | [Seguridad](../modulos/22-seguridad/README.md) | 17 de 20 |

<!-- /capitulos -->

## La inspección

El examen lo has visto once veces. Quizá tu asistente sea bueno, o quizá lo hayas ido ajustando a esas veinte preguntas sin querer. Para saberlo hay otro examen, con trece preguntas que no han salido hasta ahora.

<!-- inspeccion -->
<!-- /inspeccion -->

La versión con todas las soluciones saca <!-- nota: inspeccion -->7<!-- /nota --> de trece. Falla más que en su examen de siempre, y es lo normal: la nota que cuenta es la de las preguntas nuevas.

## Llévatelo

En la web puedes descargar tu asistente en un solo archivo, con las piezas que hayas escrito. Solo necesita Python y NumPy. En este repositorio está la versión con las soluciones:

```bash
python historia/asistente.py                 # habla con él
python historia/asistente.py --capitulo 4    # como estaba al acabar el capítulo 4
python historia/asistente.py --examen        # la nota de cada capítulo
```

## Lo que no es

No lleva dentro un modelo de lenguaje grande. Quien decide son reglas escritas a mano, y contesta copiando el párrafo que encuentra. Todo lo que lo rodea, que es buscar, citar, recordar, usar herramientas y desconfiar, funciona igual con un modelo de verdad.

Para dar ese paso con tus propios documentos, sigue con el [proyecto final](../guias/proyecto-final.md).
