# 13 · RAG

¿Cómo responde un modelo con documentos que nunca ha visto? Los busca justo antes de contestar y los lee con la pregunta delante.

Conviene haber leído antes [Embeddings](../05-embeddings/README.md) y [Prompting](../11-prompting/README.md).

## La idea

Trabajas en Ínsula Barataria, una empresa de reparto inventada, y preguntas: «¿la empresa me paga la factura de la luz?». Un modelo de lenguaje no puede saberlo. Si contesta, se lo inventa.

La respuesta está en el manual de teletrabajo: 45 euros al mes para electricidad e internet. Basta con encontrar ese párrafo, ponérselo delante y pedirle que responda solo con él y que cite de dónde lo saca. Eso es **RAG**, generación aumentada con recuperación. Un examen con el libro abierto, en el que el programa abre el libro por la página buena.

<!-- pregunta: apuesta -->
**La pregunta habla de «la factura de la luz» y el documento de «electricidad». ¿Qué buscador lo encuentra?**

- **A.** El de palabras exactas
- **B.** El de embeddings
- **C.** Ninguno de los dos

<details><summary>Respuesta</summary>

**B.** No comparten la palabra clave, pero sí el significado. El caso contrario también existe: con códigos y referencias, el buscador de palabras no falla, mientras que para el de embeddings «E-417» y «E-471» son casi lo mismo (se parecen un 0,94 sobre 1).

</details>
<!-- /pregunta -->

## Cómo funciona

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/13-rag-oscuro.svg">
  <img alt="Preparación: los documentos se trocean, se convierten en vectores y se guardan en un índice. Consulta: la pregunta se busca en el índice, los mejores trozos se añaden al prompt y el LLM responde citando las fuentes." src="../../docs/diagramas/13-rag-claro.svg" width="640">
</picture>

<!-- animacion: rag -->
<img alt="Unos documentos se trocean y se convierten en vectores. La pregunta se compara con cada trozo, los más parecidos se copian en el prompt y el modelo responde citándolos." src="../../docs/animaciones/gif/rag.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/13-rag.html#animacion)
<!-- /animacion -->

**1. Trocear.** Los documentos se parten en trozos. Es la decisión que más se subestima: demasiado pequeños pierden el contexto, demasiado grandes mezclan temas y llenan el prompt de paja.

**2. Buscar.** Hay dos familias:

- **Léxica**, con BM25. Cuenta palabras compartidas, dando más valor a las raras. Muy buena con nombres propios, códigos y siglas.
- **Semántica**, con embeddings. Encuentra lo que se dice de otra manera.

**3. Fusionar.** Para usar las dos hay que mezclar listas cuyas notas no son comparables. **RRF** ignora las notas y mira solo el puesto:

$$\text{RRF}(d) = \sum_{l} \frac{1}{k + \text{puesto}_l(d)}$$

La suma recorre las listas $l$, y $k$ (normalmente 60) evita que el primer puesto lo decida todo.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/13-fusion-rrf-oscuro.svg">
  <img alt="BM25 ordena A, B, C, D y la búsqueda vectorial C, A, E, B. Cada documento suma uno entre sesenta más su puesto en cada lista. El orden final es A, C, B, E, D." src="../../docs/diagramas/13-fusion-rrf-claro.svg" width="640">
</picture>

**4. Responder con citas.** Los mejores trozos van al prompt con tres instrucciones: usa solo esto, cita cada afirmación y, si no está, dilo.

<!-- laboratorio: rag -->
**Laboratorio.** [Pregunta a los documentos de Ínsula Barataria](https://xfloki.github.io/ia-desde-dentro/modulos/13-rag.html#laboratorio)
<!-- /laboratorio -->

## En el código

```bash
python modulos/13-rag/rag.py
python modulos/13-rag/rag.py --claude "¿La empresa me paga la factura de la luz?"
```

Sin argumentos mide el buscador y enseña el prompt que recibiría el modelo. Con una pregunta y sin `--claude`, contesta copiando el mejor fragmento.

La fusión, el paso que parece más misterioso, es esto ([`rag.py`](rag.py)):

```python
for p in puntuaciones:
    orden = np.argsort(-p, kind="stable")
    orden = orden[p[orden] > 0]
    total[orden] += 1 / (k + np.arange(1, len(orden) + 1))
```

La búsqueda se evalúa con 14 preguntas de respuesta conocida. *Acierto en 1* dice cuántas veces el primer resultado contenía el dato, y *acierto en 3*, si estaba entre los tres primeros:

| Troceado | Búsqueda | Acierto en 1 | Acierto en 3 | Letras en el prompt |
|---|---|---|---|---|
| Frase | léxica | 36 % | 57 % | 214 |
| Frase | semántica | 64 % | 93 % | 214 |
| Frase | híbrida | 43 % | 93 % | 214 |
| Párrafo | léxica | 50 % | 57 % | 378 |
| **Párrafo** | **semántica** | **93 %** | **100 %** | **378** |
| Párrafo | híbrida | 71 % | 100 % | 378 |
| Documento | semántica | 86 % | 100 % | 1.528 |

Aquí la híbrida **no** gana, y por eso está en la tabla. Las preguntas están escritas con palabras distintas a las del documento, así que la lista léxica aporta sobre todo ruido. Con otros textos ocurre al revés. La única forma de saberlo es medir con tus preguntas.

Los embeddings son de E5 pequeño multilingüe y vienen ya calculados, para que no tengas que descargar nada. Con [`calcular_embeddings.py`](../../herramientas/calcular_embeddings.py) puedes hacerlo con tus documentos.

## Dónde falla

**Si no lo encuentra, no hay modelo que lo arregle.** Muchos fallos de un RAG son de búsqueda. Evalúa esa parte por separado, como en la tabla, antes de tocar el prompt.

**Los trozos vecinos se separan.** «Este límite no se aplica a directivos» no significa nada si el límite quedó en el trozo anterior. El [módulo 14](../14-rag-avanzado/README.md) ataca este problema.

**Documentos contradictorios.** Si conviven la política de 2023 y la de 2025, el modelo citará cualquiera. Hacen falta fechas, y borrar lo caducado.

**Citar no es demostrar.** El modelo puede poner [1] junto a algo que el fragmento 1 no dice. Comprueba al menos que la cita existe, que es lo que hace `responder`.

**Lo que se lee puede dar órdenes.** Un documento con instrucciones escondidas es una vía de ataque. Está en [Seguridad](../22-seguridad/README.md).

## Ejercicios

1. Añade solapamiento: que cada trozo incluya la última frase del anterior. ¿Mejora el troceado por frases?

   <details><summary>Pista</summary>

   Los trozos nuevos no tienen vector precalculado, así que la prueba rápida es con la búsqueda léxica. Para la semántica tendrás que ejecutar `calcular_embeddings.py`.

   </details>

2. Escribe cinco preguntas cuya respuesta no esté en los documentos. ¿Qué nota saca el primer resultado? ¿Podrías poner un umbral?

   <details><summary>Pista</summary>

   Usa `modo="lexico"`, porque una pregunta nueva no tiene vector guardado (para eso está `calcular_embeddings.py`). La nota de BM25 no tiene escala fija: «¿Cuál es el límite de hotel en Tokio?» saca un 6,3 y no tiene respuesta, y «¿Cuántos días de vacaciones tengo?» saca un 4,0 y sí la tiene. El proyecto [Chat con tus documentos](../../proyectos/chat-con-documentos/README.md) mide justo esto.

   </details>

3. Cambia el modelo extractivo simulado por uno real y mide cuántas de las 14 respuestas contienen el dato correcto.

   <details><summary>Pista</summary>

   En `preguntas.json` cada pregunta trae su `clave`. Buscarla en la respuesta es una evaluación tosca, pero útil.

   </details>

## Para saber más

- [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401) (Lewis y otros, 2020). El artículo que le puso nombre.
- [Reciprocal Rank Fusion](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf) (Cormack, Clarke y Büttcher, 2009). Dos páginas para una idea que sigue usándose.
- [Lost in the Middle](https://arxiv.org/abs/2307.03172) (Liu y otros, 2023). Por qué meter más trozos en el prompt no siempre ayuda.
