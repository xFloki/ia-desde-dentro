# 30 · Time series

How much bread should you bake next Saturday? Predicting the future from the past looks like the most natural problem in machine learning, and it is where it is easiest to fool yourself.

It helps to have read [Learning from data](../01-aprender-de-datos/README.en.md) and [Evaluation](../20-evaluacion/README.en.md) first.

## The idea

A bakery notes down what it sells each day. There is a pattern that repeats: Saturdays sell more than Tuesdays. There is a slower one, because sales rise in summer, and an underlying trend. And on top of it all, noise.

The simplest way to predict next Saturday is to look at last Saturday. It learns nothing and costs nothing. Everything else has to beat that.

<!-- pregunta: apuesta -->
**We try three models on ten bakeries. Which one best predicts the following two weeks?**

- **A.** A neural network that looks at the last 28 days
- **B.** A linear regression on those same 28 days
- **C.** Exponential smoothing, a method from 1960 that fits in five lines

<details><summary>Answer</summary>

**C.** Smoothing makes 13% less error than repeating last week; the regression, 6% less, and the network, 3% less. A three-year series has only about a thousand data points, all very similar to each other. A method that already knows that weeks exist has a head start, and even more so here, because the data was made up with that very shape.

</details>
<!-- /pregunta -->

## How it works

### The minimum rival

An error of 12 loaves means nothing on its own. It is compared with that of the **naive forecast**, the one that repeats the last week:

$$\text{relative error} = \frac{\text{error of the model}}{\text{error of repeating last week}}$$

Below 1, the model adds something. Above it, the model is not needed. In papers you will see **MASE**, which is the same idea with the naive error measured in the past.

### Smoothing

Exponential smoothing keeps two running figures: the level of sales and how much each day of the week weighs. Each new data point corrects them a little:

$$\text{level} \leftarrow \text{level} + \alpha\left(\frac{y}{\text{weight of the day}} - \text{level}\right)$$

$\alpha$ decides how much memory there is. Near 1 it chases every scare. Near 0 it takes a long time to notice that something has changed.

<!-- laboratorio: series -->
**Lab.** [Predict next week and trigger a change](https://xfloki.github.io/ia-desde-dentro/en/modulos/30-series-temporales.html#laboratorio)
<!-- /laboratorio -->

### Testing without looking at the future

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/30-validacion-temporal-oscuro.svg">
  <img alt="Twelve months in three splits. In each split the training window grows: five, seven and nine months. It is followed by a gap of one month and two months of testing. Below, crossed out, a random split that mixes test months in among the training ones." src="../../docs/en/diagramas/30-validacion-temporal-claro.svg" width="640">
</picture>

In the other modules the data is shuffled before the exam is set aside. Here that is cheating: if Tuesday is in the exam and Monday and Wednesday are in the training set, the answer has already been seen. You train on everything before a date, test on what comes after, move the date and repeat.

<!-- animacion: prueba-temporal -->
<img alt="A series over time. The training window moves forward, the next stretch is predicted, the error is measured and it moves forward again. Shuffling the days lets the model see the future." src="../../docs/animaciones/gif/prueba-temporal.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/30-series-temporales.html#animacion)
<!-- /animacion -->

### Saying how wrong you may be

Whoever does the baking does not need just a number, but to know whether it could be double. The simplest way of giving a band is to look at how far off the model was before, and widen it just enough to have been right 80% of the time. It is called **conformal prediction** and works for any model, as long as the future resembles the past it was measured on.

## In the code

```bash
python modulos/30-series-temporales/series.py
```

Everything is in [`series.py`](series.py). Ten made-up bakeries, three years, and twelve exams for each one:

| Model | Relative error |
|---|---|
| The same as yesterday | 2.26 |
| The same as last week | 1.00 |
| Average of the last four weeks | 0.98 |
| Neural network on 28 days | 0.97 |
| Linear regression on 28 days | 0.94 |
| **Exponential smoothing** | **0.87** |

Let us try one more, which predicts each day with the average of the four nearest known days, corrected for the day of the week. Tested in two ways, it looks like two different models:

| Split | Relative error |
|---|---|
| Shuffling the days | 0.64 |
| By date | 0.86 |

The first figure would make it the best of all, by a long way. It is the one you would see on your computer. When the days are shuffled, it almost always knows the day before and the day after, so it is not predicting: it is filling in gaps. In the bakery the day after does not exist, and it ends up level with smoothing.

The bands are checked like everything else. With smoothing, ±10.3% of average sales was enough to promise 80%, and it was right on 77% of the days. It falls slightly short: the future was not exactly like the past it was computed from.

## Where it fails

**Nobody sees coming what has never happened.** Another bakery opens across the street and sales drop by 35%:

| Prediction error | The same day | One week later | Four weeks later |
|---|---|---|---|
| Repeating last week | 58% | **10%** | 10% |
| Exponential smoothing | **57%** | 19% | **6%** |
| Linear regression | 59% | 31% | 7% |

At first they all fail. Then the most forgetful one wins, and the one that looks back over the most days takes longest to notice. If your world changes often, watch the error every day ([module 20](../20-evaluacion/README.en.md)).

**Less error is not always more useful.** A model can be right on average and ask for 12.7 loaves, or give amounts per shop that do not add up to the total. In a [study from December 2026](https://arxiv.org/abs/2612.07139), foundation models had half the error of repeating the season and, even so, gave a usable result in 15 to 21% of cases, against 21% for repeating it. Rounding and balancing the totals at the end doubled that.

**Percentage error breaks on zeros.** If a product does not sell every day, dividing by the day's sales gives infinity. Use the relative error.

### What about the giant models?

There are foundation models for time series, trained on millions of them, that predict yours without any retraining: Chronos, TimesFM, TiRex. On average they beat repeating the season. Against a good classic method, it depends: on some [weekly retail sales](https://arxiv.org/abs/2612.08361), the best of both kinds ended up level. What changes is the convenience, because with thousands of series you do not have to tune each one.

None of them is tested here: they have to be downloaded, and they take up from a few dozen to hundreds of megabytes. The numbers come from those studies, not from us.

## Exercises

1. Change `a` and `c` in `suavizado` and plot the relative error for each value. Is the best one the same when there is a sudden change?

   <details><summary>Hint</summary>

   When the world is calm, a long memory pays off. Try 0.05 and 0.5 in the table for the change.

   </details>

2. Take the average of smoothing and linear regression. Does it beat both?

   <details><summary>Hint</summary>

   Mixing helps when the models make different mistakes and are about equally accurate. Here it gives 0.89: better than the regression, but not than smoothing.

   </details>

3. Give the regression a piece of data that is known in advance: which day of the week each of the days it predicts is.

   <details><summary>Hint</summary>

   Seven columns with zeros and a single one. The error drops to 0.86 and catches up with smoothing. The calendar, public holidays and special offers are the part of the future you do know.

   </details>

## Further reading

- [Forecasting: Principles and Practice](https://otexts.com/fpp3/) (Hyndman and Athanasopoulos, 3rd edition). An open book, and the best place to start.
- [Are Transformers Effective for Time Series Forecasting?](https://arxiv.org/abs/2205.13504) (Zeng et al., 2022). A linear layer beats the transformers of its day.
- [A Time Series is Worth 64 Words](https://arxiv.org/abs/2211.14730) (Nie et al., 2022). Cutting the series into patches, like an image.
- [Chronos-2](https://arxiv.org/abs/2510.15821) (Ansari et al., 2025). A model that predicts series it has not seen.
- [It's TIME](https://arxiv.org/abs/2602.12147) (Qiao et al., 2026). An exam with new data, so that nobody knows it by heart.
