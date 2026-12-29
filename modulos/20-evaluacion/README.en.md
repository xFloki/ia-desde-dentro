# 20 · Evaluation

How do you know whether a change has improved anything? By measuring with fixed cases, working out how much the measurement wobbles, and being suspicious of whoever gives the marks.

It helps to have read [Learning from data](../01-aprender-de-datos/README.en.md) first.

## The idea

You change your assistant's prompt, try three questions, they come out better, and you publish it. The next day there are complaints: it got better at those three and worse at forty others you did not look at.

Evaluating means having a list of cases ready, with their expected answers, and running all of it on every change. It does not sound like much. It is almost always what separates a prototype from a product.

<!-- pregunta: apuesta -->
**System A gets 71% right and system B 76%, both on the same 200 questions. Is B better?**

- **A.** Yes, by five points
- **B.** You cannot say so from this data
- **C.** No, they are the same

<details><summary>Answer</summary>

**B.** The real difference could be anywhere between −1.5 and +12 points. You have to say "I don't know" and get more cases. With 2,000, the interval is +2.4 to +6.4, and then you can say so.

</details>
<!-- /pregunta -->

## How it works

### Choosing what to measure

A fraud detector that always says "no fraud" is right 99% of the time if only 1% of cases are fraud. **Accuracy** misleads when one class is rare. You have to look at two things:

$$\text{precision} = \frac{\text{frauds detected}}{\text{alarms}} \qquad \text{recall} = \frac{\text{frauds detected}}{\text{frauds there were}}$$

You can hardly ever have both at their maximum. Which one matters more depends on what each mistake costs.

### How much the number wobbles

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/20-intervalos-oscuro.svg">
  <img alt="95 per cent confidence intervals (Wilson) for an accuracy of 80 per cent with 20, 100 and 1000 examples. The more examples, the narrower the interval." src="../../docs/en/diagramas/20-intervalos-claro.svg" width="640">
</picture>

With another 100 questions of the same kind, the result would have been different. The **bootstrap** estimates this without formulas: it redraws your cases thousands of times, with repetition, and looks at the range the average moves in.

<!-- animacion: evaluacion -->
<img alt="Two models sit the same exam. The exam is repeated with redrawn questions, and the difference between the marks forms a histogram that says whether the advantage is real." src="../../docs/animaciones/gif/evaluacion.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/20-evaluacion.html#animacion)
<!-- /animacion -->

<!-- laboratorio: evaluacion -->
**Lab.** [Find out whether an improvement is real or was luck](https://xfloki.github.io/ia-desde-dentro/en/modulos/20-evaluacion.html#laboratorio)
<!-- /laboratorio -->

### Comparing on the same questions

If you ask both systems the **same** questions and subtract case by case, the noise from some questions being harder than others disappears. It is free and, if both tend to fail on the same questions, it is like having a lot more data.

### A model as judge

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/20-juez-llm-oscuro.svg">
  <img alt="Two answers A and B are presented to the judge in both orders. If the same one wins both times, the verdict stands; if it changes, it counts as a tie." src="../../docs/en/diagramas/20-juez-llm-claro.svg" width="640">
</picture>

For free text there is no exact answer, and another model is often asked to give a mark. It works, with two cautions: automatic judges tend to prefer the answer they read first, and the longest one. You have to ask in both orders and check against people.

For that last part, the percentage of agreement is misleading. If 85% of the answers are good, a judge that passes everything agrees 85% of the time. Cohen's **kappa** discounts the agreement you would get by chance:

$$\kappa = \frac{p_{\text{observed}} - p_{\text{chance}}}{1 - p_{\text{chance}}}$$

It is 1 if they always agree, 0 if they agree as much as chance would, and negative if they agree less.

## In the code

```bash
python modulos/20-evaluacion/evaluacion.py
```

The whole bootstrap is a few lines ([`evaluacion.py`](evaluacion.py)):

```python
medias = valores[rng.integers(0, len(valores), (n, len(valores)))].mean(1)
cola = (1 - confianza) / 2
return tuple(float(q) for q in np.quantile(medias, [cola, 1 - cola]))
```

**Accuracy misleads.** With 1% fraud:

| Detector | Accuracy | Precision | Recall |
|---|---|---|---|
| Always say "no" | 99.0% | 0% | 0% |
| One that works | 97.8% | 27% | 73% |

**Pairing multiplies the data.** How often a real improvement from 76% to 80% is detected:

| Questions | The same for both | Different for each |
|---|---|---|
| 200 | 42% | 14% |
| 500 | 83% | 35% |
| 1,000 | 99% | 55% |

**The judge has its quirks.** Two systems of identical quality, one of them more talkative. A fair result would be 50%:

| How it is asked | A wins |
|---|---|
| A always first | 60% |
| Alternating the order | 44% |
| Alternating and with the same length | 49% |

**The judge that passes everything** agrees with people 84% of the time, with a kappa of 0. A careful one agrees 95% of the time, with a kappa of 0.84.

**The leaked exam.** A model that knows part of the questions by heart scores 67%. With the same questions reworded, 50%.

These experiments use simulated systems and judges, so that the truth can be known. Tools such as promptfoo, Inspect or Ragas help organise real evaluations, but starting with a JSON file and a loop is perfectly respectable.

## Where it fails

**Public exams expire.** As soon as a test becomes famous, its answers end up in the training data. OpenAI stopped publishing results for SWE-bench Verified in 2026 because of that, and because many of the problems it audited were flawed.

**What gets measured gets optimised.** If you reward short answers, they will be short. Always carry some measure that pulls the other way.

**The average hides things.** An overall 90% can be 98% in Spanish and 40% in Catalan. Break the results down by group.

**For an agent, getting it right once is not enough.** If it solves the task in three out of four attempts, the probability of doing it eight times in a row is 10%.

## Exercises

1. How many questions do you need to detect an improvement of a single point, from 80% to 81%?

   <details><summary>Hint</summary>

   Adapt `detectar_mejora`. The number of cases grows with the square: for a difference four times smaller you need about sixteen times more.

   </details>

2. Write 20 cases for something you really use. Include five where the correct answer is "I don't know".

   <details><summary>Hint</summary>

   The best cases come from real failures. Write them down the moment they happen.

   </details>

3. Give the judge a third bias: it prefers answers that resemble its own. Does alternating the order fix it?

   <details><summary>Hint</summary>

   Alternating only cancels position biases. For this one you need a judge from another family, or people.

   </details>

## Further reading

- [Judging LLM-as-a-judge](https://arxiv.org/abs/2306.05685) (Zheng et al., 2023). Measures the biases of automatic judges.
- [Adding Error Bars to Evals](https://arxiv.org/abs/2411.00640) (Miller, 2024). The statistics in this module, applied to language models.
- [Who Validates the Validators?](https://arxiv.org/abs/2404.12272) (Shankar et al., 2024). How to align the judge with people.
- [τ-bench](https://arxiv.org/abs/2406.12045) (Yao et al., 2024). Agents that have to get it right every time, not just once.
