# 21 · Efficient inference

Where does the time go when generating, and how do you get it back? Almost all of it goes on repeating work and moving memory. Both can be fixed.

It helps to have read [Transformer](../07-transformer/README.en.md) and [Text generation](../08-generacion/README.en.md) first.

## The idea

To write letter number 100, the model looks at the previous 99. For the 101st it looks at 100, of which 99 are the same as before. If it stores nothing, it is rereading the whole text for every letter.

Training a model is done once. Using it, millions of times. That is why a good part of the ingenuity of recent years is here: getting **the same text**, letter for letter, in a fraction of the time.

<!-- pregunta: apuesta -->
**A small model writes a draft and the large one corrects it. How does the text compare with the large one's alone?**

- **A.** Worse, in exchange for speed
- **B.** Identical
- **C.** Better, because there are two of them

<details><summary>Answer</summary>

**B.** Identical, if the most likely letter is always chosen. The large model checks each letter and discards the first one it would not have chosen. If there is also a draw, the text may be different, but the probabilities are exactly those of the large model. In the test below it takes 22 passes instead of 76 for exactly the same text.

</details>
<!-- /pregunta -->

## How it works

An answer has two phases. First the model reads the whole prompt at once (*prefill*), which determines how long the first word takes to appear. Then it generates one at a time (*decoding*), which sets the pace. Each trick improves one of the two.

### KV cache

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/21-cache-kv-oscuro.svg">
  <img alt="Generating four tokens without a cache recomputes all the previous ones at each step, ten computations. With a cache only the new one is computed, four computations, and the rest is read from memory." src="../../docs/en/diagramas/21-cache-kv-claro.svg" width="640">
</picture>

The attention's keys and values do not change for what has already been read. They are stored, and at each step only the new part is computed. In exchange this takes up memory, and with long contexts it can take up more than the model itself.

<!-- animacion: cache-kv -->
<img alt="A staircase of squares shows the work of generating each token. Without a cache everything is recomputed at each step; with a cache only the new square is computed." src="../../docs/animaciones/gif/cache-kv.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/21-inferencia.html#animacion)
<!-- /animacion -->

### Reusing the beginning

If two requests start the same way, the cache for that part serves both. This is what providers sell as *prompt caching*. The condition is strict: the beginning has to be **identical**. That is why it is best to put the instructions and documents first, and the date or the user's name at the end.

### Quantising

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/21-cuantizacion-oscuro.svg">
  <img alt="Four real weights between minus one and one are rounded to the seven-level grid of symmetric 3-bit quantisation. Each is stored as an integer, and the error is the distance to the step." src="../../docs/en/diagramas/21-cuantizacion-claro.svg" width="640">
</picture>

A weight is usually stored in 16 bits. Rounded to 8 or 4 it takes up half or a quarter of the space, and it also runs faster, because the bottleneck is usually reading memory, not computing.

<!-- laboratorio: memoria -->
**Lab.** [Work out whether a model fits on your machine](https://xfloki.github.io/ia-desde-dentro/en/modulos/21-inferencia.html#laboratorio)
<!-- /laboratorio -->

### Speculative decoding

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/21-decodificacion-especulativa-oscuro.svg">
  <img alt="The small model proposes four tokens. The large one verifies them in a single pass, accepts the first three, rejects the fourth and replaces it with its own. Four tokens are gained with one pass of the large model." src="../../docs/en/diagramas/21-decodificacion-especulativa-claro.svg" width="640">
</picture>

A small model proposes several letters. The large one checks them **all in a single pass**, which costs it almost the same as one letter. They are accepted up to the first mistake.

When there is also a draw, checking is not so simple. The proposal $x$ is accepted with probability

$$\min\left(1, \frac{p(x)}{q(x)}\right)$$

where $p$ is the probability the large model gives it and $q$ the small one's. If it is rejected, a new one is drawn from what is missing, $\max(p - q, 0)$, rescaled so that it adds up to 1, and the rest of the draft is discarded. That way the result follows exactly the large model's distribution.

### Many requests at once

A server deals with a lot of people. Grouping requests makes good use of the GPU, and **continuous batching** does not wait for the group to finish: as soon as one answer ends, another takes its place.

## In the code

```bash
python modulos/21-inferencia/inferencia.py
```

All of it with the *Don Quixote* GPT ([`inferencia.py`](inferencia.py)). The core of the cache is two concatenations:

```python
if self.K[i] is not None:
    k = np.concatenate([self.K[i], k], 1)
    v = np.concatenate([self.V[i], v], 1)
```

| Version | Time per letter | Text |
|---|---|---|
| Without a cache | 1.48 ms | …no se le había de descar en el cura… |
| With a cache | 0.46 ms | the same |

Times vary with the machine. The ratio grows with the length of the text.

| Bits per weight | Size | Loss on new text |
|---|---|---|
| 32 | 1,392 KB | 1.406 |
| 8 | 348 KB | 1.406 |
| 4 | 174 KB | 1.528 |
| 3 | 130 KB | 2.221 |
| 2 | 87 KB | 5.849 |

With 8 bits you cannot tell. With 4 you can, slightly, and below that it breaks. The really good methods, such as GPTQ or AWQ, cope with 4 bits better than this simple rounding.

To generate 76 letters with a draft model that only looks at the last four:

| Letters proposed | Passes of the large model | Same text? |
|---|---|---|
| 0 | 76 | reference |
| 2 | 30 | yes |
| 4 | 22 | yes |
| 6 | 20 | yes |

And the check of the draw. The large model wants the proportions 0.50 · 0.30 · 0.15 · 0.05. If the draft is always accepted you get 0.29 · 0.30 · 0.10 · 0.30, which are the small model's. With the exact rule you get 0.51 · 0.30 · 0.15 · 0.05.

To serve models, people use vLLM or SGLang on GPUs, and llama.cpp or Ollama on an ordinary computer.

## Where it fails

**Memory rules.** The limit on simultaneous users is usually not computation, but how many caches fit.

**The beginning that changes slightly.** A date with seconds on the first line invalidates the whole prefix cache. It is a very common mistake, and a very expensive one.

**A bad draft gets in the way.** If the small model is hardly ever right, you pay for its proposals for nothing. The gain depends on how predictable the text is.

**Average versus tail.** An average answer time of one second is no comfort to someone waiting ten. Measure the 95th percentile too.

## Exercises

1. Quantise per tensor (a single scale per matrix) instead of per column. How much worse is it with 4 bits?

   <details><summary>Hint</summary>

   In `cuantizar`, change `np.abs(W).max(0, keepdims=True)` to `np.abs(W).max()`. A single extreme value ruins the scale for all of them.

   </details>

2. Measure the time per letter with texts of 10, 40 and 90 letters, with and without a cache. What shape is each curve?

   <details><summary>Hint</summary>

   Without a cache, the work for each letter grows with the length. With a cache it grows much less.

   </details>

3. Use a two-letter draft model and a six-letter one. Which gives more letters per pass?

   <details><summary>Hint</summary>

   With more context it is right more often when it knows the sequence, but there are many it has never seen. A mixture of both works better than either one.

   </details>

## Further reading

- [Efficient Memory Management for LLM Serving with PagedAttention](https://arxiv.org/abs/2309.06180) (Kwon et al., 2023). The idea behind vLLM.
- [Fast Inference from Transformers via Speculative Decoding](https://arxiv.org/abs/2211.17192) (Leviathan et al., 2022). With the proof that the result is exact.
- [GPTQ](https://arxiv.org/abs/2210.17323) (Frantar et al., 2022) and [AWQ](https://arxiv.org/abs/2306.00978) (Lin et al., 2023). Quantising to 4 bits without wrecking the model.
