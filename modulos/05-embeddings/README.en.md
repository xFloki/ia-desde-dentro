# 05 · Embeddings

How does meaning become coordinates? By looking at the company each word keeps. If two words appear in similar sentences, they end up in nearby places.

It helps to have read [Tokenization](../04-tokenizacion/README.en.md) first.

## The idea

Read this sentence: "he climbed onto his ___ and set off down the road". You do not know which word is missing, but you know what kind of word it is: horse, mule, donkey, Rocinante. They all fit in the same gap, so they must have something in common.

An **embedding** makes use of exactly that. It is a list of numbers that places each word in a space where being close means being used in a similar way. From there on, comparing meanings is measuring distances.

The examples in this module come from *Don Quixote* in Spanish, so the words appear in Spanish with their translation.

<!-- pregunta: apuesta -->
**A program counts which words go together in *Don Quixote*, with no dictionary and no rules. What will it place closest to "lanza" (lance)?**

- **A.** "lanzar" (to throw), because they are spelled almost the same
- **B.** "adarga", Don Quixote's shield
- **C.** "guerra" (war), because that is the topic

<details><summary>Answer</summary>

**B.** "Adarga" comes out with a similarity of 0.79 and "espada" (sword) with 0.64. The program does not look at how words are spelled, only at the company they keep. And lance and shield go together from the very first page.

</details>
<!-- /pregunta -->

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/05-de-texto-a-vectores-oscuro.svg">
  <img alt="A corpus becomes a table of co-occurrences, which is weighted with PPMI and compressed with SVD, giving one vector per word that is compared using cosine similarity." src="../../docs/en/diagramas/05-de-texto-a-vectores-claro.svg" width="640">
</picture>

Here they are made by counting, which is the most transparent version:

1. **Co-occurrences.** A table of how many times each word appears within four positions of each other word. The nearest ones count more.
2. **PPMI.** "De" (of) goes with everything, so going with "de" tells you nothing. You compare what is observed with what chance would give, and discard the negatives:

$$\text{PPMI}(a, b) = \max\left(0,\; \log \frac{P(a, b)}{P(a)\,P(b)}\right)$$

3. **SVD.** The table has 1,500 columns. Singular value decomposition sums it up in 60: it looks for the directions in which words differ most and throws the rest away, like photographing an object from the angle where it is easiest to recognise.

Here $P(a,b)$ is how often the two words go together, and $P(a)$ and $P(b)$ how often each one appears on its own account.

The famous **word2vec** reaches a very similar result by another route: it trains a small network to guess the neighbouring words and keeps its weights.

### Measuring similarity

The usual measure is the **cosine** of the angle between the two vectors. It is 1 if they point in the same direction, 0 if they are perpendicular and −1 if they point in opposite directions. It does not depend on their length, which tends to reflect only how frequent the word is.

$$\cos(a, b) = \frac{a \cdot b}{\lVert a\rVert\,\lVert b\rVert}$$

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/05-similitud-coseno-oscuro.svg">
  <img alt="Vectors in two dimensions. Cat and dog form a small angle and their cosine is high; cat and train form a large angle and their cosine is low. This is an illustrative example." src="../../docs/en/diagramas/05-similitud-coseno-claro.svg" width="640">
</picture>

<!-- animacion: embeddings -->
<img alt="Nine words start at random points on a plane. With training, the ones that appear in the same sentences end up together, and the angle between two vectors measures how similar they are." src="../../docs/animaciones/gif/embeddings.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/05-embeddings.html#animacion)
<!-- /animacion -->

<!-- laboratorio: embeddings -->
**Lab.** [Explore the word map](https://xfloki.github.io/ia-desde-dentro/en/modulos/05-embeddings.html#laboratorio)
<!-- /laboratorio -->

### From words to sentences

In these embeddings each word has a single vector, so the "bank" of a river and the "bank" that holds your money share the same spot. Today's models are **transformers** that read the whole sentence and give a vector that depends on the context. They are trained on pairs: a question and its answer should end up close together, and far from the answers to other questions. These are the ones used in modules [12](../12-busqueda-vectorial/README.en.md), [13](../13-rag/README.en.md) and [14](../14-rag-avanzado/README.en.md).

## In the code

```bash
python modulos/05-embeddings/embeddings.py
```

The whole recipe is in the constructor of [`embeddings.py`](embeddings.py). These are the neighbours it finds with 600 KB of text:

| Word | Nearest neighbours |
|---|---|
| rocinante (the horse) | subió (climbed) 0.72 · caballo (horse) 0.71 · sobre (onto) 0.71 · asno (donkey) 0.67 |
| lanza (lance) | adarga (shield) 0.79 · puesta (placed) 0.71 · mano (hand) 0.66 · espada (sword) 0.64 |
| ojos (eyes) | deseos (desires) 0.63 · pensamientos (thoughts) 0.62 · lágrimas (tears) 0.62 |
| dos (two) | tres (three) 0.68 · los (the) 0.65 · estos (these) 0.59 · cuatro (four) 0.57 |
| castillo (castle) | gigante (giant) 0.56 · moro (Moor) 0.53 · encantado (enchanted) 0.53 |

And three pairs: lance and sword, 0.64. Father and mother, 0.38. Lance and mother, 0.08.

In practice you use a model that is already trained. The lab above runs on multilingual MiniLM, and the search modules on small multilingual E5. Both are open and run on a laptop.

## Where it fails

**Close does not mean synonymous.** "Subió" (climbed) is the nearest neighbour of "Rocinante" because they go in the same sentence, not because they mean the same. Antonyms also come out close: they are used in the same contexts.

**It inherits the prejudices of the text.** The neighbours of "padre" (father) are "esposa" (wife), "amo" (master) and "criado" (servant). That is what a book from 1605 has to say. A corpus taken from the internet brings its own.

**Negations get lost.** "The hotel has a pool" and "the hotel does not have a pool" usually end up very close together, and for a search engine that is a serious problem.

**Models cannot be mixed.** The vectors of two different models live in different spaces. If you change models, everything has to be recomputed.

## Exercises

1. Try windows of 1 and 10 words instead of 4. How do the neighbours change?

   <details><summary>Hint</summary>

   The short window captures which words can replace one another. The long one captures the topic being discussed.

   </details>

2. Reduce the dimension from 60 to 10 and to 2. When do the neighbours stop making sense?

   <details><summary>Hint</summary>

   SVD sorts the dimensions from most to least important, so you can truncate the vectors you already have and normalise them again. "Matryoshka" models are trained to allow exactly that.

   </details>

3. Try the famous analogy: the vector of "rey" (king) minus "hombre" (man) plus "mujer" (woman). Do you get "reina" (queen)?

   <details><summary>Hint</summary>

   With such a small corpus, you may well not. Exclude the three words in the question from the results: if you do not, one of them almost always wins, and many demos do not mention it.

   </details>

## Further reading

- [Efficient Estimation of Word Representations in Vector Space](https://arxiv.org/abs/1301.3781) (Mikolov et al., 2013). The word2vec paper.
- [Improving Distributional Similarity with Lessons Learned from Word Embeddings](https://aclanthology.org/Q15-1016/) (Levy, Goldberg and Dagan, 2015). Why counting well, with the right settings, can match neural networks. The recipe in this module follows its advice.
- [Sentence-BERT](https://arxiv.org/abs/1908.10084) (Reimers and Gurevych, 2019). The step from words to whole sentences.
