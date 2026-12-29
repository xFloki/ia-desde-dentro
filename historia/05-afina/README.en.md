# 5 · Make it notice the details

A mean mixes everything together. And there are words, such as an error code, that cannot be mixed.

<!-- escena -->
> **Sansón Carrasco:** It is three in the morning and Clavileño is giving error E-417. I asked it what to do.
>
> **Sancho Panza:** And what did it say?
>
> **Sansón Carrasco:** Not to copy customer data into an artificial intelligence.
>
> **Sancho Panza:** That is good advice.
<!-- /escena -->

## The idea

Until now you were comparing one arrow with another: the mean of the question with the mean of the paragraph. "E-417" does not even have an arrow, because it is not like any other word, so it vanished without warning.

Change the way of comparing. **Each word of the question looks for its match** in the paragraph:

- If the same word is there, it is worth 1. That way "E-417" finds "E-417".
- If it is not, it is worth its similarity to the closest one. "Cenar" (to have dinner) settles for "comida" (food).

The paragraph adds up what each word has achieved, and the rare ones count more. Squaring punishes weak similarities: a 1 is still a 1, and a 0.3 becomes 0.09.

## Your part

`cubre` (covers) looks for the match of one word. `afinar` (fine-tune) sorts the chunks with it and replaces `buscar`.

<!-- pieza -->
Complete [`inicial.py`](inicial.py). If you get stuck, there is a [hint](pista.en.md) and a [solution](solucion.py). On the website you write it and it is checked right there.
<!-- /pieza -->

## Talk to it

The messages below, in English: what do I do about error E-417? I have had a baby, how long can I stay at home? How much can I spend on dinner during a trip?

<!-- charla: ¿Qué hago con el error E-417? | He tenido un bebé, ¿cuánto tiempo puedo estar en casa? | ¿Cuánto puedo gastar en cenar durante un viaje? -->
<!-- /charla -->

## What just happened

The score goes from <!-- nota: 4 -->3 out of 20<!-- /nota --> to <!-- nota: 5 -->7 out of 20<!-- /nota -->. The error, the baby and Sansón's dinner now have an answer.

In exchange it costs more: each word of the question has to be compared with each word of each chunk. That is why large search engines do it in two stages. First a fast search with one arrow per chunk, and then this one, only with the best.

Matching word by word is called **late interaction**, and it is in [module 14](../../modulos/14-rag-avanzado/README.en.md) along with other ways of refining. Joining several lists into one is in [module 13](../../modulos/13-rag/README.en.md).
