# Guess your animal

Think of an animal and answer yes or no. The program guesses it in about nine questions, and nobody has told it in what order to ask them: each time it chooses the one it expects to learn most from. If it fails, you tell it which one it was and it learns it.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/adivina-tu-animal.html"><img src="../../docs/readme/proyectos/adivina-tu-animal.gif" width="640" alt="Guess your animal: Think of an animal: it guesses it in about nine questions."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: animal -->
**Lab.** [Think of an animal and see why it chooses each question](https://xfloki.github.io/ia-desde-dentro/en/proyectos/adivina-tu-animal.html#laboratorio)
<!-- /laboratorio -->

On your computer it needs nothing but Python (it plays in Spanish):

```bash
python proyectos/adivina-tu-animal/animal.py              # a jugar: sí, no o no sé
python proyectos/adivina-tu-animal/animal.py --arbol      # todas sus preguntas, en forma de árbol
python proyectos/adivina-tu-animal/animal.py --examen     # ¿cuántas preguntas necesita? ¿y si te equivocas?
```

What you teach it is saved in `aprendidos.json`, next to the program. On the website, in your browser.

## The basics

| Question | Answer |
|---|---|
| Whose is it? | Ours, made from scratch. It is not a network: it is a table and a rule for changing its mind. |
| What did it learn from? | The table is written by hand: 54 animals and 19 questions. If it fails, you tell it which one it was and it adds it. |
| What can it do? | Choose the question that teaches most and share out 100% among the animals it knows. |
| Why does it fail? | If you think of one that is not in the table, it will say whichever is most like it. |

## How it works

**A table.** It knows 54 animals and 19 questions, in [`animales.json`](animales.json). For each animal and each question there is a 1 (yes), a 0 (no) or a 0.5 (sometimes, or it depends on whom you ask: does a bear eat mostly meat?).

**One probability per animal.** At the start, they are all worth the same: 1 in 54. Each answer multiplies each animal's by how well it fits. If you say it flies, the eagle is multiplied by 0.95 and the elephant by 0.05. Then everything is shared out again so that it adds up to 1. It is Bayes' rule, explained in the guide [Classifying](../../guias/clasificar.en.md#another-way-changing-your-mind-with-each-clue).

**Why 0.95 and not 1.** Because you may be mistaken, or see things differently from the table. With 1, a single wrong "no" erases the right animal for ever. With 0.95 it only sinks it, and if the other answers fit it, it comes back up.

**What to ask: the one that promises most bits.** One bit is what you learn from a yes-or-no question whose answer you could not guess: the one that splits the candidates into two equal halves. For 54 animals you need at least log2(54) = 5.8. Before each question it works out how much doubt it will have left, on average, after hearing the answer, and chooses the one that reduces that doubt most (the **entropy**). At first "Does it walk on four legs?" wins, because it splits them almost in half; "Does it have a shell?" almost always says "no" and teaches little.

**That is a decision tree.** If you always answer correctly, the questions it asks depend only on the previous answers: it is a tree, like the ones in [module 31](../../modulos/31-arboles-y-tablas/README.en.md), and `--arbol` draws the whole thing. There the tree is built from data on many people; here, from the table, and the criterion is the same: the question that leaves the purest groups.

**When it takes the plunge.** When one animal goes above 90%, when no question teaches anything any more, or after twenty.

## Does it get it right?

`--examen` plays with each of the 54 animals, twenty times, answering as the table says. Where the table says "sometimes", it answers by tossing a coin.

| How it plays | Right | Questions |
|---|---|---|
| Always in the same order, crossing out the ones that do not fit | 93% | 12.6 |
| The question that teaches most, crossing out | 95% | 6.2 |
| The question that teaches most, crossing out, and you get 1 in 10 wrong | 51% | 6.0 |
| The question that teaches most, forgiving (0.95) | 95% | 9.1 |
| The question that teaches most, forgiving, and you get 1 in 10 wrong | **66%** | 11.6 |

**Choosing the question well saves half of them.** From 12.6 to 6.2, very close to the minimum of 5.8. It is an average: depending on the animal, from 4 to 10.

**Forgiving costs questions and buys accuracy.** If you always answer correctly, forgiving only makes you answer two or three more questions, because it does not trust you until several answers agree. But if you get one in ten wrong, crossing out without mercy is right half the time, and forgiving, two times out of three. In the lab you can change mode and make a mistake on purpose.

## Where it fails

**It knows what the table says.** If you think spiders do not eat meat, or that pigs live in the wild, you answer differently from the table and it finds it harder. With "don't know" it skips the question without changing its mind.

**Twin animals.** With these 19 questions, the wolf and the dog differ only in whether they live with people and whether they come out at night. If you think of a fox, which it does not know, it will end up saying wolf, and rightly so: as far as its questions go they are identical. When you teach it the fox, it will note down your answers, but unless you add a new question it will not be able to tell them apart.

**Learning from a single game is not much.** About a new animal it knows only what you answered that time; the rest stays at 0.5, and that "maybe" counts against it when other animals fit completely. That is why, when you teach it one, it offers you the questions it did not ask. We have measured it by removing each animal from the table, teaching it after a failure and playing again: with only the answers from the game it finds it 64% of the time; answering the missing ones as well, 95%. The programs of this kind that work well combine the answers from thousands of games, and then the table holds real frequencies, not ones and zeros written by hand.

**The questions do not come from the data.** It chooses among the 19 there are. Making up new questions, as the trees in module 31 do when they try cuts, would need many more examples.

## Going further

- **No programming.** Play with "Cross out without mercy" and make one mistake on purpose. Then the same with "Forgive my mistakes". When does it find it?
- Change `FIABLE` to 0.8 or 0.99 and run `--examen` again. What happens to the questions and the accuracy if you get 1 in 10 wrong?
- Add a question that separates the dog from the wolf and check with `--arbol` where it uses it.
- Instead of the question that promises most bits, choose one at random from the best three. How many more questions are needed? That shows how much it is worth thinking about the question.
