# 28 · Recommender systems

How does a website know which film you will like, if you have never spoken to it? Because you have left clues, and because there are people like you.

It helps to have read [Embeddings](../05-embeddings/README.en.md) and [Vector search](../12-busqueda-vectorial/README.en.md) first.

## The idea

Imagine a table with one row per person and one column per film. In each cell, the rating that person gave it. Nearly all of them are empty: here 8% are known, and in a large service it is usually less than 1%. Recommending means guessing the gaps and showing the best ones.

The trick is that the table is not arbitrary. If you and another person have liked the same ten films, the eleventh one they liked is a good bet for you. There is no need to know what it is about.

<!-- pregunta: apuesta -->
**Three strategies for choosing ten films for each person. Which one gets the fewest right?**

- **A.** Showing everyone the most watched
- **B.** Showing everyone the ones with the best average rating
- **C.** Looking for films similar to the ones they have already rated

<details><summary>Answer</summary>

**A.** The most watched get 2.3 out of 10 right. That is twice as good as choosing at random, because good things tend to become better known, but it loses to the best rated, 3.0, and to similar films, 3.3. Even so, with real data it is a serious rival and you should always try it.

</details>
<!-- /pregunta -->

## How it works

### Factorising the table

Each person gets a vector and so does each film. The expected rating is their product, plus two corrections, because there are demanding people and films that everyone likes:

$$\hat{r}_{ui} = \mu + b_u + b_i + p_u \cdot q_i$$

$\mu$ is the average rating, $b_u$ the person's quirk, $b_i$ the film's reputation, and $p_u$ and $q_i$ their vectors. You start with random vectors. Each known rating pulls the two a little until their product resembles it. At the end, the product also exists where there was no rating.

Nobody says what each number means. Sometimes you can read one as "how much action there is", and sometimes you cannot.

<!-- animacion: factorizacion -->
<img alt="A table of people by films with gaps. Each person and each film has two numbers, and their product fills in the gaps. The error on the known ratings corrects the numbers until the gap with the highest rating is recommended." src="../../docs/animaciones/gif/factorizacion.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/28-recomendacion.html#animacion)
<!-- /animacion -->

<!-- laboratorio: recomendador -->
**Lab.** [Rate a few films and see where it puts you](https://xfloki.github.io/ia-desde-dentro/en/modulos/28-recomendacion.html#laboratorio)
<!-- /laboratorio -->

### Two towers and a second phase

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/28-dos-torres-oscuro.svg">
  <img alt="The person tower turns their history and the age of their account into a vector. The item tower does the same with its text and its category. The product of the two vectors picks a few hundred candidates from the whole catalogue, and a more accurate model ranks them to show ten." src="../../docs/en/diagramas/28-dos-torres-claro.svg" width="640">
</picture>

With millions of items you cannot score everything on every visit. It is done in two phases, just as in [advanced RAG](../14-rag-avanzado/README.en.md): first a vector search pulls out a few hundred candidates, and then a more expensive model ranks them.

The vectors no longer come only from a table. A network computes them from what is known: your history on one side, the item's text and category on the other. That way a new item has a useful vector from the first minute.

### From stars to clicks

Hardly anyone gives ratings. What there is are implicit signals: what you have watched, for how long, what you have bought. The other half is missing, because **not having clicked on something does not mean you do not like it**. You may not have seen it. That is why current systems rarely guess ratings: they learn to put what you chose above what you did not, or to predict the probability that you will click.

### Where it is heading

A history is a sequence, and predicting what comes next is what a [GPT](../07-transformer/README.en.md) does. **Generative** systems give each item a code made of several pieces, and a transformer writes the code of the next one. They already work at large companies, almost always alongside the usual two phases.

## In the code

```bash
python modulos/28-recomendacion/recomendar.py
```

One learning pass, in [`recomendar.py`](recomendar.py):

```python
error = r[x] - (self.media + self.bu[a] + self.bi[b] + (p * q).sum(1))
np.add.at(self.P, a, self.ritmo * (error[:, None] * q - self.freno * p))
np.add.at(self.Q, b, self.ritmo * (error[:, None] * p - self.freno * q))
```

The world is made up: 500 people and 300 films with tastes that we know. That lets us measure something you cannot measure in real life: whether what is recommended is among the 30 films each person would like best.

| | Rating error | Right out of 10 | Share of the catalogue shown |
|---|---|---|---|
| Ten at random | | 1.1 | 100% |
| The most watched | | 2.3 | 10% |
| The best average rating | 0.85 | 3.0 | 7% |
| Similar films | 0.80 | 3.3 | 95% |
| Factors, 2 numbers | 0.78 | 3.6 | 21% |
| Factors, 8 numbers | 0.75 | 4.8 | 41% |
| **Factors, 64 numbers** | **0.73** | **5.3** | 52% |
| Factors, 64 numbers and no brake | 0.83 | 3.8 | 58% |

Compare "factors, 2 numbers" with the last row. The last one is worse at guessing the ratings and yet its list is better. **Getting ratings right and ranking well are not the same thing**, and what people see is the list.

Compare the last two as well. They are the same size, and the only thing that changes is the **brake** (regularisation), which pulls the vectors towards zero. Without it there is [overfitting](../01-aprender-de-datos/README.en.md): the ratings are memorised instead of the tastes. The problem was not having 64 numbers, but letting them run loose.

## Where it fails

**Cold start.** A film nobody has seen has no ratings, so it has no vector either. The way out is to deduce it from its description. Here, five new films chosen at random are liked 3.35 out of 5, and chosen by their description, 3.86. The same happens with a new person, and that is why you are asked about your tastes when you sign up.

**It feeds on itself.** The system learns from what people watch, and people watch what the system shows. After fifteen rounds of this:

| Share chosen at random | Average liking | Films hardly anyone has seen |
|---|---|---|
| 0% | 3.89 | 50% |
| 10% | 3.90 | 34% |
| 30% | 3.81 | 0% |

"Hardly anyone" means fewer than 20 people out of 500. Without exploring, half the catalogue stays buried, and nobody will ever know whether it was any good. Setting aside 10% for chance cost nothing in liking, and buried a third fewer. At 30% you start to notice the price. It is the same dilemma between exploring and exploiting as in [reinforcement learning](../19-refuerzo/README.en.md).

**It optimises what you measure.** If screen time is rewarded, it will learn to hold people's attention, which is not the same as pleasing them. Choosing the measure is a decision about people, not just a technical one.

**Complicated does not always win.** Of 18 neural recommenders published at major conferences, [only 7 could be reproduced, and 6 of them often lost to simple methods](https://arxiv.org/abs/1907.06902). A well-tuned product of vectors is still a serious rival.

## Exercises

1. Remove the two corrections, `bu` and `bi`. How much worse does the list get?

   <details><summary>Hint</summary>

   Set their update to zero. The vectors will have to spend room on learning that there are demanding people.

   </details>

2. Make the list more varied: each recommended film should resemble the previous ones as little as possible.

   <details><summary>Hint</summary>

   It is the MMR from [module 14](../14-rag-avanzado/README.en.md). The similarity between two films is the cosine of their rows in `Q`.

   </details>

3. Turn the ratings into clicks: anything watched counts as 1 and there is no other data. Train so that what was watched ranks above something unwatched chosen at random.

   <details><summary>Hint</summary>

   It is called BPR. For each pair, the error is `1 - sigmoide(nota_vista - nota_no_vista)`, and it pulls on all three vectors. Look at what it recommends afterwards: widely watched films appear a lot in the pairs, so it also learns popularity.

   </details>

## Further reading

- [Matrix Factorization Techniques for Recommender Systems](https://gwern.net/doc/ai/tabular/2009-koren.pdf) (Koren, Bell and Volinsky, 2009). This module's recipe, told by the people who won the Netflix prize.
- [BPR: Bayesian Personalized Ranking from Implicit Feedback](https://arxiv.org/abs/1205.2618) (Rendle et al., 2009). Learning from clicks.
- [Self-Attentive Sequential Recommendation](https://arxiv.org/abs/1808.09781) (Kang and McAuley, 2018). The history as if it were a sentence.
- [Neural Collaborative Filtering vs. Matrix Factorization Revisited](https://arxiv.org/abs/2005.09683) (Rendle et al., 2020). The product of vectors beats the network that was going to replace it.
- [Recommender Systems with Generative Retrieval](https://arxiv.org/abs/2305.05065) (Rajput et al., 2023). Writing the recommendation piece by piece.
