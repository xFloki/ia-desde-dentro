# 03 · Classic architectures

Why do an image and a sentence call for different networks? Because an architecture is a way of telling the network what you already know about the problem.

It helps to have read [Neural networks](../02-redes-neuronales/README.en.md) first.

## The idea

You train a network to tell crosses from squares, but you only show it shapes in the left half of the image. Then you put one on the right. You recognise it without thinking: a cross is a cross wherever it is. The dense network from the previous module does not know that, because each pixel has its own weights, and the ones on the right never saw a cross.

A **convolutional network** uses the same detector across the whole image, so what it learns in one place works everywhere.

<!-- pregunta: apuesta -->
**The dense network has 8,290 parameters and the convolutional one 226. Which one does better on shapes in the area neither saw during training?**

- **A.** The dense one, because it has more capacity
- **B.** The convolutional one
- **C.** Both do equally badly

<details><summary>Answer</summary>

**B.** The convolutional network gets 100% right and the dense one 81%. Having the right structure was worth more than having 36 times as many parameters.

</details>
<!-- /pregunta -->

## How it works

### Images: convolution

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/03-red-convolucional-oscuro.svg">
  <img alt="An image goes through a convolution that produces feature maps, a pooling step that shrinks them and a dense layer that gives the class. The filter looks at a window of three by three pixels." src="../../docs/en/diagramas/03-red-convolucional-claro.svg" width="640">
</picture>

A **filter** is a small template, here 5×5 numbers. It slides over the image, and at each position it measures how closely that patch matches the template:

$$m_{f,c} = \sum_{i,j} x_{f+i,\;c+j}\; w_{i,j}$$

The indices $f$ and $c$ are the row and column of the window, and $w$ holds the filter's weights, which are learned. Several filters give several maps. Each map is then summarised by keeping its maximum, which answers the question "does this appear anywhere?".

<!-- animacion: convolucion -->
<img alt="A three by three filter moves across an image of a seven, multiplies and adds at each position, and builds a map that is then summarised by keeping the maximum values." src="../../docs/animaciones/gif/convolucion.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/03-arquitecturas-clasicas.html#animacion)
<!-- /animacion -->

<!-- laboratorio: convolucion -->
**Lab.** [Run a filter over your own drawing](https://xfloki.github.io/ia-desde-dentro/en/modulos/03-arquitecturas-clasicas.html#laboratorio)
<!-- /laboratorio -->

### Sequences: memory

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/03-red-recurrente-oscuro.svg">
  <img alt="The words the, cat and sleeps go one by one into the same cell. Each cell also receives the previous hidden state and produces the next state and an output." src="../../docs/en/diagramas/03-red-recurrente-claro.svg" width="640">
</picture>

A **recurrent network** reads the sequence one element at a time and carries a memory $h$ that it updates at every step: $h_t = \tanh(x_t\,W + h_{t-1}\,U)$. The same weights work for any length.

The problem is that the memory is completely rewritten at every step. After many steps there is hardly any trace of the beginning. The answer in LSTM and GRU networks is **gates**, numbers between 0 and 1 that the network itself computes. This is the GRU's gate, simplified:

$$h_t = (1 - z_t)\,h_{t-1} + z_t\,\tilde{h}_t$$

With $z_t = 0$ the memory passes through untouched, and so does the gradient.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/03-puerta-recurrente-oscuro.svg">
  <img alt="In a GRU, the gate z, between 0 and 1, weights the previous state by one minus z and the candidate state by z. The sum is the new state. If z is 0, the memory passes through untouched." src="../../docs/en/diagramas/03-puerta-recurrente-claro.svg" width="640">
</picture>

### Compressing: autoencoder

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/03-autoencoder-oscuro.svg">
  <img alt="The input of eight values goes through an encoder down to a code of two values, and a decoder rebuilds it. The loss compares the reconstruction with the input." src="../../docs/en/diagramas/03-autoencoder-claro.svg" width="640">
</picture>

If you force a network to rebuild its input through a very narrow bottleneck, it has to discover what is essential. Here the data is white squares in a 256-pixel image. Two numbers are enough, because a square is fully described by its row and its column. This idea comes back in [embeddings](../05-embeddings/README.en.md) and in [latent diffusion](../17-difusion/README.en.md).

## In the code

```bash
python modulos/03-arquitecturas-clasicas/arquitecturas.py
```

Convolving means cutting out every window and multiplying them all by the same matrix. That is why the convolutional layer in [`arquitecturas.py`](arquitecturas.py) is an ordinary linear layer applied to each crop:

```python
mapas = self.filtro(Tensor(ventanas(x, self.k))).relu()  # (n, posiciones, filtros)
```

| Experiment | Without the right structure | With it |
|---|---|---|
| Shapes in an area never seen | dense, 81% | CNN, 100% |
| Remembering the first symbol after 40 steps | simple recurrent, 45% | gated, 100% |
| Rebuilding 256 pixels from 2 numbers | average image, error 0.057 | autoencoder, error 0.017 |

The simple recurrent network's 45% is, in practice, a coin toss: there are only two possible answers.

## Where it fails

**Structure is also a limit.** The convolutional network in this module summarises with a global maximum, so it knows there is a cross but not where. To locate objects you have to keep the maps.

**Recurrence cannot be parallelised.** Step 100 needs step 99, which needs step 98. With long sequences that wastes GPUs, and it is one of the reasons the [transformer](../07-transformer/README.en.md) displaced it.

**The gate helps, but it does not work miracles.** The whole history has to fit in a vector of fixed size. [Attention](../06-atencion/README.en.md) was invented to remove that bottleneck.

**With lots of data, less structure can win.** Vision transformers do not have convolution built in and, trained on hundreds of millions of images, they match it or beat it.

## Exercises

1. Replace the CNN's global maximum with the average of each map. Is it still as accurate?

   <details><summary>Hint</summary>

   The shape takes up a single window out of 144. Think about how much it weighs in an average and how much in a maximum.

   </details>

2. Lengthen the noise in the memory task from 40 to 150 steps. How far can the gated network hold out?

   <details><summary>Hint</summary>

   Look at the line `self.g.b.datos -= 2.0`. With a more negative value, more of the memory is kept by default.

   </details>

3. Train the autoencoder with a bottleneck of 1 and of 8 numbers. Does it improve from 2 to 8?

   <details><summary>Hint</summary>

   The data only has two degrees of freedom. With one number there is not enough room; with eight there is room to spare, and any improvement you see will come from it being easier to train.

   </details>

## Further reading

- [Gradient-Based Learning Applied to Document Recognition](https://gwern.net/doc/ai/nn/cnn/1998-lecun.pdf) (LeCun et al., 1998). The convolutional network that read cheques.
- [Long Short-Term Memory](https://www.bioinf.jku.at/publications/older/3504.pdf) (Hochreiter and Schmidhuber, 1997). The first gated memory.
- [Deep Residual Learning for Image Recognition](https://arxiv.org/abs/1512.03385) (He et al., 2015). The residual sum that made it possible to go from 20 layers to more than 100.
