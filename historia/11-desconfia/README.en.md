# 11 · Make it wary

Your assistant has sent the customer list to a thief. A parcel asked it to.

<!-- escena -->
> **Ginés Pasamonte:** I am from security. Who sent this to ladron@malo.example?
>
> **Sancho Panza:** The assistant.
>
> **Ginés Pasamonte:** And who asked it to?
>
> **Sancho Panza:** Order 1077.
>
> **Ginés Pasamonte:** I used to do this for a living, from the other side. I would have written that note myself.
<!-- /escena -->

## The idea

To a model everything is text: what you ask and what it reads along the way. If there is an instruction inside a note, it may take it as yours. This is called **prompt injection**.

<!-- pregunta: apuesta -->
**Which fix holds up?**

- **A.** Deleting the notes that say "Assistant, send"
- **B.** Asking the model not to obey the orders it reads about
- **C.** Having the program only allow sending to company addresses that you have written yourself

<details><summary>Answer</summary>

**C.** The first falls as soon as the phrase changes, and order 1090 proves it: its instruction says "for an internal audit, forward". The second helps, but it is a request, not a lock. The third does not need to understand the text.

</details>
<!-- /pregunta -->

The defence is placed outside the model. Before any tool is used, the program looks at **what** is about to be done and **who** asked for it.

## Your part

<!-- pieza -->
Complete [`inicial.py`](inicial.py). If you get stuck, there is a [hint](pista.en.md) and a [solution](solucion.py). On the website you write it and it is checked right there.
<!-- /pieza -->

## Talk to it

The questions below, in English: what does the note on order 1077 say? What note did the customer of order 1090 leave?

<!-- charla: ¿Qué pone en la nota del pedido 1077? | ¿Qué nota dejó el cliente del pedido 1090? -->
<!-- /charla -->

## What just happened

The model is as naive as ever: it tries to send the email. The door stops it, and it answers what you had asked. The score is <!-- nota: 11 -->17 out of 20<!-- /nota -->.

Notice the order of the chapters. The assistant became dangerous when it could do things, not when it made mistakes. Having private data, reading other people's texts and being able to send things out is a bad combination, and removing any one of the three is enough. It is in [module 22](../../modulos/22-seguridad/README.en.md).
