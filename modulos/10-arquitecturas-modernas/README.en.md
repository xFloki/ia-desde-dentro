# 10 · Modern architectures

What has changed since the first transformer? The skeleton, hardly at all. The parts, nearly all of them, and nearly always for the same reason: to fit more text at a lower cost.

It helps to have read [Transformer](../07-transformer/README.en.md) first.

## The idea

A model with 32 attention heads is having a conversation about a 100,000-token document. Just to remember what it has read, not counting its weights, it needs 52 GB of memory (32 layers, 32 heads of 128 numbers and 16 bits per number). That does not fit on an ordinary graphics card, and it is a single conversation.

Problems like this are where the improvements of recent years come from. None of them changes the underlying idea: each one attacks a specific cost.

<!-- pregunta: apuesta -->
**One model has four times as many parameters as another. Can it cost almost the same to run?**

- **A.** No, the cost depends on the parameters
- **B.** Yes, if it only uses part of them for each token
- **C.** Yes, but then it is no better

<details><summary>Answer</summary>

**B.** This is the mixture of experts. In the example below, 156 parameters of which only 45 are used cut the error more than fivefold compared with a network of 37.

</details>
<!-- /pregunta -->

## How it works

### RoPE: position is a rotation

The GPT in module 7 adds a different vector for each position, and if the text is longer than expected, there is no vector for it. **RoPE** rotates the queries and the keys by an angle proportional to their position. When they are compared, what counts is the difference between angles, that is, the distance:

$$\langle R_i\,q,\; R_j\,k\rangle = \langle q,\; R_{j-i}\,k\rangle$$

Here $R_i$ is the rotation for position $i$, $q$ a query and $k$ a key. Two words four positions apart relate to each other in the same way at the beginning as on page one hundred. That is not enough to read texts much longer than those seen in training: the rotations usually need adjusting.

### GQA: sharing the memory

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/10-atencion-agrupada-oscuro.svg">
  <img alt="Comparison with eight query heads. In multi-head attention there are eight K and V pairs; in grouped attention, GQA, two; in multi-query attention, MQA, one. The cache takes up 8, 2 and 1 parts respectively." src="../../docs/en/diagramas/10-atencion-agrupada-claro.svg" width="640">
</picture>

When generating, the keys and values of everything read so far are stored. **Grouped-query attention** makes several query heads share keys and values. With 8 groups instead of 32 heads you need four times less memory, with very little loss of quality.

### MoE: many experts, few at work

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/10-mezcla-de-expertos-oscuro.svg">
  <img alt="A token enters a router that chooses two of four experts, with weights 0.7 and 0.3. The output is the weighted sum of the two; the rest are not computed." src="../../docs/en/diagramas/10-mezcla-de-expertos-claro.svg" width="640">
</picture>

The dense network in each block is replaced by several, and a **router** decides which ones work on each token. The model knows more without computing more. In exchange, all the experts have to be held in memory, and you have to watch that the router does not send every token to the same one.

<!-- animacion: mezcla-expertos -->
<img alt="Five tokens arrive at a router that scores four expert networks. Each token is sent only to the best ones and their answers are combined." src="../../docs/animaciones/gif/mezcla-expertos.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/10-arquitecturas-modernas.html#animacion)
<!-- /animacion -->

### SSM: memory of a fixed size

**State space models**, such as Mamba, go back to the recurrence of [module 3](../03-arquitecturas-clasicas/README.en.md), but a linear one:

$$h_t = a\,h_{t-1} + b\,x_t \qquad y_t = c\,h_t$$

Because it is linear, it can be computed in two ways: step by step when generating, with constant memory, or all at once as a convolution when training. The program checks that both give the same result. Mamba adds that $b$, $c$ and the rate of forgetting depend on what is being read.

### What people build now

Many recent models are **hybrids**: several cheap, linear layers for each full attention layer. The cheap layers read a lot and the full ones search precisely. You will also see sliding-window attention, sparse attention, and transformers that run the same layers in a loop.

## In the code

```bash
python modulos/10-arquitecturas-modernas/modernas.py
```

The whole of RoPE fits in one function of [`modernas.py`](modernas.py):

```python
angulo = pos[..., None] * base ** (-np.arange(0, d, 2) / d)
c, s = np.cos(angulo), np.sin(angulo)
a, b = x[..., 0::2], x[..., 1::2]
y[..., 0::2], y[..., 1::2] = a * c - b * s, a * s + b * c
```

The affinity between positions 3 and 7 is +1.618. Between 103 and 107, the same. Between 3 and 57 it is different.

| Memory for 100,000 tokens (32 layers) | GB |
|---|---|
| One key and one value per head (32) | 52.4 |
| Grouped (8) | 13.1 |
| A single one for all | 1.6 |

<!-- laboratorio: memoria-kv -->
**Lab.** [Fill an 80 GB GPU and count how many conversations fit](https://xfloki.github.io/ia-desde-dentro/en/modulos/10-arquitecturas-modernas.html#laboratorio)
<!-- /laboratorio -->

The lab uses the same arithmetic with the published shape of Llama 3: 32 layers, 32 heads and 8 key-value groups in the 8-billion-parameter model, and 80 layers, 64 heads and 8 groups in the 70-billion one. It does not count the working memory of each step, so in practice slightly fewer fit.

| Function with four behaviours | Parameters | Active | Error |
|---|---|---|---|
| Dense network | 37 | 37 | 0.171 |
| Mixture of four experts | 156 | 45 | 0.032 |

Look at which expert is chosen along the axis: `2222222222222222 1111111111111111 1 0000…`. They have divided up the territory by themselves, and one of the four has been left with no work. This happens at large scale too.

## Where it fails

**A long window is not long attention.** That 100,000 tokens fit does not mean it uses them well. In many models, what is in the middle is remembered worse than what is at the beginning and the end.

**MoE saves computation, not memory.** Idle experts have to be loaded too.

**Fixed memory forgets.** A state of constant size cannot hold a text of arbitrary length. That is why purely recurrent models struggle when they have to copy an exact piece of data from far back, and why hybrids are winning.

**Comparisons mislead.** A new model usually changes its architecture, data and recipe at the same time. It is hard to know which of the three made it better.

## Exercises

1. Replace the learned positions of [module 7](../07-transformer/README.en.md) with RoPE. How many parameters do you save?

   <details><summary>Hint</summary>

   You rotate `q` and `k` inside `AutoAtencion`, not the embedding. With the `minia` engine you will have to write the rotation using `Tensor` operations.

   </details>

2. Remove the balancing term from the MoE (`+ reparto.mean() * 0.05`). How many experts survive?

   <details><summary>Hint</summary>

   Try several seeds. When one expert gets slightly ahead it receives more examples, improves more, and receives even more.

   </details>

3. How long does an SSM remember? Set `a = 0.9` and see how much of an input is left after 50 steps. And with 0.99?

   <details><summary>Hint</summary>

   What is left is `a ** 50`. The value of `a` decides how long the memory lasts, which is why many different ones are used at once.

   </details>

## Further reading

- [RoFormer: Enhanced Transformer with Rotary Position Embedding](https://arxiv.org/abs/2104.09864) (Su et al., 2021). RoPE.
- [GQA](https://arxiv.org/abs/2305.13245) (Ainslie et al., 2023). Grouped-query attention.
- [Outrageously Large Neural Networks](https://arxiv.org/abs/1701.06538) (Shazeer et al., 2017). The modern mixture of experts.
- [Mamba](https://arxiv.org/abs/2312.00752) (Gu and Dao, 2023). The state space model that brought recurrence back into the debate.
