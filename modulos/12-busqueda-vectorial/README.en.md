# 12 · Vector search

How do you find similar things among millions without looking at everything? By organising the vectors before the question arrives.

It helps to have read [Embeddings](../05-embeddings/README.en.md) first.

## The idea

You have a million paragraphs turned into vectors, and a question. The safe way to find the ten most similar is to compare it with all one million. It works, and for a few thousand it is the best thing you can do. With a hundred million and a thousand questions per second, it is not.

Think of how you look for a street in a city you do not know. You do not walk down all of them: you go to the right neighbourhood and look there. In exchange you accept a small risk, that the street is just across the boundary.

<!-- pregunta: apuesta -->
**There are 6,000 vectors. How many comparisons does it take to find the ten nearest almost every time?**

- **A.** About 3,000, half of them
- **B.** About 1,000
- **C.** About 200

<details><summary>Answer</summary>

**C.** With an HNSW graph, 157 are enough to get 98% right, and 219 to get them all right in this test. And the advantage grows with size: with twice as many vectors, exact search costs twice as much, while the graph needs only 236 comparisons to stay at 98%.

</details>
<!-- /pregunta -->

## How it works

The search becomes **approximate**. Its quality is measured by **recall**: out of the ten true neighbours, how many it found.

### IVF: looking only in nearby neighbourhoods

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/12-ivf-oscuro.svg">
  <img alt="Six groups of points, each with its centroid. The query is compared with the centroids first and searches only the two nearest cells; the other four are not looked at." src="../../docs/en/diagramas/12-ivf-claro.svg" width="640">
</picture>

The vectors are grouped into cells with k-means. To search, the question is compared with the centres, the nearest cells are chosen, and only those are searched. The number of cells visited, the **probes**, sets the balance between speed and accuracy.

<!-- laboratorio: vectores -->
**Lab.** [Search some of the cells, not all of them](https://xfloki.github.io/ia-desde-dentro/en/modulos/12-busqueda-vectorial.html#laboratorio)
<!-- /laboratorio -->

### HNSW: motorways and streets

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/12-hnsw-oscuro.svg">
  <img alt="Three layers of a graph. The search enters through the top layer, which has few nodes, moves towards the one nearest the query, goes down a layer and repeats until it finds the neighbour in layer zero, which has them all." src="../../docs/en/diagramas/12-hnsw-claro.svg" width="640">
</picture>

Each vector is a node connected to its neighbours. You enter through a top layer with few nodes and long jumps, always move towards the most similar one, and work your way down to the bottom layer, which has them all. The `ef` setting says how many candidates are kept alive during the search.

<!-- animacion: hnsw -->
<img alt="Ninety points on three levels. The search enters on the level with few points, jumps towards the query, goes down a level and ends next to the nearest point." src="../../docs/animaciones/gif/hnsw.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/12-busqueda-vectorial.html#animacion)
<!-- /animacion -->

### Taking up less space

A vector of 1,024 32-bit numbers is 4 KB. A million of them, 4 GB in memory. There are two ways to slim down:

- **int8**: each number in one byte. Four times smaller and almost no loss.
- **Binary**: only the sign, one bit. Thirty-two times smaller. It is used for a quick first sieve, and then the finalists are reordered with the original vectors.

## In the code

```bash
python modulos/12-busqueda-vectorial/indices.py
```

IVF search, once the cells are made, is four lines ([`indices.py`](indices.py)):

```python
cerca = np.argsort(-(self.C @ q))[:sondas]
ids = np.concatenate([self.listas[c] for c in cerca])
mejores = ids[np.argsort(-(self.X[ids] @ q))[:k]]
return mejores, len(ids) + len(self.C)
```

6,000 vectors of 48 dimensions, looking for the ten nearest:

| Index | Recall | Comparisons |
|---|---|---|
| Exact | 100% | 6,000 |
| IVF, 1 probe | 90% | 170 |
| IVF, 4 probes | 100% | 399 |
| HNSW, ef = 10 | 98% | 157 |
| HNSW, ef = 40 | 100% | 219 |

| Compression | Recall | Size |
|---|---|---|
| float32 | 100% | 1,125 KB |
| int8 | 97% | 281 KB |
| Binary, reorder 10 | 28% | 35 KB |
| Binary, reorder 100 | 96% | 35 KB |

The 28% is the lesson of the table: the binary version on its own is no use. With a hundred reordered finalists, it is. You still need the originals, but they can live on disk.

For a real project: up to about a hundred thousand vectors, NumPy and exact search. If you already have PostgreSQL, `pgvector`. Beyond that, FAISS as a library or a dedicated database such as Qdrant, Weaviate or Milvus.

## Where it fails

**Fast and wrong looks like fast.** An approximate index does not tell you when it misses something. Measure recall by comparing it with exact search on a sample of your own questions.

**Filters break indexes.** "The most similar, but only from 2024 and in English" can leave the graph with no paths. Each database solves this its own way, and it is worth testing.

**Deleting is not free.** In HNSW, removing a node leaves holes, so many databases only mark it as deleted, and you have to rebuild from time to time.

**It always returns something.** The ten nearest exist even if none is relevant. You need a threshold, or a later step that says "it is not here".

## Exercises

1. Plot recall against the number of comparisons for IVF with 20, 80 and 320 cells. Which curve is best?

   <details><summary>Hint</summary>

   With many cells each one is small, but there are more centres to compare. A common rule is to use a number of cells close to the square root of the number of vectors.

   </details>

2. Generate the vectors without groups (change `0.6` to a very large number). What happens to the indexes?

   <details><summary>Hint</summary>

   In many dimensions, with pure chance, all points end up at almost the same distance. Real embeddings do have structure, and indexes live off it.

   </details>

3. Combine IVF and int8: store the cells compressed and reorder the best 50 with the originals.

   <details><summary>Hint</summary>

   It has the same shape as `buscar_binario`, swapping the Hamming distance for the product with the int8 vectors.

   </details>

## Further reading

- [Efficient and robust approximate nearest neighbor search using HNSW graphs](https://arxiv.org/abs/1603.09320) (Malkov and Yashunin, 2016). One of the most widely used indexes today.
- [The Faiss library](https://arxiv.org/abs/2401.08281) (Douze et al., 2024). A good review of all the options and their trade-offs.
- [MTEB](https://arxiv.org/abs/2210.07316) (Muennighoff et al., 2022). How embedding models are compared.
