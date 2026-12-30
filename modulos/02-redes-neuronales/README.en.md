# 02 · Neural networks

How does each weight in a network know which way to move? Through the chain rule, applied from back to front.

It helps to have read [Learning from data](../01-aprender-de-datos/README.en.md) and the guide [Classifying](../../guias/clasificar.en.md) first.

## The idea

Two intertwined spirals, one of blue points and one of red points. No straight line separates them: the one the program finds is right 69% of the time. A small neural network reaches 100%, because it can **bend space** until the spirals end up on different sides.

A neuron does very little: it multiplies each input by a weight, adds them up, and passes the result through a curved function. The interesting part is stacking them. The first layer draws straight edges, the second combines them into curves, and the next one combines curves.

<!-- pregunta: apuesta -->
**You stack ten layers but remove the curved function between them. What do you get?**

- **A.** A deeper network, slightly less accurate
- **B.** The same as with a single layer
- **C.** A network that cannot be trained

<details><summary>Answer</summary>

**B.** Multiplying by one matrix and then by another is the same as multiplying by a single one. Without the curved function (the activation), ten layers are worth one, and you are back to a straight line.

</details>
<!-- /pregunta -->

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/02-perceptron-multicapa-oscuro.svg">
  <img alt="A network with two inputs, two hidden layers of four neurons and one output. Each neuron is connected to all those in the next layer. The number of neurons is just an example." src="../../docs/en/diagramas/02-perceptron-multicapa-claro.svg" width="640">
</picture>

Each layer computes

$$h = \sigma(x\,W + b)$$

where $x$ is the input, $W$ the weight matrix, $b$ the bias and $\sigma$ the **activation**, for example $\tanh$ or ReLU, which lets positive values through and turns negative ones into zero.

### Sharing out the blame

The network gets it wrong, and there are thousands of weights. How much is each one to blame? **Backpropagation** works it out in a single backward pass. If the loss depends on $s$ and $s$ depends on $w$, the derivatives multiply:

$$\frac{\partial L}{\partial w} = \frac{\partial L}{\partial s}\cdot\frac{\partial s}{\partial w}$$

It is clearer with numbers. Each node only needs to know two things: what gradient reaches it, and how its output depends on its inputs.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/02-retropropagacion-oscuro.svg">
  <img alt="Computation graph with w=0.5, x=2 and b=1. Forward: the product gives 1, the sum 2 and the loss (s−5)² gives 9. Backward: the gradient of s is −6, of b −6, of w −12 and of x −3." src="../../docs/en/diagramas/02-retropropagacion-claro.svg" width="640">
</picture>

<!-- animacion: retropropagacion -->
<img alt="A network of five neurons computes its output going forward, the error travels back and is shared out along the connections, and the weights are corrected." src="../../docs/animaciones/gif/retropropagacion.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/02-redes-neuronales.html#animacion)
<!-- /animacion -->

The beauty of it is the price. Computing the gradient of **all** the weights costs roughly the same as a couple of forward passes, whether there are a thousand or a billion.

<!-- laboratorio: red -->
**Lab.** [Train a network and watch it bend the plane](https://xfloki.github.io/ia-desde-dentro/en/modulos/02-redes-neuronales.html#laboratorio)
<!-- /laboratorio -->

### Measuring the error and taking the step

For classification, the usual loss is **cross-entropy**: $L = -\log p$, where $p$ is the probability the model gave to the correct answer. If it gave 90%, the loss is 0.1. If it gave 1%, it is 4.6. Being very sure and wrong is expensive.

With the gradient in hand, you still have to decide how far each weight moves. Plain gradient descent uses the same step for all of them. **Adam** keeps two running figures for each weight: the average of its recent gradients, which provides momentum, and the average of their squares, which says how large they tend to be. It divides the first by the square root of the second, so a weight with tiny gradients moves at a similar pace to the rest. It is ten lines in [`capas.py`](../../minia/capas.py), and almost every module uses it.

## In the code

```bash
python modulos/02-redes-neuronales/red.py
```

The whole repository trains on its own engine, [`minia/tensor.py`](../../minia/tensor.py), about 200 lines long. It is a small version of what PyTorch or JAX do: each operation remembers where it came from and how to pass the gradient back. This is multiplication:

```python
def __mul__(self, otro):
    otro = a_tensor(otro)

    def repartir(g):
        self._sumar_grad(g * otro.datos)
        otro._sumar_grad(g * self.datos)

    return self._nuevo(self.datos * otro.datos, (self, otro), repartir)
```

The `backward()` method sorts the operations from last to first and calls `repartir` ("share out") on each one.

How do you know the engine is not lying? You nudge each number slightly, see how much the loss changes, and compare that with the computed gradient. The largest difference is 0.0009, which is what you would expect with 32-bit numbers. If you ever write a new operation, do this check before anything else.

| Model | Accuracy on new points |
|---|---|
| No hidden layers | 69% |
| Two layers of 32 neurons | 100% |

The program finishes by drawing the boundary the network has learned in the terminal.

## Where it fails

**The gradient vanishes or explodes.** When you multiply many derivatives in a row, the result tends towards zero or infinity. That is why deep networks use ReLU, initial weights of a controlled size, normalisation and residual connections. You will see them all together in [module 07](../07-transformer/README.en.md).

**The starting point matters.** If all the weights start out equal, all the neurons in a layer receive the same gradient and never become different. You have to start with random numbers.

**It does not know that it does not know.** Far from the training points, the network can answer just as confidently, or more so. Look at the corners of the drawing: there was never any data there, and it still picks a colour.

**It can memorise anything.** A large network will even learn labels assigned at random. A falling training loss proves nothing on its own.

## Exercises

1. Add the sine operation to `Tensor`, with its gradient, and check it with `comprobar_gradiente`.

   <details><summary>Hint</summary>

   The derivative of sine is cosine. Copy the structure of `exp` or `tanh`.

   </details>

2. What is the smallest network that separates the spirals? Try one layer of 2, 3, 4 and 8 neurons, and two layers of 3.

   <details><summary>Hint</summary>

   Count parameters with `n_parametros()`. Compare networks of similar size and different depth, and repeat with several seeds before drawing conclusions.

   </details>

3. Replace Adam with plain gradient descent. How many more steps do you need?

   <details><summary>Hint</summary>

   To remove it, just use `p.datos -= lr * p.grad` for each parameter, and then set `p.grad = None`. You will have to search for the learning rate again.

   </details>

## Further reading

- [Learning representations by back-propagating errors](https://doi.org/10.1038/323533a0) (Rumelhart, Hinton and Williams, 1986). The paper that made backpropagation popular. It is four pages long.
- [Understanding deep learning requires rethinking generalization](https://arxiv.org/abs/1611.03530) (Zhang et al., 2016). The experiment with random labels.
- [Adam: A Method for Stochastic Optimization](https://arxiv.org/abs/1412.6980) (Kingma and Ba, 2014). The optimiser used by almost every module in this course.
