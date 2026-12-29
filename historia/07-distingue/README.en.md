# 7 · Make it notice the tone

Not everything people write to it is a question.

<!-- escena -->
> **Maritornes Asturiana:** A customer wrote "this is a disgrace, I have been waiting three hours for my parcel".
>
> **Sancho Panza:** And what did it answer?
>
> **Maritornes Asturiana:** That it does not know that, that it is not in the documents.
>
> **Sancho Panza:** Well, it is not a lie.
<!-- /escena -->

## The idea

You could write a rule: if it says "disgrace", it is a complaint. And then another, and another, and you would never finish.

It is better to teach it with examples. There are 66 sentences already sorted into three piles: questions, complaints and small talk. The program starts with all the weights at zero, tries, sees how wrong it is and corrects a little. Three hundred rounds later it has found the rules by itself.

That is what learning is: **correcting the weight against the error**, many times.

## Your part

The function `entrenar` (train) does those rounds. You are missing the two lines where it learns.

<!-- pieza -->
Complete [`inicial.py`](inicial.py). If you get stuck, there is a [hint](pista.en.md) and a [solution](solucion.py). On the website you write it and it is checked right there.
<!-- /pieza -->

## Talk to it

The messages below, in English: this is a disgrace, I have been waiting three hours for my parcel. Thank you very much, you have saved my morning. Who leads the Rucio team?

<!-- charla: Esto es una vergüenza, llevo tres horas esperando mi paquete | Muchas gracias, me has salvado la mañana | ¿Quién dirige el equipo Rucio? -->
<!-- /charla -->

## What just happened

The score reaches <!-- nota: 7 -->12 out of 20<!-- /nota -->. Complaints go to Maritornes, thanks are returned, and only the questions reach the search engine.

If you know some Spanish, try to fool it with a very polite complaint or an angry question. It has only seen 66 sentences, and it shows.

[Module 1](../../modulos/01-aprender-de-datos/README.en.md) explains why going down that slope works. Training an enormous model is the same line with billions of weights.
