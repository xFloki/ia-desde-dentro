# Message classifier

It shares out customer messages among five teams, explains why and warns you when it is unsure.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/clasificador-de-mensajes.html"><img src="../../docs/readme/proyectos/clasificador-de-mensajes.gif" width="640" alt="Message classifier: Routes messages to teams and warns when unsure."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: clasificador -->
**Lab.** [Write a message and correct it if it gets it wrong](https://xfloki.github.io/ia-desde-dentro/en/proyectos/clasificador-de-mensajes.html#laboratorio)
<!-- /laboratorio -->

```bash
python proyectos/clasificador-de-mensajes/clasificar.py                           # mide todo
python proyectos/clasificador-de-mensajes/clasificar.py "no me llega el paquete"  # clasifica uno
python proyectos/clasificador-de-mensajes/clasificar.py --datos mis_datos.csv     # con los tuyos
```

Your CSV file needs two columns, `texto` (text) and `etiqueta` (label). The one Excel saves in Spanish, with semicolons, works too. You need at least five examples of each label. It works for emails, reviews, support tickets or notes.

For "no me llega el paquete" (my parcel has not arrived) it chooses *reparto*, delivery:

```text
reparto         59%  ██████████████████
pagos           12%  ████
aplicación      10%  ███

Decisión: reparto
```

## The basics

| Question | Answer |
|---|---|
| Whose is it? | Ours, made from scratch. It is not a network: it adds up the weight of each word and each piece of a word. |
| What did it learn from? | From 180 example messages, made up for this course, each with its team. It also learns if you correct it. |
| What can it do? | Share out 100% among five teams, or among the labels you choose. |
| Why does it fail? | It reads words, not intentions. And a message that belongs to no team is given to one anyway. |

## How it works

Each message is turned into a list of features: its words, its pairs of words and its pieces of three to five letters. The pieces give "devolver" (to return) and "devolución" (a return) something in common. Each feature weighs more the more often it appears in the message and less the more often it appears in the others (TF-IDF). Those that appear in only one message are discarded. Then a logistic regression learns how hard each one pushes towards each label. The gradient fits in two lines:

```python
error = softmax(X @ self.W + self.b) - Y
self.W -= self.ritmo * (X.T @ error / len(X) + self.freno * self.W)
```

The score of each label is a sum, so the explanation is exact: you can say which features decided and by how much. In a deep network that does not come for free ([module 24](../../modulos/24-interpretabilidad/README.en.md)).

## How well it does

Each message is classified by a model that has not seen it. Chance would get 20% right:

| Input | Accuracy |
|---|---|
| Words only | 45% |
| Words and pieces of letters | 61% |
| Vectors from an already trained model (E5) | 79% |

The classifier is the same in all three rows and what changes is what it receives. With 180 messages there is no time to learn that "cobrar" (to charge) and "cargo" (a charge) go together. E5 already knew it from reading millions of texts ([module 5](../../modulos/05-embeddings/README.en.md)). The vectors were computed with the prefix `query: `, the one that model asks for when classifying. When you have few examples, start there.

It does not always have to answer either. If a person looks at the messages below a certain confidence (with a single split, which is why it starts at 58% and not at 61%):

| Minimum confidence | Answers on its own | Right |
|---|---|---|
| 0% | 100% | 58% |
| 40% | 60% | 73% |
| 60% | 19% | 94% |

## Where it fails

**It reads words, not intentions.** "Han retenido 100 euros en mi cuenta y no se ha hecho el pedido" (100 euros have been held on my account and the order has not gone through) was sent to *cuenta* (account) when it had not yet seen it, and it is a payment problem.

**The messages are made up.** A language model wrote them for this course, and they are cleaner and more varied than real ones. Yours will give another figure, probably a better one, because people repeat the same phrases a lot.

**It always chooses one of the five.** A message about something else also gets a label. The minimum confidence helps, but does not solve it.

## Going further

- **No programming.** On the page, create a new label. How many examples does it take before it recognises sentences you have not taught it?
- Label 200 messages of your own and look at section 2 of the report: it tells you whether it is worth labelling more.
- Try classifying with a language model and no examples ([module 11](../../modulos/11-prompting/README.en.md)). Compare accuracy, price and time.
- Go over the mistakes it was surest about. Sometimes the one who got it wrong was whoever added the label.
