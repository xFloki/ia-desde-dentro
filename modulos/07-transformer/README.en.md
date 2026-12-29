# 07 · Transformer

What does it take for a GPT to work from start to finish? The pieces from the previous modules, two tricks to be able to stack them, and a lot of text.

It helps to have read [Attention](../06-atencion/README.en.md) first.

## The idea

This module trains a real GPT. It is tiny, with 356,256 parameters, and has only read *Don Quixote* in Spanish, but its architecture belongs to the same family as the large models. At the start it writes random letters. A quarter of an hour later it writes this:

> En un lugar de la Mancha, a quien salar pendencia y menester que fuese la señora de la ley mejor y determinación que sus vistasentes sobre lo que yo hubiera mejor…

It means nothing, in Spanish either, and yet it has learned a huge amount. The words are nearly all real and the rhythm is that of the book. Nobody explained to it what a word, a comma or a verb is. It was only asked, millions of times, to guess the next letter.

<!-- pregunta: apuesta -->
**Which part of the transformer combines information from different positions?**

- **A.** All of them, a little
- **B.** Only the attention
- **C.** The dense network in each block

<details><summary>Answer</summary>

**B.** Attention is the only place where positions communicate. The dense network works on each position separately, as if the others did not exist. That is what a block is: first talk, then think.

</details>
<!-- /pregunta -->

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/07-transformer-oscuro.svg">
  <img alt="From bottom to top: tokens, embedding with position, N blocks with normalisation, attention with a causal mask, residual sum, normalisation, dense network and residual sum; at the end, normalisation, a linear layer and softmax, which give the probability of the next token." src="../../docs/en/diagramas/07-transformer-claro.svg" width="640">
</picture>

From bottom to top:

1. **Embedding.** Each letter is swapped for its vector, and another vector that marks the position is added, because attention knows nothing about order.
2. **Block**, repeated three times here and dozens of times in a large model:
   - The **attention** with a causal mask brings in information from earlier positions.
   - The **dense network** transforms each position on its own. Most of the parameters are here.
3. **Output.** A linear layer gives a score to each letter in the vocabulary, and the softmax turns it into a probability.

As a formula, each block does

$$x \leftarrow x + \text{Attention}(\text{norm}(x)) \qquad x \leftarrow x + \text{MLP}(\text{norm}(x))$$

<!-- animacion: transformer -->
<img alt="Four words travel down in columns through a transformer block: they become vectors, are mixed in the attention, go through the neural network, and each one predicts the next word." src="../../docs/animaciones/gif/transformer.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/07-transformer.html#animacion)
<!-- /animacion -->

### The two tricks that make stacking possible

**The residual sum** is the $x +$ in the formula. Each piece does not replace what was there: it adds a correction to it. That gives the gradient a direct path from the output to the first layer.

**Normalisation** rescales each vector to a similar size before it enters each piece. Without it, the numbers grow or fade as they pass through many layers. Here we use RMSNorm, the simple variant found in many current models.

### One example is worth many

With a window of 96 letters you do not learn one prediction but 96: the second letter from the first, the third from the first two, and so on to the end. The causal mask guarantees that none of them cheats.

<!-- laboratorio: gpt -->
**Lab.** [Look inside the *Don Quixote* GPT](https://xfloki.github.io/ia-desde-dentro/en/modulos/07-transformer.html#laboratorio)
<!-- /laboratorio -->

## In the code

```bash
python modulos/07-transformer/transformer.py
```

The short version takes a couple of minutes and only gets as far as babbling: the loss stops at 1.95 and hardly any word exists. Getting to the model used in the course takes about 16 minutes with `--pasos 5000 --d 96 --capas 3 --contexto 96`. The trained weights are in `datos/gpt-quijote.npz`, and they are used by modules 8, 9, 11, 21 and 24, the lab above and the home page of the website.

A whole block is this ([`transformer.py`](transformer.py)):

```python
def __call__(self, x: Tensor) -> Tensor:
    x = x + self.atencion(self.norma1(x))
    return x + self.baja(self.sube(self.norma2(x)).relu())
```

The loss measures surprise: how unexpected the letter that really came next was. This is how it falls on text it has not seen:

| Moment | Loss | Like hesitating between |
|---|---|---|
| Untrained | 4.33 | 76 letters, all of them |
| Short version (600 steps, 2 layers) | 1.95 | about 7 letters |
| Final (5,000 steps, 16 minutes of CPU) | 1.40 | about 4 letters |

The last column is $e^{\text{loss}}$ and is called **perplexity**. In production you would use PyTorch or JAX, with a GPU, but the pieces are these same ones.

## Where it fails

**It sounds good and says nothing.** With 600 KB of text and 96 letters of memory it learns spelling and rhythm, not plot. A large model differs in scale, and scale changes what it can do a great deal. [Module 26](../26-preentrenamiento-y-escala/README.en.md) measures it.

**Its memory is what it is.** Anything more than 96 letters back does not exist for it. In large models the limit is much higher, but there is still a limit.

**It learns to continue, not to answer.** Given a question, a freshly pretrained model may write another question. To make it answer, you have to [fine-tune it](../09-ajuste-fino/README.en.md).

**It starts to memorise.** At the end, the training loss is 1.10 and the test loss 1.40. With more steps that gap grows.

## Exercises

1. Remove the residual sums from the block and train for 600 steps. Do the same removing the normalisation. Which one makes more difference?

   <details><summary>Hint</summary>

   Without residual sums, not even two layers learn: the loss stays at 2.9 instead of 1.9 and the text is random letters. Without normalisation hardly anything changes with two layers. Try six.

   </details>

2. Remove the causal mask. The loss drops almost to zero. Why is the generated text worse?

   <details><summary>Hint</summary>

   During training it can copy the letter it has to guess. When generating, that letter does not exist yet.

   </details>

3. Use the same matrix for the input embedding and for the output layer. How many parameters do you save?

   <details><summary>Hint</summary>

   The output layer would become `x @ self.tokens.transponer(1, 0)`. With a vocabulary of 76 letters it is not much; with one of 100,000 tokens it is enormous.

   </details>

## Further reading

- [Attention Is All You Need](https://arxiv.org/abs/1706.03762) (Vaswani et al., 2017). The original transformer, designed for translation.
- [Language Models are Few-Shot Learners](https://arxiv.org/abs/2005.14165) (Brown et al., 2020). GPT-3, and what changes with scale.
- [Deep Residual Learning for Image Recognition](https://arxiv.org/abs/1512.03385) (He et al., 2015). Where the residual sum comes from.
