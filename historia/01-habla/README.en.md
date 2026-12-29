# 1 · Make it talk

Your assistant switches on and says nothing. You are going to teach it to put words together.

<!-- escena -->
> **Sancho Panza:** Welcome to Ínsula Barataria. I run this place, which is saying something. Everyone here asks the same thing twenty times a day, and I want an assistant that answers.
>
> **Sancho Panza:** The manual says it is called Cide Hamete and that it already works. It does not work. It does not exist. I wrote that myself, to get ahead.
>
> **Sancho Panza:** Make it talk, to begin with. We will look at what it says later.
<!-- /escena -->

## The idea

A language model does one thing: it looks at what is written and chooses how it goes on. Yours will be the smallest possible. It reads the company's documents and notes down, for each word, which ones have come after it.

If after "el" (the) it has seen "pedido" (order) twice and "hotel" once, when it writes "el" it will go on with "pedido" two times out of three. With that table it can already talk: it picks a word, looks at what comes after it, picks one at random and starts again.

## Your part

The function `aprender` (learn) builds that table. The rest, picking at random and chaining, is already in place.

<!-- pieza -->
Complete [`inicial.py`](inicial.py). If you get stuck, there is a [hint](pista.en.md) and a [solution](solucion.py). On the website you write it and it is checked right there.
<!-- /pieza -->

## Talk to it

It speaks and understands only Spanish. The messages below ask how many days of holiday you have and who leads the Rucio team, and the last one says good morning.

<!-- charla: ¿Cuántos días de vacaciones tengo? | ¿Quién dirige el equipo Rucio? | Buenos días -->
<!-- /charla -->

## What just happened

It talks. The sentences sound like a company manual and mean nothing. Your model knows which words go together, but it does not know whether what it says is true.

A large model does the same with an enormous memory and looking much further back than one word. It sounds better and gets far more right, but the question it answers inside is still "what comes next?".

How text is split into pieces is in [module 4](../../modulos/04-tokenizacion/README.en.md), and how the next one is chosen, in [module 8](../../modulos/08-generacion/README.en.md).
