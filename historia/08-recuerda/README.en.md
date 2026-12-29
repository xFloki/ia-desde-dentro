# 8 · Make it remember

"And how many of them are there?" Of whom?

<!-- escena -->
> **Teresa Panza:** Who leads the Rocinante team?
>
> **Teresa Panza:** And how many of them are there?
>
> **Sancho Panza:** That is where it got lost. To it, every message is the first of its life.
>
> **Teresa Panza:** Like you with birthdays.
<!-- /escena -->

## The idea

To understand "and how many of them are there?" you have to look back, but not at everything equally. Some earlier messages matter and others do not.

**Attention** shares out the interest. It compares the new message with each of the earlier ones, and turns those similarities into weights that add up to 1. The most similar one takes the largest share.

The assistant takes the message with the most weight and joins it to the new question before searching. It only does so if the question starts with "y" (and) or is left with hardly any words. We wrote that rule ourselves.

## Your part

The function `atender` (attend) computes the weights. It is the heart of a Transformer, in three lines.

<!-- pieza -->
Complete [`inicial.py`](inicial.py). If you get stuck, there is a [hint](pista.en.md) and a [solution](solucion.py). On the website you write it and it is checked right there.
<!-- /pieza -->

## Talk to it

Send it the messages in order. In the details of each answer you can see how much attention it paid to each one. In English: who leads the Rucio team? How much money is there for courses? And if I do not spend it?

<!-- charla: ¿Quién dirige el equipo Rucio? | ¿Cuánto dinero hay para cursos? | ¿Y si no lo gasto? -->
<!-- /charla -->

## What just happened

The score is <!-- nota: 8 -->14 out of 20<!-- /nota -->. "¿Y si no lo gasto?" now knows it is about the money for courses and not about the Rucio team, because "gastar" (to spend) is closer to "dinero" (money).

Try "¿Y si la casa nueva está en otra provincia?" (and if the new house is in another province?) after asking about a birth and about moving house: it chooses wrongly. A single comparison only goes so far.

Here attention chooses between messages. In a Transformer each word attends to all the earlier ones, in dozens of layers, and what to pay attention to is not decided by a rule of ours: it is learned. It is in [module 6](../../modulos/06-atencion/README.en.md).
