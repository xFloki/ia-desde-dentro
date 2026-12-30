# 01 · Learning from data

What does it mean for a machine to learn? It adjusts a few numbers until its predictions miss by little, even on data it has never seen.

Is this the first thing you read about AI? Go through [Start here](../../guias/empieza-aqui.en.md) first: no formulas, no code.

## The idea

You want to estimate the price of a flat from its size. You could write the rule by hand: "€40,000 fixed plus €3,000 per square metre". Or you can show a program 80 flats that have already been sold and let it find those two numbers itself.

The second option is learning. It takes three pieces: a **model** with adjustable numbers, a **loss** that measures how wrong it is, and a way to **correct** the numbers so that it is less wrong. Those three pieces train the straight line in this module, and also a language model with billions of parameters.

<!-- pregunta: apuesta -->
**A model is almost perfect on the data it learned from. What do you know about it?**

- **A.** That it has understood the problem
- **B.** That it remembers that data, and little else
- **C.** That it is ready to be used

<details><summary>Answer</summary>

**B.** Memorising also gives an error close to zero. To find out whether it has learned, you have to test it on data it has not seen. Further down there is a model with an error of 0.003 on what it saw and nine million on what it did not.

</details>
<!-- /pregunta -->

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/01-bucle-de-aprendizaje-oscuro.svg">
  <img alt="Data goes into the model, which makes a prediction. The loss compares the prediction with the true value, the gradient says how to correct it, and the update changes the model's weights. The cycle repeats." src="../../docs/en/diagramas/01-bucle-de-aprendizaje-claro.svg" width="640">
</picture>

The model is a straight line: $\hat{y} = w\,x + b$. The numbers being adjusted are $w$ (the slope) and $b$ (the height). The loss is the average of the squared errors:

$$L(w, b) = \frac{1}{n}\sum_{i=1}^{n} (w\,x_i + b - y_i)^2$$

Here $n$ is the number of examples, $x_i$ the size of each flat and $y_i$ its real price. Squaring stops an overestimate from cancelling out an underestimate, and punishes big misses heavily.

The **gradient** says in which direction the loss grows if you move each number. To go down, you walk the opposite way:

$$w \leftarrow w - \eta\,\frac{\partial L}{\partial w} \qquad b \leftarrow b - \eta\,\frac{\partial L}{\partial b}$$

The letter $\eta$ is the **learning rate**, the size of the step. It is the setting that ruins the most training runs: too small and you never arrive, too large and every step leaves you further away than the last. One trick to avoid getting stuck in small dips is **momentum**: keeping part of the previous step's movement, like a rolling ball.

<!-- animacion: descenso-gradiente -->
<img alt="A ball rolls down the error curve in steps proportional to the slope, while the error at each step is plotted alongside." src="../../docs/animaciones/gif/descenso-gradiente.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/01-aprender-de-datos.html#animacion)
<!-- /animacion -->

<!-- laboratorio: gradiente -->
**Lab.** [Walk down the mountain by choosing the learning rate](https://xfloki.github.io/ia-desde-dentro/en/modulos/01-aprender-de-datos.html#laboratorio)
<!-- /laboratorio -->

### Getting new data right

The goal is never to do well on the training data. It is to **generalise**. A model that is too simple misses the pattern (underfitting), and one that is too flexible learns the noise as well (overfitting).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/01-sobreajuste-oscuro.svg">
  <img alt="Schematic error curves against model complexity. Training error always goes down; validation error goes down and then back up. The lowest point of the validation curve is the best balance." src="../../docs/en/diagramas/01-sobreajuste-claro.svg" width="640">
</picture>

That is why some data is set aside where the model cannot see it. The **validation** set is used to choose the settings. The **test** set is looked at once, at the end: if you use it to make decisions, it stops being a test.

### Not everything is gradient descent

For tabular data, like a spreadsheet, the first thing worth trying is **boosting**: many small decision trees in a row, where each one learns the error left by the ones before it.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/01-boosting-oscuro.svg">
  <img alt="To predict the value 10, the first tree contributes 7 and 3 is left; the second contributes 2 and 1 is left; the third contributes 0.7 and 0.3 is left. The prediction is the sum: 9.7." src="../../docs/en/diagramas/01-boosting-claro.svg" width="640">
</picture>

And when there are no correct answers to show, **unsupervised** learning looks for structure: k-means groups similar things together, and PCA finds the few directions in which the data really varies.

## In the code

```bash
python modulos/01-aprender-de-datos/regresion.py
python modulos/01-aprender-de-datos/clasico.py
```

The whole training loop fits in four lines ([`regresion.py`](regresion.py)):

```python
for _ in range(pasos):
    historia.append(error_cuadratico(w, b, x, y))
    dw, db = gradiente(w, b, x, y)
    w, b = w - lr * dw, b - lr * db
```

The data was made with the rule 40 + 3·m² plus noise. The program does not know the rule, and finds 46.9 + 2.92·m². This is the error after 200 steps, depending on the learning rate:

| Rate | Initial error | Final error |
|---|---|---|
| 0.001 | 110,148 | 49,950 (stops halfway) |
| 0.1 | 110,148 | 542 |
| 1.05 | 110,148 | 3·10²¹ (blows up) |

Overfitting shows up when you fit polynomials to 15 points. The degree 12 one nails the data and is useless outside it:

| Degree | Training error | Test error |
|---|---|---|
| 1 | 0.068 | 0.238 |
| 3 | 0.026 | 0.081 |
| 5 | 0.026 | 0.057 |
| 12 | 0.003 | 9,000,000 |

[`clasico.py`](clasico.py) predicts rents. The best possible error is about €48, because that is how much noise the data carries. The neural network does not win, and it also gets worse when you add columns that mean nothing:

| Useless columns | One tree | Boosting | Neural network |
|---|---|---|---|
| 0 | €72 | €55 | €61 |
| 10 | €79 | €58 | €99 |
| 40 | €80 | €64 | €140 |

In production nobody writes this by hand: scikit-learn has everything in this module, and XGBoost and LightGBM are the fast versions of boosting.

## Where it fails

**Data lies.** The model learns what is in the examples, biases and gaps included. If it has only seen flats in the city centre, it will give city-centre prices for a village. The guide on [impact and regulation](../../guias/impacto-y-regulacion.en.md) has a measured example.

**Data leakage.** If a column contains the answer in disguise, or if you normalise using the test data too, the result looks magnificent and then collapses in the real world.

**The world changes.** A model trained on prices from three years ago knows nothing about the rise that followed. You have to keep an eye on it after you release it.

**Correlation is not causation.** The model predicts, but it does not tell you what would happen if you changed something.

## Exercises

1. In `regresion.py`, remove the normalisation of the sizes (`x = metros`) and look for a rate that works. Why is it so hard?

   <details><summary>Hint</summary>

   Sizes go from 30 to 150, while the bias is multiplied by 1. The loss becomes a valley that is very narrow in one direction and almost flat in the other. A rate that does not bounce in the first barely moves in the second.

   </details>

2. Fit the degree 12 polynomial with 15, 50 and 500 points. At what point does it stop being dangerous?

   <details><summary>Hint</summary>

   More data is the most reliable cure for overfitting. Watch how the training error and the test error get closer.

   </details>

3. In `Boosting`, raise the number of trees to 1,000 with a rate of 0.1 and record the test error every 50 trees. Does it always keep going down?

   <details><summary>Hint</summary>

   Hold back part of the data for validation and keep the number of trees that does best there. This is called early stopping.

   </details>

## Further reading

- [Why do tree-based models still outperform deep learning on tabular data?](https://arxiv.org/abs/2207.08815) (Grinsztajn et al., 2022). The experiment with useless columns comes from here.
- [XGBoost: A Scalable Tree Boosting System](https://arxiv.org/abs/1603.02754) (Chen and Guestrin, 2016). Boosting turned into a tool.
- [Deep Double Descent](https://arxiv.org/abs/1912.02292) (Nakkiran et al., 2019). What happens when the model is so large that the overfitting curve goes back down.
