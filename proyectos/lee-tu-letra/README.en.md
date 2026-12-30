# Read your handwriting

A small network that recognises the digits you draw, trained with the course's engine.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/lee-tu-letra.html"><img src="../../docs/readme/proyectos/lee-tu-letra.gif" width="640" alt="Read your handwriting: Write a digit and it reads it."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: letra -->
**Lab.** [Draw a digit and see what the network sees inside](https://xfloki.github.io/ia-desde-dentro/en/proyectos/lee-tu-letra.html#laboratorio)
<!-- /laboratorio -->

```bash
python proyectos/lee-tu-letra/cifras.py              # mide la red ya entrenada
python proyectos/lee-tu-letra/cifras.py --ver        # enseña sus peores errores
python proyectos/lee-tu-letra/cifras.py --entrenar   # empieza de cero, unos 4 minutos
```

The first time it downloads MNIST, 70,000 digits handwritten by census employees and secondary school students in the United States (11 MB).

## The basics

| Question | Answer |
|---|---|
| Whose is it? | Ours, built and trained from scratch with [`minia`](../../minia/README.en.md) in about four minutes. |
| What did it learn from? | From digits handwritten by other people, in a public collection called MNIST. It does not learn from yours. |
| What can it do? | Share out 100% among the ten digits, 0 to 9. |
| Why does it fail? | If you draw a letter or a face, it will say a number. And if your digit does not look like the ones it saw, it fails too. |

## How it works

It is a convolutional network ([module 3](../../modulos/03-arquitecturas-clasicas/README.en.md)) with 19,306 parameters:

1. Twelve 5×5 filters sweep over the 28×28 image and leave twelve 14×14 maps. You can see them in the lab: some respond to vertical edges, others to curves.
2. Another 24 filters sweep over those maps and reduce them to 7×7.
3. A final layer gives a score to each digit.

`minia` has no convolutions, so here one is built out of what there is. A convolution means multiplying each window by the same weights, and all you need to know is which cells each window looks at ([`cifras.py`](cifras.py)):

```python
ventanas = concatenar([x, borde], eje=1)[:, self.indices]
return self.filtro(ventanas.reshape(n, len(self.indices), -1)).relu()
```

During training, each image is rotated, slanted and stretched a little. The network never sees the same one twice, and it learns that a crooked 7 is still a 7.

## How well it does

| Test, with 10,000 digits it has not seen | Accuracy |
|---|---|
| As they are | 99.2% |
| Moved 4 pixels to one side | 97.6% |
| Upside down | 45.1% |
| In negative (black for white) | 12.0% |

The last two rows are the lesson. For a person, a digit in negative is just as easy. For the network it is something it has never seen, and it does little better than chance.

## Where it fails

**Your drawing is not MNIST.** Those digits were shrunk to 20×20 and centred by their weight. Switch off that preparation in the lab, draw small in a corner and see how it gets worse. It is the most common failure when taking a model into the real world: the data outside does not look like the data inside.

**It cannot say "this is not a digit".** Draw a face. It will answer with a number, sometimes with great confidence.

**It is wrong with conviction.** Among its mistakes there are several with 99% confidence.

## Going further

- **No programming.** On the page, draw a 7 that it reads as a 1. Which stroke decides it?
- Train without `deformar` and compare the accuracy on the moved digits.
- Add a "none of these" class with scribbles of your own.
- Remove filters until it drops below 98%. How many parameters does it really need?

The data comes from [MNIST](https://en.wikipedia.org/wiki/MNIST_database), prepared by Yann LeCun, Corinna Cortes and Christopher Burges. It is not included in the repository: it is downloaded when you use it.
