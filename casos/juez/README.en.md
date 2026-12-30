# The judge that rewards waffle

An AI scores answers. The longest one always wins, even if it does not answer.

<!-- aviso -->

**Pilar, public library:** We have an AI that answers local residents and another one that marks it, to pick the best answer. Someone asked what time we open. One said "at nine" and the other gave a speech about culture without mentioning the time. The speech won.

<!-- arreglo -->

The judge learnt from 300 pairs of answers in which a person chose the better one. The better one was almost always the longer one too, and the judge cannot know which of the two things that person liked.

`pares_para_aprender` chooses which pairs it learns from. Keep the ones that let it tell the two things apart.

<!-- explicacion -->

In the examples, answering well and answering at length went together. The judge kept both ideas, and with very long texts the second one weighed more. It is a **length bias**.

Changing a single thing gives it away. The same answer with padding does not answer any better, and the score went up.

With pairs of similar length, length no longer explains who won. Fewer examples are left, but they teach what matters.

**In real life** chatbots are often compared using another model as the judge, and those judges also prefer long answers. In one of the most widely used comparisons, AlpacaEval, [correcting the score for length](https://arxiv.org/abs/2404.04475) brought it closer to what people thought.

<!-- /explicacion -->
