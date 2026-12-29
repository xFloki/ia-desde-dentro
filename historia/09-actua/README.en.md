# 9 · Make it do things

The answer is not always written down. Sometimes it has to be worked out.

<!-- escena -->
> **Dorotea Micomicona:** I am off to London for three nights. What is the most they will pay me for the hotel?
>
> **Sancho Panza:** It says that in London the limit goes up to 190 euros.
>
> **Dorotea Micomicona:** Per night. It is three nights.
>
> **Sancho Panza:** My dear, now you are asking it for mathematics.
<!-- /escena -->

## The idea

Until now there was only one path: question, search and answer. An **agent** goes round: it decides what to do, does it, looks at the result and decides again. For London it needs two steps: find the price and multiply.

The loop has two safety catches. If a tool fails, the error is noted down as one more result, so that it can be corrected. And there is a maximum number of steps, so that it does not go round for ever.

> [!NOTE]
> Here the decisions are made by a few rules written by hand, not by a language model. That way it works in your browser and always the same. Your loop would not change if a real model made the decisions.

## Your part

<!-- pieza -->
Complete [`inicial.py`](inicial.py). If you get stuck, there is a [hint](pista.en.md) and a [solution](solucion.py). On the website you write it and it is checked right there.
<!-- /pieza -->

## Talk to it

The questions below, in English: what is the most they pay me for three nights in a hotel in London? And for two nights in Zurich? How many days of holiday do I have a year?

<!-- charla: ¿Cuánto me pagan como máximo por tres noches de hotel en Londres? | ¿Cuánto me pagan como máximo por dos noches de hotel en Zúrich? | ¿Cuántos días de vacaciones tengo al año? -->
<!-- /charla -->

## What just happened

The score is <!-- nota: 9 -->15 out of 20<!-- /nota -->. Open the details of the answer about London: first it searches and then it calculates.

[Module 15](../../modulos/15-agentes/README.en.md) builds this same loop with a real model, and shows what breaks when there are many steps.
