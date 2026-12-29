# 31 · Trees and tabular data

What do you use when the data is not text or images, but a spreadsheet? Almost always, yes-or-no questions. Lots of them.

It helps to have read [Learning from data](../01-aprender-de-datos/README.en.md) first.

## The idea

A gym wants to know who is going to cancel. It has a table: visits per month, months as a member, age, how far away they live. Someone who has spent years on the front desk would do it like this: "Do they come more than once a week? Then they'll stay. No? It depends on whether they are new or a veteran."

That is a **decision tree**. The program finds it on its own (it prints it in Spanish; here it is translated):

```text
visits per month ≤ 4.0?
   yes  months as a member ≤ 11.4?
           yes → 8% stay (187 people)
           no  → 30% stay (206 people)
   no   distance ≤ 5.5?
           yes → 87% stay (465 people)
           no  → 61% stay (142 people)
```

There is no need to scale the columns, or to worry about mixing euros with years, or to explain what a weight is. You can read it aloud.

The project [Guess your animal](../../proyectos/adivina-tu-animal/README.en.md) chooses its questions with this same criterion, and on the website you can play against it.

<!-- pregunta: apuesta -->
**We let a tree ask as many questions as it likes, until it gets 100% of the 1,000 training cases right. What happens with 5,000 new cases?**

- **A.** It gets more right than a three-question tree
- **B.** It gets the same number right
- **C.** It gets fewer right than a three-question tree

<details><summary>Answer</summary>

**C.** 75.9%, against 80.4% for the small one. To reach 100% it had to learn exceptions, like someone who left because they moved house. It is pure [overfitting](../01-aprender-de-datos/README.en.md).

</details>
<!-- /pregunta -->

## How it works

### Choosing the question

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/31-arbol-de-decision-oscuro.svg">
  <img alt="Of 200 people, 120 go four times a month or more. Of those, with six months of membership or more, 72 out of 80 stay, 90 per cent; with less, 26 out of 40, 65. Of the 80 who go less often, with twelve months or more 18 out of 30 stay, 60 per cent; with less, 10 out of 50, 20, and the tree predicts that they will leave. Example data." src="../../docs/en/diagramas/31-arbol-de-decision-claro.svg" width="640">
</picture>

The drawing uses 200 example people; the program, a different thousand.

Every cut of every column is tried, and the winner is the one that leaves two groups that are most alike inside. If a group has $n$ cases and their answers add up to $S$, what the cut improves is

$$\frac{S_{left}^2}{n_{left}} + \frac{S_{right}^2}{n_{right}} - \frac{S^2}{n}$$

It sounds like brute force, and it is, but it is enough to sort each column once and keep a running total. Then the same is repeated inside each half, without looking back.

<!-- animacion: arbol -->
<img alt="Points of two classes on a plane. Cuts are tried, the one that separates best is chosen and the process repeats inside each half until an odd point is memorised. The average of many trees smooths the boundary." src="../../docs/animaciones/gif/arbol.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/31-arboles-y-tablas.html#animacion)
<!-- /animacion -->

<!-- laboratorio: arbol -->
**Lab.** [Place some points and see how a tree separates them](https://xfloki.github.io/ia-desde-dentro/en/modulos/31-arboles-y-tablas.html#laboratorio)
<!-- /laboratorio -->

### Two ways of combining many

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/31-bosque-y-potenciacion-oscuro.svg">
  <img alt="On the left, a forest: four independent trees, each with a different sample of the data, vote yes, no, yes and yes, and yes wins. On the right, boosting: the true value is 10; the first tree predicts 7, the second learns the error, 3, and contributes 2, and the third learns the remaining error, 1, and contributes 0.7. The sum is 9.7." src="../../docs/en/diagramas/31-bosque-y-potenciacion-claro.svg" width="640">
</picture>

A single tree is jumpy: change a few cases and a different one comes out. That is fixed by combining many.

**Random forest.** Each tree grows with a different sample of the cases and can only choose among a few columns. Each one is bad in its own way, and on averaging, the quirks cancel out.

**Gradient boosting.** The trees are small and stand in line. The first does what it can. The second learns the error the first one left, and so on. It is gradient descent, but each step is a tree instead of a change in the weights.

## In the code

```bash
python modulos/31-arboles-y-tablas/arboles.py
```

The heart of boosting, in [`arboles.py`](arboles.py), is three lines:

```python
p = 1 / (1 + np.exp(-F))
a = Arbol(self.profundo, 10).ajustar(X, y - p)  # lo que falta por explicar es el gradiente
F += 4 * self.ritmo * a.predecir(X)
```

A thousand made-up members to learn from and another five thousand for the exam:

| Model | Training | Exam | Loss |
|---|---|---|---|
| Logistic regression | 76.0% | 76.7% | 0.504 |
| Tree with 3 questions per person | 81.6% | 80.4% | 0.432 |
| Unlimited tree | 100.0% | 75.9% | 3.332 |
| Two-layer neural network | 84.8% | 80.5% | 0.456 |
| Forest of 100 trees | 96.2% | 83.4% | 0.397 |
| **Boosting, 60 trees** | 86.7% | **83.9%** | **0.385** |

The unlimited tree's loss is enormous because it never hesitates: it always says 0% or 100%, and when it is wrong it pays dearly.

The network is not bad, but here it does not catch up with them: making it smaller does not improve it, and training it more makes it worse. The trees got there first time, in one second and without any data preparation. This data also favours them: it has steps, like real data does, and a network finds steps hard to draw.

## Where it fails

**More trees end up being too many.** In a forest, adding more does no harm. In boosting it does: from a certain point on, it is correcting the noise.

| Trees in line | Training | Exam |
|---|---|---|
| 10 | 0.462 | 0.470 |
| 60 | 0.335 | 0.385 |
| 100 | 0.303 | **0.384** |
| 300 | 0.213 | 0.395 |

The usual thing is to watch a separate group and stop when it no longer improves.

**Column importance misleads.** [It favours the columns with many different values](https://epub.ub.uni-muenchen.de/1858/1/paper_490.pdf), even if they carry no information. The table has a locker number assigned at random. The unlimited tree gives it 7% of the credit, more than going to group classes, which does have an influence. With so many values, there is always some cut that fits by chance. It is more reliable to shuffle the column in new data and see how much worse things get: with the locker, not at all. That is not perfect either: if two columns say almost the same thing, both will look unimportant.

**It cannot extrapolate.** A tree answers with averages of what it has seen. If all its flats cost less than a million, it will never say two.

**Predicting is not understanding the cause.** The fact that people who go to classes stay longer does not mean that forcing people to go will keep anyone. For that you need an experiment.

### With the real tools

Outside a course nobody uses this code, but XGBoost, LightGBM or CatBoost. They do the same thing with years of engineering on top: binned cuts, gaps in the data and several processors. With a new table it is a good first attempt: cheap, fast on any computer and easy to explain.

### Do trees still win?

Until recently, on tables they nearly always won. It is no longer a rule. **Foundation models for tables**, such as TabPFN or TabICL, are transformers trained on a huge number of made-up tables. They read your examples and answer without adjusting a single weight, like a language model's [in-context learning](../11-prompting/README.en.md).

In a [2026 comparison with 142 datasets](https://arxiv.org/abs/2606.30410) they compete very well up to about 100,000 rows, and above that they fall behind. Two other things matter as well: without a graphics card they are much slower, and some, such as TabPFN-3, cannot be used in a company without paying for a licence. With little data, it is worth trying both.

## Exercises

1. Remove the random draw of columns from the forest. Does it get better or worse?

   <details><summary>Hint</summary>

   It is `columnas=None`. If every tree can start with "visits per month", they all start the same way, and averaging identical things is no use.

   </details>

2. Delete 20% of the cells at random. How do you make the tree cope with the gaps?

   <details><summary>Hint</summary>

   Try sending the gaps to the left and then to the right at each cut, and keep whichever gains more. That is what XGBoost does.

   </details>

3. Change the target: predict how many visits they will make instead of whether they stay, using "stays" as one more column. What has to change in boosting?

   <details><summary>Hint</summary>

   The tree already knows how to take averages. The sigmoid is not needed, and the gradient becomes `y - F`. Without "stays" as a column there is nothing to learn: in `gimnasio` the visits are drawn with no relation to the other columns, and the model does worse than always giving the average.

   </details>

## Further reading

- [Random Forests](https://doi.org/10.1023/A:1010933404324) (Breiman, 2001). Why averaging different trees works.
- [Greedy Function Approximation: A Gradient Boosting Machine](https://doi.org/10.1214/aos/1013203451) (Friedman, 2001). Boosting as gradient descent.
- [XGBoost](https://arxiv.org/abs/1603.02754) (Chen and Guestrin, 2016). The version that made it into practice.
- [Why do tree-based models still outperform deep learning on tabular data?](https://arxiv.org/abs/2207.08815) (Grinsztajn et al., 2022). Where their advantage comes from, measured on 45 tables.
