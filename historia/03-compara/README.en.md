# 3 · Make it understand what you mean

Nobody asks in the words of the manual. The manual says "electricidad" (electricity) and people say "luz" (light).

<!-- escena -->
> **Dorotea Micomicona:** Does the company pay my light bill?
>
> **Quiteria Rico:** It is in "Trabajo en remoto" (Remote work). It says "electricidad".
>
> **Sancho Panza:** Then let it search for "luz".
>
> **Quiteria Rico:** The word "luz" does not appear in any document, Sancho. Not once.
<!-- /escena -->

## The idea

Each word becomes an arrow, which on the inside is a list of numbers. Words that are used in a similar way point the same way: "luz" is close to "electricidad", and "sueldo" (pay), close to "salario" (salary). The arrows have already been computed with a real model.

You are missing two things. The arrow of a whole sentence, which will be the sum of those of its words. And a way to measure whether two arrows point the same way: the **cosine** of the angle between them.

Not all words weigh the same. "Empresa" (company) appears everywhere and does not help to tell anything apart, so `rareza` (rarity) gives it little weight.

## Your part

<!-- pieza -->
Complete [`inicial.py`](inicial.py). If you get stuck, there is a [hint](pista.en.md) and a [solution](solucion.py). On the website you write it and it is checked right there.
<!-- /pieza -->

## Talk to it

The messages below, in English: my computer has been stolen. How much can I spend on dinner during a trip? Does the company pay my light bill?

<!-- charla: Me han robado el ordenador | ¿Cuánto puedo gastar en cenar durante un viaje? | ¿La empresa me paga la factura de la luz? -->
<!-- /charla -->

## What just happened

Now it chooses a document by what the question means. And it answers with the whole document, because it does not know how to do anything else.

With the stolen computer it gets it right: it chooses "Seguridad de la información" (Information security), even though neither "robado" (stolen) nor "ordenador" (computer) appears there. With the light bill it is still wrong, and you will fix that two chapters from now.

Look at the score: <!-- nota: 3 -->0 out of 20<!-- /nota -->. Even if the answer is in there, nobody wants to read the manual to find it. If you had not set the limit of 45 words, the exam would be applauding.

Where those arrows come from is in [module 5](../../modulos/05-embeddings/README.en.md).
