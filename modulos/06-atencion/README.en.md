# 06 · Attention

How does a word decide which of the others to look at? It asks a question, compares it with what each one offers, and mixes the answers in proportion to how well they match.

It helps to have read [Embeddings](../05-embeddings/README.en.md) first.

## The idea

"The knight left the lance by the tree because it was too **heavy**." What was heavy? To understand "heavy" you have to look back, to "lance". Not at the word next door, and not at all of them equally: at that one.

**Attention** is a search engine inside the network. Each word sends out a query, each word offers a key, and where query and key match, the value is collected. It is like a Python dictionary, with one difference: if the key does not match exactly, it returns a blend of the closest ones.

<!-- pregunta: apuesta -->
**The task: you read "c4 a7 f1 b2 e0" and are asked about "a". How often is a model without attention right, if all it can do is average what it has read? Chance would be 12.5%.**

- **A.** The same as chance
- **B.** 36%
- **C.** Almost always

<details><summary>Answer</summary>

**B.** From the average it knows which numbers have come up, and that already rules out several, but it does not know which one went with "a". Adding a single attention layer takes it to 100%.

</details>
<!-- /pregunta -->

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/06-atencion-qkv-oscuro.svg">
  <img alt="The tokens X are projected into queries Q, keys K and values V. Q times K transposed is divided by the square root of d, then the causal mask and softmax are applied to get the weights, which multiply V and give the output." src="../../docs/en/diagramas/06-atencion-qkv-claro.svg" width="640">
</picture>

From each vector, three others are computed using three matrices that are learned:

- The **query** $Q$: what this position is looking for.
- The **key** $K$: how each position advertises itself.
- The **value** $V$: what it hands over if it is chosen.

And the whole thing fits on one line:

$$\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{Q\,K^\top}{\sqrt{d}}\right) V$$

From the inside out: $Q K^\top$ measures how well each query matches each key. It is divided by $\sqrt{d}$, where $d$ is the size of the keys. The **softmax** turns each row into percentages that add up to 1. And those are used to take a weighted average of the values.

<!-- animacion: atencion -->
<img alt="A word's query is compared with the keys of the earlier words, the scores become percentages, and those are used to mix the values. At the end you see the full attention matrix." src="../../docs/animaciones/gif/atencion.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/06-atencion.html#animacion)
<!-- /animacion -->

<!-- laboratorio: atencion -->
**Lab.** [Drag the query and watch the weights change](https://xfloki.github.io/ia-desde-dentro/en/modulos/06-atencion.html#laboratorio)
<!-- /laboratorio -->

### Why divide by √d

Multiplying long vectors gives large numbers, and a softmax over large numbers puts almost all the weight on a single option. Then the gradient disappears and learning stops. With the division, the largest weight hardly depends on the size. With random vectors:

| Dimension | Largest weight, not dividing | Dividing |
|---|---|---|
| 4 | 0.49 | 0.31 |
| 64 | 0.86 | 0.32 |
| 1,024 | 0.96 | 0.32 |

### No peeking at the future

A model that is learning to predict the next word cannot be allowed to see it. The **causal mask** covers everything to the right by putting in $-\infty$ before the softmax.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/06-mascara-causal-oscuro.svg">
  <img alt="Matrix of attention weights for the cat also sleeps. The cells above the diagonal are covered. Each row adds up to one. The weights are an example." src="../../docs/en/diagramas/06-mascara-causal-claro.svg" width="640">
</picture>

### Several heads

Instead of one large attention, several small ones run in parallel. Each **head** can focus on something different: one on the previous letter, another on the subject, another on the last comma. In [module 24](../24-interpretabilidad/README.en.md) they are switched off one by one to see what each was doing.

## In the code

```bash
python modulos/06-atencion/atencion.py
```

The complete function, without training, is six lines of NumPy ([`atencion.py`](atencion.py)):

```python
def atencion(Q, K, V, mascara=None):
    afinidad = Q @ K.swapaxes(-1, -2) / np.sqrt(Q.shape[-1])
    if mascara is not None:
        afinidad = np.where(mascara, afinidad, -np.inf)
    pesos = softmax(afinidad)
    return pesos @ V, pesos
```

An example shows the soft dictionary at work. The keys are animal (10), food (20) and place (30). Looking up "animal" returns 10. Looking up "half food, half place" returns 25.

The program then trains a model on the pairs task:

| Model | Accuracy | Looks at the right position |
|---|---|---|
| Plain average | 36% | cannot choose |
| One attention layer | 100% | 100% |

Nobody told it where to look. It found out because that was the only way to bring the loss down.

## Where it fails

**The cost grows with the square.** Every word is compared with all the others: twice the text, four times the comparisons. [Modern architectures](../10-arquitecturas-modernas/README.en.md) and [Inference](../21-inferencia/README.en.md) show the tricks that make this more bearable.

**It knows nothing about order.** If you shuffle the words, attention without a mask gives the same outputs, shuffled. Position has to be added separately.

**The weights are not an explanation.** A word receiving a lot of weight does not prove that it caused the answer. For that you have to intervene: remove it and see what changes.

**It always picks something.** The softmax hands out 100% even if no key fits. There is no "I found nothing", unless the model learns to send the leftover weight to a position that contributes nothing. Many models do this with the first token.

## Exercises

1. Give the pairs task repeated letters, and make the last appearance the correct answer. Is one layer enough?

   <details><summary>Hint</summary>

   The keys carry no information about position. Add a position vector to each one and try again.

   </details>

2. Remove the division by √d in `Buscador` and raise `d` to 256. Compare how many steps it takes to learn.

   <details><summary>Hint</summary>

   It is the line `* d**-0.5`. Print the loss every 50 steps: the effect shows mostly at the beginning.

   </details>

3. Turn the `atencion` function into one with several heads, without using loops.

   <details><summary>Hint</summary>

   Change the shape from `(T, d)` to `(T, h, d/h)`, move the head axis to the front, and matrix multiplication will do the `h` attentions at once. That is how [module 07](../07-transformer/README.en.md) does it.

   </details>

## Further reading

- [Neural Machine Translation by Jointly Learning to Align and Translate](https://arxiv.org/abs/1409.0473) (Bahdanau et al., 2014). Attention was born for translation.
- [Attention Is All You Need](https://arxiv.org/abs/1706.03762) (Vaswani et al., 2017). The version in this module, and the whole transformer.
- [Attention is not Explanation](https://arxiv.org/abs/1902.10186) (Jain and Wallace, 2019). Why you need to be careful with attention maps.
