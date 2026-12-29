# 12 · Búsqueda vectorial

¿Cómo se encuentra lo parecido entre millones sin mirarlo todo? Organizando los vectores antes de que llegue la pregunta.

Conviene haber leído antes [Embeddings](../05-embeddings/README.md).

## La idea

Tienes un millón de párrafos convertidos en vectores y una pregunta. La forma segura de encontrar los diez más parecidos es compararla con el millón. Funciona, y para unos miles es lo mejor que puedes hacer. Con cien millones y mil preguntas por segundo, no.

Piensa en cómo buscas una calle en una ciudad que no conoces. No recorres todas: vas al barrio y miras allí. A cambio aceptas un riesgo pequeño, que la calle esté justo al otro lado de la linde.

<!-- pregunta: apuesta -->
**Hay 6.000 vectores. ¿Cuántas comparaciones hacen falta para encontrar casi siempre los diez más cercanos?**

- **A.** Unas 3.000, la mitad
- **B.** Unas 1.000
- **C.** Unas 200

<details><summary>Respuesta</summary>

**C.** Con un grafo HNSW bastan 157 para acertar el 98 %, y 219 para acertarlos todos en esta prueba. Y la ventaja crece con el tamaño: con el doble de vectores, la búsqueda exacta cuesta el doble, y al grafo le bastan 236 comparaciones para seguir en el 98 %.

</details>
<!-- /pregunta -->

## Cómo funciona

La búsqueda pasa a ser **aproximada**. Su calidad se mide con el **recall**: de los diez vecinos verdaderos, cuántos ha encontrado.

### IVF: mirar solo en los barrios cercanos

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/12-ivf-oscuro.svg">
  <img alt="Seis grupos de puntos, cada uno con su centroide. La consulta compara primero con los centroides y busca solo en las dos celdas más cercanas; las otras cuatro no se miran." src="../../docs/diagramas/12-ivf-claro.svg" width="640">
</picture>

Se agrupan los vectores en celdas con k-medias. Al buscar se compara la pregunta con los centros, se eligen las celdas más próximas y solo se mira dentro. El número de celdas que se visitan, las **sondas**, regula el equilibrio entre rapidez y acierto.

<!-- laboratorio: vectores -->
**Laboratorio.** [Busca en unas celdas y no en todas](https://xfloki.github.io/ia-desde-dentro/modulos/12-busqueda-vectorial.html#laboratorio)
<!-- /laboratorio -->

### HNSW: autopistas y calles

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/12-hnsw-oscuro.svg">
  <img alt="Tres capas de un grafo. La búsqueda entra por la capa superior, que tiene pocos nodos, avanza hacia el más cercano a la consulta, baja de capa y repite hasta encontrar el vecino en la capa cero, que tiene todos." src="../../docs/diagramas/12-hnsw-claro.svg" width="640">
</picture>

Cada vector es un nodo unido a sus vecinos. Se entra por una capa superior con pocos nodos y saltos largos, se avanza siempre hacia el más parecido y se va bajando de capa hasta la inferior, que los tiene todos. El ajuste `ef` dice cuántos candidatos se mantienen vivos en la búsqueda.

<!-- animacion: hnsw -->
<img alt="Noventa puntos en tres niveles. La búsqueda entra por el nivel con pocos puntos, salta hacia la consulta, baja de nivel y termina junto al punto más cercano." src="../../docs/animaciones/gif/hnsw.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/12-busqueda-vectorial.html#animacion)
<!-- /animacion -->

### Ocupar menos

Un vector de 1.024 números de 32 bits son 4 KB. Un millón, 4 GB en memoria. Hay dos formas de adelgazar:

- **int8**: cada número en un byte. Cuatro veces menos y casi sin pérdida.
- **Binario**: solo el signo, un bit. Treinta y dos veces menos. Se usa para una criba rápida y luego se reordenan los finalistas con los vectores originales.

## En el código

```bash
python modulos/12-busqueda-vectorial/indices.py
```

La búsqueda IVF, una vez hechas las celdas, son cuatro líneas ([`indices.py`](indices.py)):

```python
cerca = np.argsort(-(self.C @ q))[:sondas]
ids = np.concatenate([self.listas[c] for c in cerca])
mejores = ids[np.argsort(-(self.X[ids] @ q))[:k]]
return mejores, len(ids) + len(self.C)
```

6.000 vectores de 48 dimensiones, buscando los diez más cercanos:

| Índice | Recall | Comparaciones |
|---|---|---|
| Exacta | 100 % | 6.000 |
| IVF, 1 sonda | 90 % | 170 |
| IVF, 4 sondas | 100 % | 399 |
| HNSW, ef = 10 | 98 % | 157 |
| HNSW, ef = 40 | 100 % | 219 |

| Compresión | Recall | Tamaño |
|---|---|---|
| float32 | 100 % | 1.125 KB |
| int8 | 97 % | 281 KB |
| Binario, reordena 10 | 28 % | 35 KB |
| Binario, reordena 100 | 96 % | 35 KB |

El 28 % es la lección de la tabla: la versión binaria sola no sirve. Con cien finalistas reordenados, sí. Los originales siguen haciendo falta, pero pueden vivir en disco.

Para un proyecto real: hasta unos cien mil vectores, NumPy y búsqueda exacta. Si ya tienes PostgreSQL, `pgvector`. Más allá, FAISS como biblioteca o una base dedicada como Qdrant, Weaviate o Milvus.

## Dónde falla

**Rápido y equivocado se parece a rápido.** Un índice aproximado no avisa cuando se deja algo. Mide el recall comparándolo con la búsqueda exacta sobre una muestra de tus preguntas.

**Los filtros rompen los índices.** «Lo más parecido, pero solo de 2024 y en español» puede dejar al grafo sin caminos. Cada base lo resuelve a su manera, y conviene probarlo.

**Borrar no es gratis.** En HNSW, quitar un nodo deja agujeros, así que muchas bases solo lo marcan como borrado y hay que reconstruir de vez en cuando.

**Siempre devuelve algo.** Los diez más cercanos existen aunque ninguno venga al caso. Hace falta un umbral o un paso posterior que diga «aquí no está».

## Ejercicios

1. Dibuja el recall frente al número de comparaciones para IVF con 20, 80 y 320 celdas. ¿Cuál es la mejor curva?

   <details><summary>Pista</summary>

   Con muchas celdas cada una es pequeña, pero hay más centros que comparar. Una regla habitual es usar un número de celdas cercano a la raíz del número de vectores.

   </details>

2. Genera los vectores sin grupos (`0.6` por un número muy grande). ¿Qué les pasa a los índices?

   <details><summary>Pista</summary>

   Al azar puro, en muchas dimensiones, todos los puntos quedan casi a la misma distancia. Los embeddings reales sí tienen estructura, y los índices viven de ella.

   </details>

3. Combina IVF e int8: guarda las celdas comprimidas y reordena los 50 mejores con los originales.

   <details><summary>Pista</summary>

   Es la forma de `buscar_binario`, cambiando la distancia de Hamming por el producto con los vectores int8.

   </details>

## Para saber más

- [Efficient and robust approximate nearest neighbor search using HNSW graphs](https://arxiv.org/abs/1603.09320) (Malkov y Yashunin, 2016). Uno de los índices más usados hoy.
- [The Faiss library](https://arxiv.org/abs/2401.08281) (Douze y otros, 2024). Un buen repaso de todas las opciones y sus compromisos.
- [MTEB](https://arxiv.org/abs/2210.07316) (Muennighoff y otros, 2022). Cómo se comparan los modelos de embeddings.
