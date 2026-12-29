# 6 · Make it know when to keep quiet

It answers everything. Including what it does not know.

<!-- escena -->
> **Dorotea Micomicona:** I asked it whether I can bring the dog to the office.
>
> **Quiteria Rico:** There is no rule about dogs. What did it tell you?
>
> **Dorotea Micomicona:** That I lead the mobile app from Seville. I took that as a yes.
>
> **Quiteria Rico:** Dorotea.
>
> **Dorotea Micomicona:** I have already bought him the bed. Blue.
<!-- /escena -->

## The idea

A search engine always finds something: the least bad chunk. You have to check that the chunk really answers.

The test is simple. Each important word of the question must have a match in the chunk: itself or another one close in meaning. In "can I bring my dog to the office?" there is a chunk for "office", but nothing is like "dog". So there is no answer.

And when it does answer, it should prove it: with the name of the document and the exact sentence it takes it from. That way whoever asks can check.

## Your part

`citar` (cite) decides whether there is an answer and chooses the sentence that backs it up. It uses the function `cubre` from the previous chapter.

<!-- pieza -->
Complete [`inicial.py`](inicial.py). If you get stuck, there is a [hint](pista.en.md) and a [solution](solucion.py). On the website you write it and it is checked right there.
<!-- /pieza -->

## Talk to it

The questions below, in English: can I bring my dog to the office? Is there parking at the Seville office? How much money is there for courses?

<!-- charla: ¿Puedo llevar a mi perro a la oficina? | ¿Hay aparcamiento en la oficina de Sevilla? | ¿Cuánto dinero hay para cursos? -->
<!-- /charla -->

## What just happened

The score is now <!-- nota: 6 -->10 out of 20<!-- /nota -->. With the dog it keeps quiet. With the parking it does not: to it, parking is enough like something else in the paragraph to accept it.

What rules there is the parameter `minimo`, which decides how much it risks. If you raise it, it keeps quiet more often and leaves unanswered things it does know. If you lower it, it goes back to making things up. There is no perfect value: you have to choose which mistake you prefer.

With a real model you ask for the same thing in writing, and you receive it in a fixed format with fields such as `answer`, `source` and `quote`. That is what [module 11](../../modulos/11-prompting/README.en.md) is about.
