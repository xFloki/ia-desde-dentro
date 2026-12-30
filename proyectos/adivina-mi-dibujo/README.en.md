# Draw and it guesses

It asks you to draw a cat and you have twenty seconds for a small network to recognise it. It looks at every stroke as you make it and keeps changing its mind.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/adivina-mi-dibujo.html"><img src="../../docs/readme/proyectos/adivina-mi-dibujo.gif" width="640" alt="Draw and it guesses: Draw, and a network guesses it before you finish."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: adivina -->
**Lab.** [Draw, and the network tries to guess it](https://xfloki.github.io/ia-desde-dentro/en/proyectos/adivina-mi-dibujo.html#laboratorio)
<!-- /laboratorio -->

Your drawings do not leave the browser. On your computer you can see other people's and repeat the exam:

```bash
python proyectos/adivina-mi-dibujo/adivinar.py --ver gato    # tres gatos, y qué ve la red
python proyectos/adivina-mi-dibujo/adivinar.py               # cuánto acierta (descarga 25 MB la primera vez)
```

## The basics

| Question | Answer |
|---|---|
| Whose is it? | Ours, built and trained from scratch with [`minia`](../../minia/README.en.md). Only the drawings it learned from are Google's. It does not connect to any outside AI. |
| What did it learn from? | From 290,000 drawings by people who played "Quick, Draw!", each with its name. It does not learn from yours. |
| What can it do? | Share out 100% among fifty things, the ones in the picture below. Nothing else. |
| Why does it fail? | It knows the way almost everyone draws each thing. If yours is different, or is not on the list, it will say whichever looks most like it. |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/adivina-cincuenta-cosas-oscuro.svg">
  <img alt="Fifty simple hand-made drawings, each with its name underneath: aeroplane, apple, banana, bicycle, bird, book, butterfly, cactus, candle, car, castle, cat and so on up to fifty." src="../../docs/en/diagramas/adivina-cincuenta-cosas-claro.svg" width="640">
</picture>

They are real drawings from the game, one for each thing: a typical one among those the network is sure about.

## How it works

**It learns from a game.** In 2016 Google published "Quick, Draw!", which asked people to draw something in twenty seconds. Millions of people played it and the drawings were published. This network has seen 290,000, of fifty things, during 35 minutes of training on an ordinary computer.

**From the stroke to 28×28 numbers.** The drawing is fitted into a small square, and each point gets a value according to how close the line passes. It does not matter whether you draw big, small or in a corner.

**Two layers that look for shapes and two that decide.** It is the convolution from [module 3](../../modulos/03-arquitecturas-clasicas/README.en.md), the same as in [Read your handwriting](../lee-tu-letra/README.en.md) with more filters. It has 241,778 parameters.

**Why it can guess halfway through.** Each drawing was shown to it twice: whole and cut off at a random point. Without that, faced with half a cat it would not know what to say, because it would never have seen one.

## How often it is right

With 10,000 drawings it has not seen, 200 of each thing. By chance it would get 2% right. "Part of the drawing" is how much of each one we let it see, in the order in which it was drawn:

| Part of the drawing | Right | Among its top 3 |
|---|---|---|
| 20% | 20% | 41% |
| 40% | 50% | 74% |
| 60% | 71% | 89% |
| 80% | 85% | 96% |
| Whole | **90%** | 97% |

With a little over half the drawing it already gets seven out of ten right. That is why in the game it often guesses before you finish.

**Animals are the hardest for it.** It gets 98% of the envelopes and 97% of the houses right, but only 72% of the birds and 74% of the cats. Its most frequent mix-ups are cat with rabbit, moon with banana and cat with dog. They are the same ones a person would have: drawn in a hurry, they look alike.

**Does it depend on where the person drawing is from?** 44% of the drawings come from the United States. In the five countries with the most drawings it gets 89.6% right, and in those with fewer than a hundred, 89.1%. No difference shows here, but we have only looked at the overall accuracy, not thing by thing.

When the network is converted to 8 bits for the browser the accuracy does not change: 89.8% in both cases, with another sample of 2,000.

## Where it fails

**It learns how things are drawn, not what they are.** It does not know that a cat miaows or that it has four legs. It knows that "two peaks on a circle with lines" is usually called a cat. A cat drawn in an unusual way, even if it is very good, may not be recognised.

**It always answers with one of the fifty.** Draw it a letter and it will calmly tell you that it is a ladder or a chair.

**It only learned from drawings another network already understood.** The game marked which ones it had recognised, and only those are used here. The odd ones are neither in the lessons nor in the exam, so the exam comes out better than it should.

## Going further

- **No programming.** Choose "Draw whatever I like" and look for the drawing with the fewest strokes that it recognises with more than 90%.
- Remove the half-finished drawings from `entrenar` and repeat the exam. Which row of the table collapses?
- There are 345 things to choose from. Change `cosas.json` and train your own.

Drawings: [Quick, Draw!](https://github.com/googlecreativelab/quickdraw-dataset), by Google, under the [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) licence. The program downloads them; they are not included in the repository.
