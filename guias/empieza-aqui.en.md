# Start here

What artificial intelligence is, how it learns and what is inside ChatGPT. No formulas and no code, in ten minutes.

## What AI is

We call artificial intelligence the programs that do things which, done by a person, we would say call for intelligence: understanding a sentence, recognising a face, playing chess well.

It is a very big name, and very different things fit in it. Some sit inside others:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../docs/en/diagramas/guia-tipos-de-ia-oscuro.svg">
  <img alt="Four boxes, one inside another. Artificial intelligence: also rules written by hand, like a classic chess program. Inside, machine learning: it learns from examples, like a spam filter. Inside, neural networks: layers of simple sums, like the one that guesses drawings. Inside, language models: they continue a text, like the ones in ChatGPT." src="../docs/en/diagramas/guia-tipos-de-ia-claro.svg" width="640">
</picture>

When someone says "AI" today, they nearly always mean the smallest box. This course goes through all of them.

## Rules or examples

Imagine you want a program that recognises drawings of cats. You can write the rules yourself: "if there are two peaks on top of a circle, it is a cat". That works until someone draws a cat from the side.

The other way is to write no rules at all. You show it thousands of drawings, each with its name, and let it adjust its own sums until it gets them right. That is **learning**, and it is what almost every program in this course does.

<!-- pregunta: apuesta -->
**A network has learned fifty different things, and the letter A is not one of them. You draw an A. What does it answer?**

- **A.** That it does not know what it is
- **B.** One of the fifty it knows
- **C.** That it is a letter

<details><summary>Answer</summary>

**B.** It can only answer with what it was taught. It will say "ladder", for instance, and it may say so with great confidence. [Try it here](../proyectos/adivina-mi-dibujo/README.en.md).

</details>
<!-- /pregunta -->

## Training is not using

This is the difference that confuses people most, and the one that clears up most once you see it.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../docs/en/diagramas/guia-entrenar-y-usar-oscuro.svg">
  <img alt="Training, once: many examples go through the network, its mistakes are measured, its numbers are corrected, and it repeats. The result is a file of numbers. Using, every time: your drawing goes into the network, which uses that file without changing it, and an answer comes out." src="../docs/en/diagramas/guia-entrenar-y-usar-claro.svg" width="640">
</picture>

A network is one very long sum with many numbers that can be adjusted, like little dials. They are called **parameters** or **weights**.

| | Training | Using |
|---|---|---|
| What happens | It sees examples, gets them wrong and corrects its numbers | It does the sum with your data |
| Do its numbers change? | Yes, a little at each step | No |
| How long the drawing one takes | 35 minutes | An instant |
| What it needs | 290,000 drawings | Yours |

That is why, when you draw and it gets it wrong, it does not learn from you. Its numbers are already fixed. There are exceptions, because sometimes the two steps go together: [Teach it your gestures](../proyectos/ensena-tus-gestos/README.en.md) is trained in front of you in a second and a half.

## Three ways of learning

| Way | What it gets | Try it |
|---|---|---|
| With the answer in front of it (supervised) | Examples with their solution: this drawing is a cat | [Draw and it guesses](../proyectos/adivina-mi-dibujo/README.en.md) |
| Without answers (unsupervised) | Only data. It looks for what resembles what | [The palette of your photo](../proyectos/paleta-de-tu-foto/README.en.md) |
| With rewards (reinforcement) | A mark after acting: good or bad | [The snake that learns](../proyectos/serpiente-que-aprende/README.en.md) |

Language models mix several of them. At first they read text and have to guess how it goes on. The right answer is the word that came next, so nobody has to write it down.

## What is inside ChatGPT

ChatGPT, Gemini and Claude are **programs**. Inside they carry a **language model**, which is the part that learned. Around it there is more: the screen, the company's rules, a search engine, the ability to read your files.

The model does one single thing: it looks at the text so far and works out which little piece of a word may come next. It picks one, adds it and starts again. That is how the whole answer comes out, piece by piece.

To get there it goes through several stages:

1. **It reads a huge amount.** From an enormous quantity of text it learns to continue sentences. Along the way it picks up grammar, facts and ways of reasoning, because all of that helps to guess how a text goes on.
2. **It learns to answer.** It is shown examples of questions with good answers. Before this, it might follow a question with another question.
3. **It is refined with marks.** Answers are compared, some are liked more than others, and it is adjusted towards those.

The [GPT in this course](../modulos/07-transformer/README.en.md) is the same idea in miniature: 356,256 parameters and a single book, *Don Quixote*. The big ones have billions and have read an enormous amount of text, much of it from the internet.

## Questions almost everyone has

**Does it understand what it says?** It depends on what you call understanding, and the experts do not agree. What is certain is how it works: it calculates which text fits. With that it solves problems it has never seen, and it also gets simple things wrong.

**Does it look up the answer on the internet?** The model alone, no: it answers with what stayed in its numbers after training. Many programs add a search engine, and then it reads what it finds before replying.

**Does it learn from what I write?** While you are talking, its numbers do not change. It remembers what you said earlier because the program passes it the conversation again. Whether the company keeps your chats and trains a future version with them is another matter: it depends on the service and on your settings. [This is how OpenAI explains it](https://openai.com/policies/how-your-data-is-used-to-improve-model-performance/) for ChatGPT.

**Why does it say false things so calmly?** Because it looks for what sounds likely, and false things sometimes sound very good. Always check when it matters.

**Do you need a huge computer?** To train a big one, yes. To use it, that depends on its size. Every network in this course is trained on an ordinary computer, and the ones on the web run in your browser.

## Where to go next

- **If you want to play first,** open [any project](https://xfloki.github.io/ia-desde-dentro/en/index.html#proyectos). They all work in the browser, and each one says what it learned from and why it fails.
- **If you want to understand it without programming,** read the part called "The idea" in each module and play with its lab. Start with [Learning from data](../modulos/01-aprender-de-datos/README.en.md) and go on with [Classifying](clasificar.en.md).
- **If you want to build it,** take the course in order. Some Python and secondary-school mathematics are taken for granted.

If you come across a word you do not know, it is in the [glossary](https://xfloki.github.io/ia-desde-dentro/en/glosario.html).
