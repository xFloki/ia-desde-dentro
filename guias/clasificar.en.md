# Classifying

Where do the percentages come from when a network says "cat, 87%"? From giving each option a score and sharing out 100% among them all. It goes well after [Learning from data](../modulos/01-aprender-de-datos/README.en.md) and before [Neural networks](../modulos/02-redes-neuronales/README.en.md).

## The idea

In module 1 the model gave a number: the price of a flat. Often you do not want a number but a choice. Is this email spam? Which digit did you write? Is it a cat or a rabbit? That is **classifying**.

You have a piece of fruit and can only measure its width and its length. Is it a lemon, a mandarin or an orange? A lemon is usually long; a mandarin, squat; an orange, big and round. Nobody tells the program that. It sees 300 pieces of fruit with their names and finds it by itself.

<!-- pregunta: apuesta -->
**The program has only seen lemons, mandarins and oranges. You give it an egg. What does it say?**

- **A.** "I don't know"
- **B.** 33% for each fruit
- **C.** That it is a lemon, fairly sure

<details><summary>Answer</summary>

**C.** Lemon, with 88%. It is long and small, and of the three options that is the one that fits best. "None" is not on the list.

</details>
<!-- /pregunta -->

## How it works

### First, scores

The model gives each fruit a score. Each score is a sum, like the line in module 1, but with two measurements:

$$z = w_1 \cdot \text{width} + w_2 \cdot \text{length} + b$$

Each fruit has its own $w_1$, $w_2$ and $b$. That is nine numbers in all. In the lemon's, width subtracts and length adds, because a lemon is narrow and long.

A score can be any number, negative ones too. On its own it does not say much. What matters is how far ahead of the others it is.

### Then, percentages

The **softmax** turns the scores into percentages. First it makes every number positive with the exponential, and then it divides each one by the sum of them all:

$$p_k = \frac{e^{z_k}}{\sum_j e^{z_j}}$$

Here $z_k$ is the score of option $k$, and the sum below runs over all the options. With the scores of a fruit that is halfway between:

| | Lemon | Mandarin | Orange |
|---|---|---|---|
| Score | 0.0 | −0.9 | 0.9 |
| Percentage | 25% | 10% | 65% |

Two things follow from this, and they explain a lot. The percentages **always add up to 100**, so somebody always wins. And the exponential exaggerates: a lead of three points in the score already means winning by twenty to one.

<!-- laboratorio: frutas -->
**Lab.** [Change the fruit and watch how the percentages are shared out](https://xfloki.github.io/ia-desde-dentro/en/guias/clasificar.html#laboratorio)
<!-- /laboratorio -->

### How it learns

Just like the line: it predicts, measures its mistake and corrects. The measure of the mistake is $-\log p$, where $p$ is the percentage it gave to the right answer. If it gave it almost everything, the mistake is almost zero. If it gave it very little, it is enormous.

The gradient turns out very simple: **what it said minus what it should have said**. If it gave lemon 25% and it was a lemon, 75% was missing, and the lemon's sums move towards that fruit.

This model is called **logistic regression**. A neural network that classifies ends the same way: its first layers look for what to pay attention to, and the last one is exactly this. The one that [guesses your drawing](../proyectos/adivina-mi-dibujo/README.en.md) gives fifty scores instead of three.

### Another way: changing your mind with each clue

You can also classify without a gradient, by counting. You start with what you believed before, and each clue changes it. This is **Bayes' rule**: multiply what you believed by how well the clue fits, and share it out so that it adds up to 100.

You are handed a fruit with your eyes closed. Suppose nine out of ten lemons are long, but only three out of ten oranges and one mandarin in twenty. And that nine out of ten oranges smell of orange, half of the mandarins and one lemon in ten:

| Clue | Lemon | Mandarin | Orange |
|---|---|---|---|
| None | 33% | 33% | 33% |
| It is long | 72% | 4% | 24% |
| And it smells of orange | 23% | 6% | 70% |

The second clue turns the first one round. This is how [Guess your animal](../proyectos/adivina-tu-animal/README.en.md) works, with each of your answers, and [Guess the language](../proyectos/adivina-el-idioma/README.en.md), with each piece of a word.

## In the code

```bash
python guias/clasificar.py
```

The whole program is in [`clasificar.py`](clasificar.py). Learning takes four lines:

```python
for _ in range(pasos):
    error = porcentajes(z @ self.W + self.b) - correcta
    self.W -= lr * z.T @ error / len(x)
    self.b -= lr * error.mean(0)
```

With 600 new pieces of fruit it is right 94.8% of the time. But that number hides the most useful part, which is **what it mixes up**. To see it, you make a table with what each one was and what the model said, the **confusion matrix**:

| It was | Said lemon | Said mandarin | Said orange |
|---|---|---|---|
| Lemon | 188 | 5 | 7 |
| Mandarin | 6 | 192 | 2 |
| Orange | 3 | 8 | 189 |

The diagonal holds the right answers. Off it you can see which pairs give it trouble. In the drawing network, that same table says it mixes up cat with rabbit and moon with banana.

## Where it fails

**It always picks something.** It shares out 100% among what it knows. For it to be able to say "none", you have to teach it examples of "none" too.

**A high percentage is not a guarantee.** It gives a 15 × 22 cm melon 100% orange. It has never seen anything like it, but it lies very far out in the direction of the oranges and the score shoots up. The 100% means "of these three, this one", not "I am sure that is what it is".

**Asking for a minimum helps, and is not enough.** If it only answers when it goes above 80%, it replies to 86% of the fruit and is right 98.8% of the time. A person looks at the doubtful ones. The egg and the melon still get through.

**Being right a lot can be worth nothing.** If only one fruit in a hundred is a mandarin, whoever never says "mandarin" is right 99% of the time. Look at the table, not just the total. It continues in [module 20](../modulos/20-evaluacion/README.en.md) and in the case of [the guard that never speaks up](../casos/fraude/README.en.md).

**It only separates with straight lines.** With three clumps of points that is enough. For more tangled shapes you need a network, and that is what comes in [module 2](../modulos/02-redes-neuronales/README.en.md).

## Exercises

1. Add a fourth fruit, the grapefruit, of about 10 × 9 cm. What does it say about the melon now?

   <details><summary>Hint</summary>

   Change `FRUTAS` (fruits) and `CENTROS` (centres), and the threes in the program to the number of fruits. The melon will still be something, with great confidence.

   </details>

2. Raise `VARIA` (how much they vary) to 1.2 so that the fruits look more alike. Does only the accuracy drop, or the confidence too?

   <details><summary>Hint</summary>

   Look at part 3 of the program: how often it goes above 80%. A good classifier doubts more when the problem is harder.

   </details>

3. Teach it to say "none": add as a fourth class a hundred points scattered at random between 2 and 25 cm. What happens to the egg? And to the melon?

   <details><summary>Hint</summary>

   The melon gets fixed, because it lies far from everything. The egg does not: this model only draws straight lines, and "none" surrounds the other fruits. For that you need a network like the one in module 2.

   </details>

## Further reading

- [The regression analysis of binary sequences](https://doi.org/10.1111/j.2517-6161.1958.tb00292.x) (Cox, 1958). One of the papers that shaped logistic regression.
- [On Calibration of Modern Neural Networks](https://arxiv.org/abs/1706.04599) (Guo et al., 2017). Many modern networks give percentages higher than how often they are right, and a simple way to correct it.
