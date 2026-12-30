# Invent digits

You ask for a number and a network brings it out of an image of pure noise. It is the idea behind the programs that draw from a sentence, small and complete.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/inventa-cifras.html"><img src="../../docs/readme/proyectos/inventa-cifras.gif" width="640" alt="Invent digits: A network pulls digits out of pure noise."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: inventar -->
**Lab.** [Ask for a number and watch it come out of the noise](https://xfloki.github.io/ia-desde-dentro/en/proyectos/inventa-cifras.html#laboratorio)
<!-- /laboratorio -->

On your computer, without installing anything else:

```bash
python proyectos/inventa-cifras/inventar.py 2026              # cuatro cifras que nadie ha escrito
python proyectos/inventa-cifras/inventar.py 7 --pelicula      # cómo sale del ruido
python proyectos/inventa-cifras/inventar.py --examen          # ¿se reconocen? ¿son copias?
```

The exam takes about two minutes and the first time it downloads the MNIST digits (11 MB).

## The basics

| Question | Answer |
|---|---|
| Whose is it? | Ours, trained from scratch with [`minia`](../../minia/README.en.md) in fifty minutes. |
| What did it learn from? | From 60,000 handwritten digits in a public collection called MNIST. Noise is added to them and it learns to remove it. |
| What can it do? | Get a digit from 0 to 9, black and white and very small, out of an image of pure noise. |
| Why does it fail? | It does not know it has gone wrong: if the blur drifts towards another number, it finishes that one just as neatly. |

## How it works

**It learns to clean, not to draw.** You take a real digit, add some random amount of noise to it and ask the network to say which part is noise. Nothing else. With 60,000 digits there are plenty of examples, and the right answer is always known, because we added the noise ourselves.

**To invent, we play a trick on it.** We give it an image that is *only* noise and tell it that there is a 7 inside. It points out as noise whatever looks least like a 7. A little is removed, it is asked again, and so on thirty times. Each time there is a bit more of a 7 and it sees it more clearly. In the lab, "What it thinks will come out" shows its bet at each moment: at first it is a smudge, because many sevens are still possible.

**The network is a U-Net.** It looks at the image at three sizes (28×28, 14×14 and 7×7) to decide at once on the overall shape and the edge of the stroke. It is the same one as in [module 29](../../modulos/29-deteccion-y-segmentacion/README.en.md), with two extra pieces of information: how much noise is left and which digit was asked for. The method is explained from scratch in [module 17](../../modulos/17-difusion/README.en.md).

**The push.** For one digit in every ten, during training, it is not told which one it is. That way the network can answer two questions: "what is surplus if this is a 7?" and "what is surplus if it could be anything?" When inventing, both are asked and the difference is exaggerated. It is called *classifier-free guidance*, and it is the control that other programs label "how closely it follows your prompt".

## Is it any good?

The network has 217,041 parameters and was trained for fifty minutes on an ordinary computer, without a graphics card. The judge is the network from [Read your handwriting](../lee-tu-letra/README.en.md), which does not know which digit was asked for. There are 300 invented digits per row. Variety is the average distance between two images of the same digit: if it always drew the same 7, it would be zero.

| Steps | Push | Reads as the one asked for | Variety |
|---|---|---|---|
| 30 | none (1) | 77% | 9.21 |
| 30 | **2** | **97%** | 8.76 |
| 30 | 4 | 99% | 8.43 |
| 30 | 8 | 99% | 8.35 |
| 10 | 2 | 95% | 8.41 |
| 5 | 2 | 94% | 7.95 |
| 3 | 2 | 89% | 7.12 |
| Written by people | | 99% | 8.73 |

**The push changes the most.** Without it, one in four is not what you had asked for. With 2 nearly all of them are, and they are still as varied as those written by people. Beyond that little is gained and they start to look like each other.

**It can be done in fewer steps, but they come out more alike.** In three steps it has no time to settle on a style and goes for the most common one.

**Are they copies?** For each invented digit we look for the most similar among the 60,000 it learned from. It is at a median distance of 5.23. A digit written by a new person is at 4.31. The invented ones are *further* from the examples, not closer: it is not copying them. It also means that some may be a little odder than the real ones.

## Where it fails

**It only knows what it has seen.** It knows ten digits in black and white, 28×28 dots. The programs that draw anything use this same method with billions of parameters and hundreds of millions of images with their descriptions.

**It does not know it has made a mistake.** If halfway through the smudge leans towards a 4 and you had asked for a 9, it will go on polishing that 4 until it is beautiful.

**It is slow by nature.** Each image costs thirty passes through the network, or sixty with the push. Much of the recent research is about doing it in one or two.

## Going further

- **No programming.** In "Mix two digits", look for a pair that gives something that is neither of the two. Then draw a scribble in "Fix my drawing" and ask for a digit that looks nothing like it.
- Train it yourself: `--entrenar 10` takes ten minutes. How noticeable is the difference?
- Give it the drawings from [Draw and it guesses](../adivina-mi-dibujo/README.en.md) and make it invent cats.

Digits: [MNIST](https://huggingface.co/datasets/ylecun/mnist), by Yann LeCun and Corinna Cortes.
