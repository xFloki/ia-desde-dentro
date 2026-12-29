# 26 · Pretraining and scale

Where does a large model come from? From cleaning an enormous amount of text, sharing out a budget well, and getting thousands of machines to work together.

It helps to have read [Transformer](../07-transformer/README.en.md) first.

## The idea

The GPT in this course learned from one book, in a quarter of an hour, on an ordinary processor. A large model does the same with trillions of words and thousands of GPUs for weeks. The code that learns is almost the same. What changes is that a wrong decision costs millions and cannot be repeated.

Hence this field's obsession: **predicting** on a small scale what will happen on a large one. And it turns out you can, because the error falls with size along very regular curves.

<!-- pregunta: apuesta -->
**You have a fixed compute budget. What do you spend it on?**

- **A.** The largest model that fits
- **B.** As much data as possible, with a small model
- **C.** Growing both at once

<details><summary>Answer</summary>

**C.** A huge model with little data turns out worse than a medium one that is well fed. In the experiment below, spending everything on size leaves an error two to four times larger than the best split.

</details>
<!-- /pregunta -->

## How it works

### Data first

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/26-preparar-los-datos-oscuro.svg">
  <img alt="Web pages go through text extraction, quality and language filters, removal of duplicates and tokenization before they reach pretraining." src="../../docs/en/diagramas/26-preparar-los-datos-claro.svg" width="640">
</picture>

The web is full of menus, advertising and copies. Before training, anything that does not look like real text is filtered out, languages are separated, and **duplicates** are removed. That last step matters more than it seems: repeated text gets memorised, wastes compute and contaminates the exams.

Comparing every document with all the others is impossible. **MinHash** sums each one up in a few hundred numbers, chosen so that the fraction that match estimates the similarity. After that, you only compare the ones that already share some group.

### Splitting the compute

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/26-repartir-el-computo-oscuro.svg">
  <img alt="Schematic curve of the error against model size with a fixed compute budget. With few parameters the model falls short; with too many, there is no compute for enough data. The minimum lies between the two extremes." src="../../docs/en/diagramas/26-repartir-el-computo-claro.svg" width="640">
</picture>

<!-- animacion: escala -->
<img alt="A bar of fixed length is split between parameters and data. The error curve is high at both ends and has its minimum in the middle. With a larger budget, the minimum drops and moves towards larger models." src="../../docs/animaciones/gif/escala.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/26-preentrenamiento-y-escala.html#animacion)
<!-- /animacion -->

**Scaling laws** say that the loss falls as a power of the compute $C$:

$$L(C) \approx L_\infty + a\,C^{-b}$$

Here $L_\infty$ is what cannot be brought down, because language itself is partly unpredictable, and $a$ and $b$ are fitted with small models. The work known as *Chinchilla* concluded in 2022 that model and data should grow together, with about 20 tokens per parameter. Today many models are trained on considerably more, because a small, heavily trained one is cheaper to **use**.

### Splitting the work

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/26-paralelismo-oscuro.svg">
  <img alt="Data parallelism: each GPU has the whole model and sees different data. Pipeline parallelism: each GPU has some layers and passes the result on to the next. Tensor parallelism: each layer is split among the GPUs." src="../../docs/en/diagramas/26-paralelismo-claro.svg" width="640">
</picture>

No large model fits on one GPU, and training it on one would take decades or centuries. Three ways of splitting are combined: by data, by layers, and by pieces of each layer. A good part of the engineering consists of keeping the machines from spending their time waiting for each other.

## In the code

```bash
python modulos/26-preentrenamiento-y-escala/escala.py
python modulos/26-preentrenamiento-y-escala/limpiar_datos.py
```

[`limpiar_datos.py`](limpiar_datos.py) hides 40 retouched copies and some rubbish among 300 paragraphs of *Don Quixote*. There are 57,630 possible pairs. It compares 40 and finds all 40. The signature of each document is one line:

```python
return ((self.a * x + self.b) % PRIMO).min(1)
```

[`escala.py`](escala.py) splits a budget between number of parameters and number of data points on a simple problem:

| Budget | Best number of parameters | Data | Error | Error if it all goes on size |
|---|---|---|---|---|
| 10,000 | 31 | 322 | 0.36 | 0.96 |
| 30,000 | 46 | 652 | 0.27 | 0.72 |
| 100,000 | 133 | 751 | 0.20 | 0.70 |
| 300,000 | 148 | 2,027 | 0.14 | 0.58 |

The ideal size grows roughly with the square root of the budget: parameters and data, side by side.

The *Don Quixote* GPT has also been trained in five sizes, 1,500 steps each ([`entrenar_escala.py`](entrenar_escala.py), about seven minutes):

| Parameters | Test loss |
|---|---|
| 6,576 | 2.01 |
| 19,296 | 1.80 |
| 31,648 | 1.75 |
| 112,448 | 1.60 |
| 353,184 | 1.57 |

Look at the last jump. With three times the parameters it hardly improves. The most likely reason is that it needs more steps: the model has grown and the training has not. These are five very small points, so they illustrate the idea and prove nothing.

And some rough sums with the 20-token rule, assuming 1,000 GPUs running well:

| Model | Tokens of text | Time |
|---|---|---|
| 1 billion parameters | 20 billion | a few minutes |
| 8 billion | 160 billion | about 5 hours |
| 70 billion | 1.4 trillion | about 17 days |

In practice it takes longer, because of failures, waiting, and because many more tokens are used.

<!-- laboratorio: escala -->
**Lab.** [Train a large model on your budget](https://xfloki.github.io/ia-desde-dentro/en/modulos/26-preentrenamiento-y-escala.html#laboratorio)
<!-- /laboratorio -->

The lab uses the constants from Besiroglu et al. The price and the power draw are round assumptions: €2.50 per GPU per hour, and 1,000 watts per GPU including the rest of the machine.

## Where it fails

**Curves do not predict skills.** You know how far the loss will fall, not whether it will learn to add or to program.

**Extrapolating is betting.** A line fitted to five small points can bend when you multiply by a thousand. Look at the table above.

**Data runs out, and it belongs to someone.** Good text is limited, and training on protected works is before the courts in half the world. Text generated by other models helps if it is well filtered, and impoverishes if it is used blindly.

**Energy.** Training uses a lot, and using the model for years can use more. The figures are in the guide on [impact and regulation](../../guias/impacto-y-regulacion.en.md).

## Exercises

1. In `escala.py`, make the cost grow with the square of the parameters: `d = int(30 * presupuesto / n**2)`. Which way does the ideal split move?

   <details><summary>Hint</summary>

   Large models are left with far less data, so the optimum moves towards smaller models with more data per parameter. Skip the sizes where `d` is less than `n`.

   </details>

2. Lower the number of MinHash bands from 32 to 8. How many duplicates get away?

   <details><summary>Hint</summary>

   With few bands, each one is longer and less likely to match in full. Look at the minimum similarity needed to be a candidate.

   </details>

3. Train the 353,184-parameter model for 4,500 steps. Does it return to the curve?

   <details><summary>Hint</summary>

   It takes about ten minutes. Compare it with the 1.40 of the model on the website, which had 5,000 steps and more context.

   </details>

## Further reading

- [Scaling Laws for Neural Language Models](https://arxiv.org/abs/2001.08361) (Kaplan et al., 2020). The first curves.
- [Training Compute-Optimal Large Language Models](https://arxiv.org/abs/2203.15556) (Hoffmann et al., 2022). Chinchilla.
- [Chinchilla Scaling: A Replication Attempt](https://arxiv.org/abs/2404.10102) (Besiroglu et al., 2024). Redoes the previous paper's sums and corrects its constants. The animation uses these.
- [The FineWeb Datasets](https://arxiv.org/abs/2406.17557) (Penedo et al., 2024). How the web is cleaned, with every decision measured.
- [Deduplicating Training Data Makes Language Models Better](https://arxiv.org/abs/2107.06499) (Lee et al., 2021). Why copies matter.
