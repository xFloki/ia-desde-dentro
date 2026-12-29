# 24 · Interpretability

What is going on in there? There is no need to guess. We have all the numbers, and we can open the model, switch off pieces and see what breaks.

It helps to have read [Transformer](../07-transformer/README.en.md) first.

## The idea

You understand an ordinary program by reading its code. In a network the code is billions of numbers that nobody wrote. But we have an advantage that people who study brains do not: we can read any part at any moment, change it and repeat the experiment.

Here we open up the *Don Quixote* GPT. We give it "el caballero de la Triste Figura" (the Knight of the Sorrowful Face) and see which letter it would propose if we stopped it after each block.

<!-- pregunta: apuesta -->
**The model has 12 attention heads, 4 per block. You switch them off one at a time. Which ones do most damage when missing?**

- **A.** The ones in the last block, next to the output
- **B.** The ones in the first
- **C.** All of them equally

<details><summary>Answer</summary>

**B.** Switching off one in the first block makes the loss worse by between 0.6 and 1.5. For the other two blocks, by less than 0.06. Everything else is built on top of what the first one does.

</details>
<!-- /pregunta -->

## How it works

### The logit lens

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/24-lente-de-logits-oscuro.svg">
  <img alt="A Spanish text goes through four layers. After each one the same output layer is applied and the most likely letter is read: space, d, t and t. The probability of t rises from 4 to 81 per cent. Example values." src="../../docs/en/diagramas/24-lente-de-logits-claro.svg" width="640">
</picture>

Between one block and the next travels a vector to which each piece adds something. If you pass it through the output layer ahead of time, you see what the model would say **now**. It is like looking at the drafts.

### Ablation: switch off and measure

A head looking at a place a lot does not prove that it matters. To find out, you switch it off and measure how much worse things get. It is an experiment, not an impression.

<!-- laboratorio: cabezas -->
**Lab.** [Switch off a GPT's heads and see what breaks](https://xfloki.github.io/ia-desde-dentro/en/modulos/24-interpretabilidad.html#laboratorio)
<!-- /laboratorio -->

### Induction heads

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/24-cabeza-de-induccion-oscuro.svg">
  <img alt="Sequence K, 7, M, 2, K. At the second K, the head looks for where K appeared before, looks at the symbol that followed it, the 7, and proposes it as the next one." src="../../docs/en/diagramas/24-cabeza-de-induccion-claro.svg" width="640">
</picture>

<!-- animacion: induccion -->
<img alt="In a sequence of symbols, a first layer notes beside each one which symbol came before it. The second looks for the note that matches the current symbol and copies the symbol that carries it." src="../../docs/animaciones/gif/induccion.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/24-interpretabilidad.html#animacion)
<!-- /animacion -->

A model can learn something from the conversation itself, without training. The simplest mechanism that allows it is two pieces chained together: the first notes beside each letter which one came before it, and the second looks for where the current letter appeared before and copies the one that came after. With a single layer this mechanism cannot be built, although partial clues can be used.

### Superposition: more ideas than neurons

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/24-superposicion-oscuro.svg">
  <img alt="Two planes with two neurons as axes. With frequent features only two fit, at right angles and without mixing. With rare features five fit, spread out in a pentagon, in exchange for some interference." src="../../docs/en/diagramas/24-superposicion-claro.svg" width="640">
</picture>

It would be convenient if each neuron meant one thing. That hardly ever happens. If there are 20 concepts that rarely coincide and only 5 numbers to store them in, it pays to squeeze them into directions that get in each other's way a little. That is why one neuron responds to things that have nothing to do with each other.

To undo the mixture you train a **sparse autoencoder**: a much wider layer, forced to use few slots at a time. Many slots correspond to something recognisable, and others do not.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/24-autoencoder-disperso-oscuro.svg">
  <img alt="Six mixed activations from a model go through an encoder to a wider layer of sixteen slots, of which only two light up, and a decoder rebuilds them. Each slot that lights up can be studied as a feature." src="../../docs/en/diagramas/24-autoencoder-disperso-claro.svg" width="640">
</picture>

## In the code

```bash
python modulos/24-interpretabilidad/por_dentro.py
python modulos/24-interpretabilidad/induccion.py      # algo menos de un minuto
python modulos/24-interpretabilidad/superposicion.py
```

The lens in [`por_dentro.py`](por_dentro.py) reuses the model's own output:

```python
for bloque in modelo.bloques:
    x = bloque(x)
    capas.append(modelo.cabeza(modelo.norma(x)).softmax().datos)
```

These are the letters it already gets right at each point: next letter, embeddings only, and after blocks 1, 2 and 3 (an underscore is a space and a dot is a miss):

```text
siguiente letra   l _ c a b a l l e r o _ d e _ l a _ T r i s t e _ F i g u r a
solo embeddings   · · · · b · · · · · · · · · · · · · · · i · · · · · · g · · ·
tras el bloque 1  · _ c · b · · l e r · · d e _ · · · · r · · · · · · i · · · a
tras el bloque 2  · _ c · · · l l e r o _ · e _ l a · · r i s t · · · i g · · a
tras el bloque 3  · _ c a b · l l e r o _ · e _ l a _ T r i s t e _ F i g u r a
```

On text it has not seen, the accuracy climbs: 5%, 29%, 40% and 56%.

When heads are switched off, the most important one is the third in the first block. It devotes 79% of its attention to the letter immediately before, and without it the loss goes up by 1.5. With each block the model looks further back: 2 letters on average in the first and more than 6 in the last.

[`induccion.py`](induccion.py) trains on random sequences that repeat. Accuracy on the repeated part, over the course of training:

| Layers | Start | | | | | End |
|---|---|---|---|---|---|---|
| 1 | 4% | 23% | 29% | 32% | 35% | 39% |
| 2 | 5% | 82% | 81% | 100% | 100% | 99% |

[`superposicion.py`](superposicion.py) puts 20 features into 5 dimensions:

| Each feature is absent… | Features it stores | Interference |
|---|---|---|
| 0% of the time | 5 | 0.01 |
| 90% | 12 | 0.09 |
| 99% | 19 | 0.40 |

For real models, people use TransformerLens, nnsight or SAELens.

## Where it fails

**It is easy to tell yourself a story.** You see a slot that lights up for names of cities and call it "cities". Perhaps it responds to capital letters. Always look for the example that proves you wrong.

**The lens misleads in the early layers.** It assumes that the intermediate vector already speaks the language of the output, and at the beginning there is no reason why it should.

**Switching off is not the same as never having been there.** The other pieces were expecting the missing one. Part of the damage comes from the surprise, not from the lost function.

**What is understood is little.** In a large model, specific circuits have been described, not the whole. And for steering its behaviour, sometimes a simple prompt beats the internal techniques.

## Exercises

1. Switch off two heads in the third block at once. Is the damage the sum of the two?

   <details><summary>Hint</summary>

   If it is greater than the sum, they were covering for each other. You can nest two `with Apagada(...)`.

   </details>

2. Run the lens over a sentence that is not from *Don Quixote*. In which block is each letter decided now?

   <details><summary>Hint</summary>

   Use only letters that are in its vocabulary: `codificar` skips the ones it does not know.

   </details>

3. In `induccion.py`, fix the length of the repeated sequence at 8. Is one layer enough now?

   <details><summary>Hint</summary>

   If the copy is always at the same distance, there is no need to search by content. Looking eight positions back is enough.

   </details>

## Further reading

- [In-context Learning and Induction Heads](https://arxiv.org/abs/2209.11895) (Olsson et al., 2022). The copying mechanism, from small to large.
- [Toy Models of Superposition](https://arxiv.org/abs/2209.10652) (Elhage et al., 2022). The experiment in `superposicion.py`.
- [Sparse Autoencoders Find Highly Interpretable Features](https://arxiv.org/abs/2309.08600) (Cunningham et al., 2023). How to undo the mixture.
- [AxBench](https://arxiv.org/abs/2501.17148) (Wu et al., 2025). A comparison that brings expectations back down to earth.
