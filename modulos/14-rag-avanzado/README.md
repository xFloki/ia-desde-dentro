# 14 · RAG avanzado

¿Qué hacer cuando la respuesta está repartida en varios sitios, o cuando el buscador trae lo que no es? Añadir piezas, de una en una, y quedarse solo con las que mejoran la medida.

Conviene haber leído antes [RAG](../13-rag/README.md).

## La idea

«¿Quién dirige al equipo que mantiene Clavileño?» Un documento dice que Clavileño lo mantiene el equipo Rocinante. Otro, que el equipo Rocinante lo dirige Sansón Carrasco. Ninguno responde solo, y el segundo ni siquiera menciona Clavileño, así que es fácil que el buscador no lo traiga, o que no se sepa que es el que hace falta.

El RAG básico hace una búsqueda y confía. El avanzado busca en varios pasos, comprueba y corrige. Hay muchas técnicas, y la tentación es ponerlas todas. Este módulo mide unas cuantas para enseñar que alguna, a veces, empeora las cosas.

<!-- pregunta: apuesta -->
**Pegar el título del documento a cada trozo mejora la búsqueda por frases del 64 % al 71 %. ¿Y con párrafos enteros?**

- **A.** Mejora todavía más
- **B.** Se queda igual
- **C.** Empeora

<details><summary>Respuesta</summary>

**C.** Baja del 93 % al 86 %. Una frase suelta necesita contexto. Un párrafo ya lo lleva, y el título solo hace que todos los trozos del mismo documento se parezcan más entre sí. Son 14 preguntas, así que la diferencia es una sola respuesta: motivo de más para medir en tu caso.

</details>
<!-- /pregunta -->

<!-- laboratorio: buscador -->
**Laboratorio.** [Arma tu buscador y mira cuántas preguntas acierta](https://xfloki.github.io/ia-desde-dentro/modulos/14-rag-avanzado.html#laboratorio)
<!-- /laboratorio -->

## Antes de nada: ¿hace falta?

Si toda tu documentación cabe en el contexto del modelo, prueba primero a ponerla entera. Anthropic lo recomendaba en 2024 para menos de unos 200.000 tokens, unas 500 páginas. Es más simple y no se puede perder nada en la búsqueda. El RAG gana cuando hay mucho texto, cuando cambia a menudo o cuando no todo el mundo puede ver todo.

## Cómo funciona

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/14-rag-avanzado-oscuro.svg">
  <img alt="La pregunta se reescribe o se expande con HyDE, se busca con palabras y vectores, se reordena, se diversifica con MMR y se genera la respuesta. Si falta información, se vuelve a buscar." src="../../docs/diagramas/14-rag-avanzado-claro.svg" width="640">
</picture>

### Darle contexto a cada trozo

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/14-contexto-en-trozos-oscuro.svg">
  <img alt="El trozo dice que los ingresos crecieron un 3 por ciento, sin decir de quién. Al añadir que es del informe de Acme del segundo trimestre, la búsqueda ya puede encontrarlo." src="../../docs/diagramas/14-contexto-en-trozos-claro.svg" width="640">
</picture>

Antes de indexar, se añade a cada trozo de dónde viene. Lo mínimo es el título. Lo más elaborado, una frase escrita por un modelo que sitúe el trozo dentro del documento.

### Reordenar

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/14-reordenar-oscuro.svg">
  <img alt="De un millón de trozos, una búsqueda vectorial rápida deja cien. Un modelo de reordenación, más lento, lee cada uno junto a la pregunta y deja cinco para el prompt." src="../../docs/diagramas/14-reordenar-claro.svg" width="640">
</picture>

La primera búsqueda es rápida porque comprime cada trozo en un único vector. Una segunda etapa, más lenta y fina, mira solo a los finalistas. Una forma de hacerlo es la **interacción tardía** de ColBERT: cada palabra de la pregunta busca su mejor pareja en el trozo, y se suman esas notas:

$$S(q, d) = \sum_{i} \max_{j}\; q_i \cdot d_j$$

Los $q_i$ son los vectores de cada palabra de la pregunta y los $d_j$, los de cada palabra del trozo.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/14-maxsim-oscuro.svg">
  <img alt="Tabla de parecidos entre las palabras precio, billete, tren y las palabras coste, del, pasaje, ferroviario. El máximo de cada fila es 0,8, 0,9 y 0,7, y la puntuación del trozo es su suma: 2,4. Valores de ejemplo." src="../../docs/diagramas/14-maxsim-claro.svg" width="640">
</picture>

<!-- animacion: fusion-busquedas -->
<img alt="Dos listas de resultados, una por palabras y otra por significado, se funden en una sola según la posición que ocupa cada documento, y un modelo reordena los primeros." src="../../docs/animaciones/gif/fusion-busquedas.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/14-rag-avanzado.html#animacion)
<!-- /animacion -->

### No repetirse

Si tres trozos dicen lo mismo, dos sobran. **MMR** elige cada vez el que mejor equilibra ser relevante y ser distinto de los ya elegidos.

### Varios saltos

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/14-multisalto-oscuro.svg">
  <img alt="La respuesta no está en un solo texto. Hay que seguir tres relaciones de un grafo: Frankenstein fue escrita por Mary Shelley, que nació en Londres, que está en Inglaterra." src="../../docs/diagramas/14-multisalto-claro.svg" width="640">
</picture>

Un **grafo** une los trozos que mencionan la misma entidad. Se encuentra el primero, se ve que habla de «Rocinante» y se salta a los demás que lo nombran. Otra opción, muy usada, es dar el buscador como herramienta a un [agente](../15-agentes/README.md) y que haga él las búsquedas que necesite.

### Mejorar la pregunta

La pregunta también se puede arreglar: reescribirla con el contexto de la conversación («¿y en París?»), partirla en varias, o pedir al modelo una respuesta inventada y buscar textos que se le parezcan. Esto último se llama HyDE, y funciona porque una respuesta falsa se parece más a la verdadera que la pregunta.

## En el código

```bash
python modulos/14-rag-avanzado/avanzado.py
python modulos/14-rag-avanzado/reordenar.py
```

Reordenar solo ayuda si el trozo bueno ha llegado hasta ahí. En [`reordenar.py`](reordenar.py) la primera búsqueda es léxica, y se varía cuántos candidatos pasan:

| Candidatos | Contienen el dato | Acierto en 1 antes | Después de reordenar |
|---|---|---|---|
| 3 | 57 % | 50 % | 57 % |
| 10 | 64 % | 50 % | 64 % |
| 32 (todos) | 100 % | 50 % | 79 % |

Toda la nota de ColBERT es una línea. El código usa la media en vez de la suma, y para una misma pregunta el orden no cambia:

```python
afinidad = self.V[pregunta] @ self.V[pasaje].T
return float(afinidad.max(1).mean())
```

En [`avanzado.py`](avanzado.py), al buscar «¿cuántos días de vacaciones tengo?» entre frases con copias repetidas, el orden por relevancia trae tres veces la misma. Con MMR (`equilibrio=0.9`) trae los 26 días, el máximo de 30 por motivos fiscales y cómo se solicitan. Y el grafo responde a la pregunta de Clavileño: salta por «Rocinante» y llega a Sansón Carrasco.

En producción, el reordenador suele ser un modelo específico (un *cross-encoder*), y los grafos los construye un LLM que extrae entidades y relaciones.

## Dónde falla

**Cada pieza suma retraso y errores.** Reescribir, buscar, reordenar y comprobar son cuatro llamadas. Quien pregunta espera a las cuatro.

**Un grafo mal extraído inventa caminos.** Si «Rocinante» es a la vez un equipo, un caballo y una sala de reuniones, el salto lleva a cualquier parte.

**Los vectores tienen un techo.** Con una dimensión fija hay combinaciones de documentos que ningún vector de consulta puede devolver juntos. No se arregla solo con un modelo mejor: hacen falta más dimensiones u otro tipo de búsqueda.

**Optimizar para 14 preguntas.** Con tan pocas, una sola respuesta mueve la nota siete puntos. Antes de adoptar algo de este módulo, junta al menos cien preguntas reales.

## Ejercicios

1. En `reordenar.py`, cambia la primera búsqueda por la semántica. ¿Sigue mereciendo la pena reordenar?

   <details><summary>Pista</summary>

   Crea el recuperador con `Precalculados()` y usa `modo="semantico"`. Parte de un 93 % y baja al 79 % al reordenar. Un segundo paso solo ayuda si juzga mejor que el primero, y aquí no es el caso.

   </details>

2. El trozo de teletrabajo que menciona a «Personas» debería llevar al que dice quién dirige ese departamento, y no lleva a ninguno. ¿Por qué? Arréglalo.

   <details><summary>Pista</summary>

   `extraer` descarta la mayúscula que abre una frase, y el otro trozo empieza justo por «Personas». Haz dos pasadas: reúne primero los nombres de todos los trozos y después busca cada nombre en todos.

   </details>

3. Mide MMR con distintos valores de `equilibrio`. ¿Cuándo empieza a traer cosas que no vienen al caso?

   <details><summary>Pista</summary>

   Con 1 solo cuenta la relevancia y con 0 solo la diversidad. Aquí, con 0,7 ya se cuelan trozos que no responden. El valor útil depende de lo repetitivos que sean tus documentos.

   </details>

## Para saber más

- [Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) (Anthropic, 2024). Contexto en los trozos, búsqueda híbrida y reordenador, medidos uno a uno.
- [ColBERT](https://arxiv.org/abs/2004.12832) (Khattab y Zaharia, 2020). La interacción tardía.
- [From Local to Global: A Graph RAG Approach](https://arxiv.org/abs/2404.16130) (Edge y otros, 2024). Grafos para preguntas sobre todo el corpus.
- [On the Theoretical Limitations of Embedding-Based Retrieval](https://arxiv.org/abs/2508.21038) (Weller y otros, 2025). El techo de los vectores.
