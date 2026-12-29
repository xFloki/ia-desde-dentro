# 13 · RAG

How does a model answer using documents it has never seen? It looks them up just before answering, and reads them with the question in front of it.

It helps to have read [Embeddings](../05-embeddings/README.en.md) and [Prompting](../11-prompting/README.en.md) first.

## The idea

You work at Ínsula Barataria, a made-up delivery company, and you ask: "does the company pay my electricity bill?". A language model cannot know. If it answers, it is making it up.

The answer is in the remote working handbook: 45 euros a month for electricity and internet. All it takes is to find that paragraph, put it in front of the model, and ask it to answer using only that and to cite where it comes from. That is **RAG**, retrieval-augmented generation. An open-book exam in which the program opens the book at the right page.

(The documents and questions of Ínsula Barataria are in Spanish. Here they are described in English.)

<!-- pregunta: apuesta -->
**In Spanish, the question says "factura de la luz" (literally, the light bill) and the document says "electricidad" (electricity). Which search engine finds it?**

- **A.** The exact-words one
- **B.** The embeddings one
- **C.** Neither

<details><summary>Answer</summary>

**B.** They do not share the key word, but they do share the meaning. The opposite case also exists: with codes and reference numbers the word search does not fail, while to the embeddings one "E-417" and "E-471" are almost the same thing (their similarity is 0.94 out of 1).

</details>
<!-- /pregunta -->

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/13-rag-oscuro.svg">
  <img alt="Preparation: the documents are split into chunks, turned into vectors and stored in an index. Query: the question is looked up in the index, the best chunks are added to the prompt, and the LLM answers citing its sources." src="../../docs/en/diagramas/13-rag-claro.svg" width="640">
</picture>

<!-- animacion: rag -->
<img alt="Some documents are split into chunks and turned into vectors. The question is compared with each chunk, the most similar ones are copied into the prompt, and the model answers citing them." src="../../docs/animaciones/gif/rag.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/13-rag.html#animacion)
<!-- /animacion -->

**1. Chunk.** The documents are cut into pieces. It is the most underestimated decision: too small and they lose their context, too large and they mix topics and pad out the prompt.

**2. Search.** There are two families:

- **Lexical**, with BM25. It counts shared words, giving more value to rare ones. Very good with proper names, codes and acronyms.
- **Semantic**, with embeddings. It finds what is said in a different way.

**3. Fuse.** To use both, you have to merge lists whose scores are not comparable. **RRF** ignores the scores and looks only at the rank:

$$\text{RRF}(d) = \sum_{l} \frac{1}{k + \text{rank}_l(d)}$$

The sum runs over the lists $l$, and $k$ (normally 60) stops first place from deciding everything.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/13-fusion-rrf-oscuro.svg">
  <img alt="BM25 ranks A, B, C, D and vector search C, A, E, B. Each document adds one over sixty plus its rank in each list. The final order is A, C, B, E, D." src="../../docs/en/diagramas/13-fusion-rrf-claro.svg" width="640">
</picture>

**4. Answer with citations.** The best chunks go into the prompt with three instructions: use only this, cite every claim and, if it is not there, say so.

<!-- laboratorio: rag -->
**Lab.** [Ask the Ínsula Barataria documents a question](https://xfloki.github.io/ia-desde-dentro/en/modulos/13-rag.html#laboratorio)
<!-- /laboratorio -->

## In the code

```bash
python modulos/13-rag/rag.py
python modulos/13-rag/rag.py --claude "¿La empresa me paga la factura de la luz?"
```

With no arguments it measures the search engine and shows the prompt the model would receive. With a question and without `--claude`, it answers by copying the best passage.

The fusion, the step that sounds most mysterious, is this ([`rag.py`](rag.py)):

```python
for p in puntuaciones:
    orden = np.argsort(-p, kind="stable")
    orden = orden[p[orden] > 0]
    total[orden] += 1 / (k + np.arange(1, len(orden) + 1))
```

The search is evaluated with 14 questions whose answers are known. *Hit at 1* says how often the first result contained the fact, and *hit at 3*, whether it was among the first three:

| Chunking | Search | Hit at 1 | Hit at 3 | Letters in the prompt |
|---|---|---|---|---|
| Sentence | lexical | 36% | 57% | 214 |
| Sentence | semantic | 64% | 93% | 214 |
| Sentence | hybrid | 43% | 93% | 214 |
| Paragraph | lexical | 50% | 57% | 378 |
| **Paragraph** | **semantic** | **93%** | **100%** | **378** |
| Paragraph | hybrid | 71% | 100% | 378 |
| Document | semantic | 86% | 100% | 1,528 |

Here hybrid search does **not** win, and that is why it is in the table. The questions are written with different words from the document, so the lexical list mostly adds noise. With other texts it is the other way round. The only way to know is to measure with your own questions.

The embeddings come from small multilingual E5 and are already computed, so you do not have to download anything. With [`calcular_embeddings.py`](../../herramientas/calcular_embeddings.py) you can do it with your own documents.

## Where it fails

**If it does not find it, no model can fix that.** Many RAG failures are search failures. Evaluate that part separately, as in the table, before touching the prompt.

**Neighbouring chunks get separated.** "This limit does not apply to executives" means nothing if the limit was left in the previous chunk. [Module 14](../14-rag-avanzado/README.en.md) tackles this problem.

**Contradictory documents.** If the 2023 policy and the 2025 one live side by side, the model will cite either of them. You need dates, and you need to delete what has expired.

**Citing is not proving.** The model can put [1] next to something that passage 1 does not say. Check at least that the citation exists, which is what `responder` does.

**What it reads can give orders.** A document with hidden instructions is a way to attack it. See [Security](../22-seguridad/README.en.md).

## Exercises

1. Add overlap: make each chunk include the last sentence of the previous one. Does it improve chunking by sentence?

   <details><summary>Hint</summary>

   The new chunks have no precomputed vector, so the quick test is with lexical search. For semantic search you will have to run `calcular_embeddings.py`.

   </details>

2. Write five questions whose answer is not in the documents. What score does the first result get? Could you set a threshold?

   <details><summary>Hint</summary>

   Use `modo="lexico"`, because a new question has no stored vector (that is what `calcular_embeddings.py` is for). The BM25 score has no fixed scale: "¿Cuál es el límite de hotel en Tokio?" (What is the hotel limit in Tokyo?) scores 6.3 and has no answer, and "¿Cuántos días de vacaciones tengo?" (How many days of holiday do I have?) scores 4.0 and does. The project [Chat with your documents](../../proyectos/chat-con-documentos/README.en.md) measures exactly this.

   </details>

3. Swap the simulated extractive model for a real one and measure how many of the 14 answers contain the right fact.

   <details><summary>Hint</summary>

   In `preguntas.json` each question comes with its `clave` (key). Looking for it in the answer is a crude evaluation, but a useful one.

   </details>

## Further reading

- [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401) (Lewis et al., 2020). The paper that gave it its name.
- [Reciprocal Rank Fusion](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf) (Cormack, Clarke and Büttcher, 2009). Two pages for an idea that is still in use.
- [Lost in the Middle](https://arxiv.org/abs/2307.03172) (Liu et al., 2023). Why putting more chunks in the prompt does not always help.
