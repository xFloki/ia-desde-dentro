# 14 · Advanced RAG

What do you do when the answer is spread over several places, or when the search engine brings back the wrong thing? You add pieces, one at a time, and keep only the ones that improve the measurement.

It helps to have read [RAG](../13-rag/README.en.md) first.

## The idea

"Who leads the team that maintains Clavileño?" One document says that Clavileño is maintained by the Rocinante team. Another, that the Rocinante team is led by Sansón Carrasco. Neither answers on its own, and the second does not even mention Clavileño, so the search engine may easily miss it, or nobody may realise that it is the one needed.

Basic RAG does one search and trusts it. Advanced RAG searches in several steps, checks and corrects. There are many techniques, and the temptation is to use them all. This module measures a few of them to show that some, sometimes, make things worse.

<!-- pregunta: apuesta -->
**Sticking the document's title onto each chunk improves search by sentence from 64% to 71%. What about whole paragraphs?**

- **A.** It improves even more
- **B.** It stays the same
- **C.** It gets worse

<details><summary>Answer</summary>

**C.** It drops from 93% to 86%. A loose sentence needs context. A paragraph already carries it, and the title only makes all the chunks of the same document look more alike. There are 14 questions, so the difference is a single answer: all the more reason to measure it in your own case.

</details>
<!-- /pregunta -->

<!-- laboratorio: buscador -->
**Lab.** [Build your own search engine and see how many questions it gets right](https://xfloki.github.io/ia-desde-dentro/en/modulos/14-rag-avanzado.html#laboratorio)
<!-- /laboratorio -->

## First of all: do you need it?

If all your documentation fits in the model's context, try putting it in whole first. In 2024 Anthropic recommended this for anything under about 200,000 tokens, some 500 pages. It is simpler, and nothing can get lost in the search. RAG wins when there is a lot of text, when it changes often, or when not everyone is allowed to see everything.

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/14-rag-avanzado-oscuro.svg">
  <img alt="The question is rewritten or expanded with HyDE, searched with words and vectors, reordered, diversified with MMR, and the answer is generated. If information is missing, it searches again." src="../../docs/en/diagramas/14-rag-avanzado-claro.svg" width="640">
</picture>

### Giving each chunk some context

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/14-contexto-en-trozos-oscuro.svg">
  <img alt="The chunk says that revenue grew by 3 per cent, without saying whose. Once it is added that it comes from Acme's second-quarter report, the search can find it." src="../../docs/en/diagramas/14-contexto-en-trozos-claro.svg" width="640">
</picture>

Before indexing, you add to each chunk where it comes from. The least you can do is the title. The most elaborate version is a sentence written by a model that places the chunk within the document.

### Reranking

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/14-reordenar-oscuro.svg">
  <img alt="From a million chunks, a fast vector search leaves a hundred. A reranking model, which is slower, reads each one alongside the question and leaves five for the prompt." src="../../docs/en/diagramas/14-reordenar-claro.svg" width="640">
</picture>

The first search is fast because it squeezes each chunk into a single vector. A second stage, slower and finer, looks only at the finalists. One way to do it is ColBERT's **late interaction**: each word in the question looks for its best match in the chunk, and those scores are added up:

$$S(q, d) = \sum_{i} \max_{j}\; q_i \cdot d_j$$

The $q_i$ are the vectors of each word in the question and the $d_j$ those of each word in the chunk.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/14-maxsim-oscuro.svg">
  <img alt="Table of similarities between the words price, ticket, train and the words cost, of, passage, railway. The maximum of each row is 0.8, 0.9 and 0.7, and the chunk's score is their sum: 2.4. Example values." src="../../docs/en/diagramas/14-maxsim-claro.svg" width="640">
</picture>

<!-- animacion: fusion-busquedas -->
<img alt="Two lists of results, one by words and one by meaning, are merged into one according to each document's rank, and a model reorders the first ones." src="../../docs/animaciones/gif/fusion-busquedas.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/14-rag-avanzado.html#animacion)
<!-- /animacion -->

### Not repeating yourself

If three chunks say the same thing, two are surplus. Each time, **MMR** picks the one that best balances being relevant with being different from those already chosen.

### Several hops

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/14-multisalto-oscuro.svg">
  <img alt="The answer is not in a single text. You have to follow three links in a graph: Frankenstein was written by Mary Shelley, who was born in London, which is in England." src="../../docs/en/diagramas/14-multisalto-claro.svg" width="640">
</picture>

A **graph** connects the chunks that mention the same entity. You find the first one, see that it talks about "Rocinante", and hop to the others that name it. Another option, widely used, is to give the search engine as a tool to an [agent](../15-agentes/README.en.md) and let it do whatever searches it needs.

### Improving the question

The question can be fixed too: rewriting it with the context of the conversation ("and in Paris?"), splitting it into several, or asking the model for a made-up answer and searching for texts that resemble it. That last one is called HyDE, and it works because a false answer looks more like the true one than the question does.

## In the code

```bash
python modulos/14-rag-avanzado/avanzado.py
python modulos/14-rag-avanzado/reordenar.py
```

Reranking only helps if the right chunk has made it that far. In [`reordenar.py`](reordenar.py) the first search is lexical, and the number of candidates that get through varies:

| Candidates | Contain the fact | Hit at 1 before | After reranking |
|---|---|---|---|
| 3 | 57% | 50% | 57% |
| 10 | 64% | 50% | 64% |
| 32 (all) | 100% | 50% | 79% |

The whole ColBERT score is one line. The code uses the average instead of the sum, and for a given question the order does not change:

```python
afinidad = self.V[pregunta] @ self.V[pasaje].T
return float(afinidad.max(1).mean())
```

In [`avanzado.py`](avanzado.py), when you search for "how many days of holiday do I have?" (in Spanish) among sentences with repeated copies, ordering by relevance brings back the same one three times. With MMR (`equilibrio=0.9`) it brings the 26 days, the maximum of 30 for tax reasons and how to request them. And the graph answers the question about Clavileño: it hops through "Rocinante" and reaches Sansón Carrasco.

In production, the reranker is usually a dedicated model (a *cross-encoder*), and graphs are built by an LLM that extracts entities and relationships.

## Where it fails

**Each piece adds delay and errors.** Rewriting, searching, reranking and checking are four calls. Whoever asks has to wait for all four.

**A badly extracted graph invents paths.** If "Rocinante" is at once a team, a horse and a meeting room, the hop can lead anywhere.

**Vectors have a ceiling.** With a fixed dimension there are combinations of documents that no query vector can return together. A better model alone does not fix it: you need more dimensions, or another kind of search.

**Optimising for 14 questions.** With so few, a single answer moves the score by seven points. Before adopting anything from this module, gather at least a hundred real questions.

## Exercises

1. In `reordenar.py`, change the first search to the semantic one. Is reranking still worth it?

   <details><summary>Hint</summary>

   Create the retriever with `Precalculados()` and use `modo="semantico"`. It starts at 93% and drops to 79% after reranking. A second step only helps if it judges better than the first, and here it does not.

   </details>

2. The remote working chunk that mentions "Personas" (the People department) should lead to the one that says who runs that department, but it leads nowhere. Why? Fix it.

   <details><summary>Hint</summary>

   `extraer` discards the capital letter that opens a sentence, and the other chunk begins with precisely "Personas". Make two passes: first collect the names from all the chunks, and then look for each name in all of them.

   </details>

3. Measure MMR with different values of `equilibrio`. When does it start to bring in irrelevant things?

   <details><summary>Hint</summary>

   With 1 only relevance counts, and with 0 only diversity. Here, at 0.7, chunks that do not answer the question are already slipping in. The useful value depends on how repetitive your documents are.

   </details>

## Further reading

- [Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) (Anthropic, 2024). Context in the chunks, hybrid search and a reranker, measured one by one.
- [ColBERT](https://arxiv.org/abs/2004.12832) (Khattab and Zaharia, 2020). Late interaction.
- [From Local to Global: A Graph RAG Approach](https://arxiv.org/abs/2404.16130) (Edge et al., 2024). Graphs for questions about the whole corpus.
- [On the Theoretical Limitations of Embedding-Based Retrieval](https://arxiv.org/abs/2508.21038) (Weller et al., 2025). The ceiling of vectors.
