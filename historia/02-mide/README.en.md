# 2 · Make it sit an exam

Sancho says it is getting better. Quiteria says it is getting worse. A number is needed.

<!-- escena -->
> **Sancho Panza:** It talks! It told me something lovely about the hotels.
>
> **Quiteria Rico:** I asked it how many days of holiday I have and it told me "they are free of charge and French are three".
>
> **Sancho Panza:** But very politely.
>
> **Quiteria Rico:** I have written twenty questions with their answers. Tomorrow you give it the exam, and the day after, and the next. That way we stop arguing.
<!-- /escena -->

## The idea

Without an exam, every change looks like an improvement. With one, you know.

Each question comes with a **key**: a piece of text that has to appear in the right answer, such as "26 días" (26 days). There are three questions that cannot be answered from the documents. For those, the right thing is to say it does not know.

There is one trick left to rule out. An assistant that always answered with the whole manual would have every key. That is why an answer of more than 45 words does not count.

## Your part

The function `nota` (score) runs the exam and counts the right answers. You will use it in all the remaining chapters.

<!-- pieza -->
Complete [`inicial.py`](inicial.py). If you get stuck, there is a [hint](pista.en.md) and a [solution](solucion.py). On the website you write it and it is checked right there.
<!-- /pieza -->

## Talk to it

The questions below, in English: how many days of holiday do I have a year? How much money is there for courses?

<!-- charla: ¿Cuántos días de vacaciones tengo al año? | ¿Cuánto dinero hay para cursos? -->
<!-- /charla -->

## What just happened

Your assistant gets <!-- nota: 2 -->1 out of 20<!-- /nota -->. The one it gets right is by chance: the 45 euros slip into its chatter about the electricity bill. It is a terrible score, and it is good news, because now you know where you are starting from.

Twenty questions are few. The margin shown next to the score says between which values it could be if the exam were longer, and with twenty it is very wide. One point up or down proves nothing.

[Module 20](../../modulos/20-evaluacion/README.en.md) explains where that margin comes from and what to do when an answer cannot be marked by looking for a key.
