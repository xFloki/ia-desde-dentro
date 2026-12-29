# 4 · Make it get to the point

The document is the right one. Now it has to be opened at the right page.

<!-- escena -->
> **Sansón Carrasco:** I asked it how much I can spend on dinner and it recited the travel policy to me. All of it.
>
> **Sancho Panza:** It is very well written.
>
> **Sansón Carrasco:** My dinner went cold.
<!-- /escena -->

## The idea

Instead of comparing the question with each document, compare it with each **paragraph**. You split the eight documents, sort the pieces by similarity to the question and keep the first.

Each paragraph travels with the title of its document. "The budget does not carry over" does not say which budget it means; with "Training and career" in front, it does.

<!-- pregunta: apuesta -->
**If you split by sentences instead of by paragraphs, what do you lose?**

- **A.** Nothing, the smaller the better
- **B.** The sentence next to it, which is sometimes the one that explains it
- **C.** The rare words

<details><summary>Answer</summary>

**B.** "The refund arrives with that month's pay" needs the sentence before it to know which month it means. The size of the chunk is the most underestimated decision when building a search engine.

</details>
<!-- /pregunta -->

## Your part

`trocear` splits the documents and `buscar` sorts them. Here you use the two functions from the previous chapter.

<!-- pieza -->
Complete [`inicial.py`](inicial.py). If you get stuck, there is a [hint](pista.en.md) and a [solution](solucion.py). On the website you write it and it is checked right there.
<!-- /pieza -->

## Talk to it

The questions below, in English: how much money is there for courses? Who leads the Rucio team? How much can I spend on dinner during a trip?

<!-- charla: ¿Cuánto dinero hay para cursos? | ¿Quién dirige el equipo Rucio? | ¿Cuánto puedo gastar en cenar durante un viaje? -->
<!-- /charla -->

## What just happened

The score goes up to <!-- nota: 4 -->3 out of 20<!-- /nota -->, and for the first time there are answers someone could use: it cuts out exactly the right paragraph and shows it.

But Sansón's dinner is still wrong: it answers him with trains and planes. The arrow of a paragraph is the mean of all its words, and the detail is lost in the mixture. That is the next thing to fix.

Searching, copying what is found and answering with it is called **RAG**: it is in [module 13](../../modulos/13-rag/README.en.md). With eight documents you can compare them all; with eight million you need the indexes of [module 12](../../modulos/12-busqueda-vectorial/README.en.md).
