# 23 · Models that reason

Why does a model answer better if you let it think? Because every word it writes is computation, and the ones it has already written serve as scratch paper.

It helps to have read [Prompting](../11-prompting/README.en.md) and [Reinforcement learning](../19-refuerzo/README.en.md) first.

## The idea

Add these up in your head in one go: 8, 6, 5, 2, 3, 0. Now do it out loud: "8, 14, 19, 21, 24, 24". The second way does not require you to be cleverer. It lets you lean on the previous result.

The same goes for a network. Answering in one go forces it to solve everything in a fixed number of layers. Writing the steps lets it use those layers many times, once per step.

<!-- pregunta: apuesta -->
**Two networks of similar size learn to add six digits and give the last digit of the result. One answers in one go and the other writes the steps. With 30,000 examples, how often is the one that answers in one go right? Chance would be 10%.**

- **A.** 10%
- **B.** 60%
- **C.** 95%

<details><summary>Answer</summary>

**A.** It learns nothing. The one that writes the steps is right 100% of the time with only 300 examples, and also with lists of 30 digits, which it had never seen.

</details>
<!-- /pregunta -->

## How it works

### Writing the steps

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/23-cadena-de-pasos-oscuro.svg">
  <img alt="Problem: three boxes of twelve eggs, five get broken. Answering in one go, the model says 36, which is wrong. Writing the steps, it computes 3 times 12 equals 36, and 36 minus 5 equals 31, which is correct." src="../../docs/en/diagramas/23-cadena-de-pasos-claro.svg" width="640">
</picture>

<!-- animacion: razonamiento -->
<img alt="A network adds six digits and gives the last digit of the result. In one go it does no better than chance. If it writes each partial result and leans on it, it is always right, although one wrong step ruins all the following ones." src="../../docs/animaciones/gif/razonamiento.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/23-razonamiento.html#animacion)
<!-- /animacion -->

**Chain of thought** breaks a hard problem into easy steps. At first people got it by asking ("think step by step"). Models that reason are trained to do it on their own, and may write thousands of words before answering.

### Trying several times

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/23-mejor-de-n-oscuro.svg">
  <img alt="For the question 17 times 6 the model generates four attempts: 102, 96, 102 and 112. You can vote, and 102 wins because it is repeated, or score each attempt with a verifier. If the model always makes the same mistake, voting makes it worse." src="../../docs/en/diagramas/23-mejor-de-n-claro.svg" width="640">
</picture>

Another way of spending more computation is to generate several answers and keep one. There are two ways of choosing:

- **Voting**: the most repeated one wins. It works if the mistakes are varied.
- **Verifying**: a checker scores each one. It works if the checker is good.

With a perfect verifier, if each attempt is right with probability $p$, the probability that at least one of $n$ independent attempts is right is

$$1 - (1 - p)^n$$

The problem is getting hold of the verifier. In mathematics and programming there is one: you check the result or run the tests. In almost everything else there is not.

<!-- laboratorio: muestras -->
**Lab.** [Compare voting with verifying](https://xfloki.github.io/ia-desde-dentro/en/modulos/23-razonamiento.html#laboratorio)
<!-- /laboratorio -->

### Training to reason

With an automatic verifier you can apply [reinforcement learning](../19-refuerzo/README.en.md): the model writes several solutions, and the ones that reach the right result are reinforced.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/23-grpo-oscuro.svg">
  <img alt="The model generates four answers to a problem. Two are right and receive a reward of 1, and two are wrong and receive 0. The average is 0.5, so the good ones are worth plus 0.5 and are reinforced, and the bad ones minus 0.5 and are weakened." src="../../docs/en/diagramas/23-grpo-claro.svg" width="640">
</picture>

Nobody teaches it how to think. In 2025 DeepSeek showed, with R1-Zero, that a model trained this way ends up writing longer reasoning and going back over it. There is debate about how much of that is due to the training: [another study](https://arxiv.org/abs/2503.20783) found those revisions already in the base model, and that GRPO lengthens the answers because of a bias of its own. Module 19 has the program that does this on a small scale, and also shows what happens if the verifier has a hole in it.

## In the code

```bash
python modulos/23-razonamiento/paso_a_paso.py
python modulos/23-razonamiento/muchas_muestras.py
```

In [`paso_a_paso.py`](paso_a_paso.py) the network that reasons receives the partial result and one digit, and writes the next partial result. The loop is the whole difference:

```python
for t in range(x.shape[1]):  # funciona con listas de cualquier longitud
    p = red(Tensor(np.concatenate([uno_de(p), uno_de(x[:, t])], 1))).datos.argmax(1)
```

| Examples seen | In one go | Step by step |
|---|---|---|
| 300 | 11% | 100% |
| 3,000 | 9% | 100% |
| 30,000 | 10% | 100% |

Two warnings for reading the table properly. The step-by-step one has an advantage, because during training it sees the partial results and the other one sees only the end. And both are trained for the same number of iterations. With far more training the first one could improve. What is being compared is how much it costs to learn each way.

[`muchas_muestras.py`](muchas_muestras.py) simulates thousands of problems of different difficulty:

| Attempts | Perfect verifier | Slightly noisy verifier | Bad verifier | Voting, varied mistakes | Voting, always the same mistake |
|---|---|---|---|---|---|
| 1 | 38% | 38% | 38% | 38% | 38% |
| 4 | 72% | 55% | 44% | 57% | 35% |
| 16 | 93% | 68% | 48% | 75% | 31% |
| 64 | 98% | 77% | 51% | 86% | 30% |

Two lessons. Four attempts with a good verifier are worth almost as much as sixteen with voting. And if the model always falls into the same trap, voting makes the result **worse**.

## Where it fails

**What it writes is not always what it did.** The reasoning may be a justification after the fact. In several studies, models use a hint that they do not mention. Do not take it as a faithful record of the process.

**Thinking costs.** More words mean more time and more money, and for easy questions it usually adds little. Many models let you adjust the effort.

**An early mistake is carried along.** If the second step is wrong, the next twenty are built on top of it. Checking the steps, and not just the end, helps.

**It does not invent knowledge.** Thinking more makes better use of what the model knows. If it does not know a fact, it will reason very elegantly about a made-up one.

## Exercises

1. Make the step-by-step network get each step wrong 2% of the time. How often is it right with 6 digits? And with 30?

   <details><summary>Hint</summary>

   It is the same sum as in [Agents](../15-agentes/README.en.md): 0.98 to the power of the number of steps.

   </details>

2. In `muchas_muestras.py`, combine the two ideas: let each vote weigh according to the noisy verifier's score.

   <details><summary>Hint</summary>

   Add up the scores of the attempts that give the same answer and choose the one with the highest sum. Compare it with the column for noise 1.

   </details>

3. If you have a language model to hand, give it ten logic problems asking only for the answer, and again asking for the steps. How many change?

   <details><summary>Hint</summary>

   Use one without built-in reasoning, or with the effort at its minimum, or you will not see the difference.

   </details>

## Further reading

- [Self-Consistency Improves Chain of Thought Reasoning](https://arxiv.org/abs/2203.11171) (Wang et al., 2022). Voting among several lines of reasoning.
- [Let's Verify Step by Step](https://arxiv.org/abs/2305.20050) (Lightman et al., 2023). Checking each step versus checking only the result.
- [DeepSeek-R1](https://arxiv.org/abs/2501.12948) (2025). Reasoning learned through reinforcement.
- [Reasoning Models Don't Always Say What They Think](https://arxiv.org/abs/2505.05410) (Chen et al., 2025). How far you can trust what they write.
