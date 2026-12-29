# 08 · Text generation

How do you get from probabilities to a sentence? By drawing one letter after another, in a lottery you can rig.

It helps to have read [Transformer](../07-transformer/README.en.md) first.

## The idea

The model does not write. All it does is look at a text and share out probability among the letters that could come next. After "don Quijot" (the Spanish spelling) it has no doubts: "e", at 100%. After "don " it bets 92% on "Q", but leaves something for "F" and "B", because there are other dons in the book too.

The text is written by whoever picks from those probabilities. With the same model, one way of picking gives loops, another gives prose and another gives noise.

Those probabilities also work the other way round: to judge whether a text sounds like Spanish. The project [Crack the message](../../proyectos/descifra-el-mensaje/README.en.md) breaks a cipher like that, with a model that only knows which letter tends to follow which.

<!-- pregunta: apuesta -->
**If we always chose the most likely letter, what would come out?**

- **A.** The best possible text
- **B.** A text that goes round in circles
- **C.** *Don Quixote*, copied letter by letter

<details><summary>Answer</summary>

**B.** You get "…de la mano a la cabeza de la mano a la mano a la cabeza de la mano…" ("from the hand to the head from the hand to the hand…"). The most likely choice at each step leads back to the same place again and again, and without chance there is no way out.

</details>
<!-- /pregunta -->

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/08-bucle-autorregresivo-oscuro.svg">
  <img alt="The context goes into the model, which gives probabilities. A token is chosen, added to the context, and the process repeats until the end token comes out or the limit is reached." src="../../docs/en/diagramas/08-bucle-autorregresivo-claro.svg" width="640">
</picture>

Generating is a loop: give the text to the model, choose a token, add it to the end and start again.

<!-- animacion: generacion -->
<img alt="A model scores seven continuations for a sentence. The scores become probabilities according to the temperature, the tail is discarded, a draw picks a word and the process repeats." src="../../docs/animaciones/gif/generacion.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/08-generacion.html#animacion)
<!-- /animacion -->

### Temperature

The model gives each option a score with no limits, its **logit** $z_i$. To turn it into a probability, it is divided by the temperature $T$ and softmax is applied:

$$p_i = \frac{e^{z_i/T}}{\sum_j e^{z_j/T}}$$

With $T$ below 1, the differences get larger and the favourite almost always wins. With $T$ above 1 they shrink, and unusual options start to come out. The order never changes.

### Cutting off the tail

There are many very unlikely letters, and together they add up. Every so often one comes out, and from there the text goes off the rails. To prevent that, options are removed before the draw:

- **Top-k** keeps the $k$ most likely ones, always the same number.
- **Top-p** keeps the first ones that together add up to $p$. If the model is sure, it leaves one or two; if it hesitates, it leaves many.
- **Min-p** keeps the ones that reach at least a given fraction of the favourite.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/08-muestreo-oscuro.svg">
  <img alt="Three steps: the model's probabilities; with temperature 0.7 they concentrate on the top options; with top-k equal to 3 the rest are discarded and the probability is shared out again. Finally a word is drawn." src="../../docs/en/diagramas/08-muestreo-claro.svg" width="640">
</picture>

<!-- laboratorio: generacion -->
**Lab.** [Change the temperature and the cut-offs](https://xfloki.github.io/ia-desde-dentro/en/modulos/08-generacion.html#laboratorio)
<!-- /laboratorio -->

## In the code

```bash
python modulos/08-generacion/muestreo.py
```

All the settings fit in the `filtrar` function of [`muestreo.py`](muestreo.py). The top-p cut-off is two lines:

```python
antes = np.cumsum(p[orden]) - p[orden]
vale[orden[antes >= top_p]] = False
```

The same seed, the same opening ("Respondió Sancho", "Sancho replied") and different settings:

| Setting | Repeated pieces | What it writes |
|---|---|---|
| T = 0 | 45% | …de la mano a la cabeza de la mano a la mano a la cabeza… |
| T = 0.7 | 2% | …que se lo haré de ser otra mucho que había de hacer estado… |
| T = 1 | 0% | …tan nos de contañía pienso y escogido aguardamente canar… |
| T = 1.6 | 0% | …Muyos yo tan signacio. —, si así nombre, hubiese —dijo… |
| T = 1.6 and top-p 0.8 | 1% | …tan nos en coronísimo con más lanza? / — Yo también pago… |

At T = 0 the words are real but go in circles; at T = 1.6 many are made up. The cut-off partly rescues the high temperature: real words come back.

Take care when using this with commercial models: some no longer accept these settings and manage the sampling themselves. Check the documentation of yours.

## Where it fails

**Temperature 0 does not guarantee the same answer.** On a real server, the order in which requests are batched changes the rounding and, every so often, the winning letter.

**A low temperature does not make the model truthful.** It makes it more repeatable. If the most likely thing is false, it will say it almost every time.

**A step cannot be undone.** If an unfortunate letter comes out, the model has to carry on from there. There is no draft.

**Unlikely is not the same as creative.** Raising the temperature gives surprise, and most surprises are noise.

## Exercises

1. Add a repetition penalty: subtract something from the logit of the letters that have appeared in the last 20. Do the loops disappear with T = 0?

   <details><summary>Hint</summary>

   With single letters you also penalise the vowels, which have to repeat. Try penalising sequences of five letters instead.

   </details>

2. Plot the entropy at each step of the generation, that is, how much it hesitates, in bits: 0 if it is sure, 1 if it hesitates between two equal options and 2 if between four. Where does the model hesitate most?

   <details><summary>Hint</summary>

   The `entropia` function is already written. Look at what happens at the start of each word and compare it with the end.

   </details>

3. Write a beam search: keep the four texts with the highest total probability at each step. Is the result better?

   <details><summary>Hint</summary>

   Add logarithms instead of multiplying probabilities. You will see that it finds texts that are more likely and also more repetitive.

   </details>

## Check yourself

<!-- pregunta: final -->
**With top-p = 0.8, how many letters stay in play?**

- **A.** Always 80% of the vocabulary
- **B.** Always 8
- **C.** It depends on how sure the model is

<details><summary>Answer</summary>

**C.** The most likely ones are kept until they add up to 0.8. After "don Quijot" one is left. At the start of a word there may be ten.

</details>
<!-- /pregunta -->

## Further reading

- [The Curious Case of Neural Text Degeneration](https://arxiv.org/abs/1904.09751) (Holtzman et al., 2019). Introduces top-p and explains why the most likely text is boring.
- [Turning Up the Heat: Min-p Sampling](https://arxiv.org/abs/2407.01082) (Nguyen et al., 2024). A cut-off designed for high temperatures.
- [Why Language Models Hallucinate](https://arxiv.org/abs/2509.04664) (Kalai et al., 2025). Why a model would rather make something up than say it does not know.
