# The palette of your photo

Give it a photo and it extracts its main colours. Then it paints it again using only those. Nobody tells it which colours to look for: it groups the pixels that look alike, round after round, and in the lab you can see how it does it.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/paleta-de-tu-foto.html"><img src="../../docs/readme/proyectos/paleta-de-tu-foto.gif" width="640" alt="The palette of your photo: Finds the main colours of your photo."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: paleta -->
**Lab.** [Use your photo and see how it finds its palette](https://xfloki.github.io/ia-desde-dentro/en/proyectos/paleta-de-tu-foto.html#laboratorio)
<!-- /laboratorio -->

On the website, your photo does not leave the browser. On your computer it works with PNG files, without installing anything but NumPy:

```bash
python proyectos/paleta-de-tu-foto/paleta.py                     # con un atardecer de ejemplo
python proyectos/paleta-de-tu-foto/paleta.py mi-foto.png -k 6    # la paleta y mi-foto-6-colores.png
python proyectos/paleta-de-tu-foto/paleta.py --examen            # ¿cuánto se pierde con pocos colores?
```

## The basics

| Question | Answer |
|---|---|
| Whose is it? | Ours, made from scratch. There is no network and nothing trained beforehand. |
| What did it learn from? | Only from your photo, on the spot. Nobody tells it which colours to look for. |
| What can it do? | Group the pixels that look alike and give the average colour of each group. |
| Why does it fail? | Colours that take up little space get lost, even if they catch your eye. |

## How it works

**Each pixel is a point.** Its red, green and blue are three numbers from 0 to 255, so each pixel is a point in a cube. The pixels of an orange sky are together in one corner; those of the sea, in another.

**Finding the palette means clustering those points.** It is k-means, the one from [module 32](../../modulos/32-agrupar-y-reducir/README.en.md), and two steps are repeated:

1. Each pixel goes with the palette colour it most resembles.
2. Each palette colour moves to the average of the pixels that went with it.

When nobody changes group, it has finished. In the sunset, 5 rounds are enough; in a real photo, between 8 and 30. If it reaches 30 it stops anyway: what is left to move hardly changes anything.

**How you start matters.** If the first colours come from random pixels, two may land in the same sky and stay there. k-means++ chooses the first at random and each of the following ones with a higher probability the further it is from those already there.

**The program reads and writes PNG on its own**, with Python's standard library: it decompresses the data and undoes the five filters PNG uses to store each row. That way there is nothing to install.

## Does it work?

Average error per pixel when painting the example sunset with k colours. It is the distance in the colour cube between the real pixel and the one that replaces it, which goes from 0 to 442:

| Colours | The k most frequent | k-means |
|---|---|---|
| 2 | 63.2 | 49.2 |
| 4 | 57.2 | 28.5 |
| 8 | 31.7 | 13.1 |
| 16 | 19.2 | 5.6 |

The middle column learns nothing: it rounds each colour to eight levels and keeps the k that appear most. It spends colours on shades of the sky you can hardly tell apart and leaves the sun without one. k-means shares out the colours where the error is most noticeable.

**It does not always end up in the same place.** With 6 colours and ten different starting points, the final error goes from 19.6 to 26.3 when starting with random pixels, and from 19.7 to 24.1 with k-means++. Neither of the two guarantees the best palette. That is why the lab has a button for starting again.

**It compresses.** With 16 colours, each pixel needs 4 bits instead of 24. It is what GIFs did and what PNGs with a palette still do.

## Where it fails

**It measures colours as a cube, and our eyes do not.** To the cube, two greens may be as far apart as a green and a grey that we see as much more different. It is fixed by moving to a colour space made to suit the eye, such as CIELAB, before clustering.

**Small things get lost.** The sun in the sunset is only a few pixels: they weigh little in the average, and if it does not get a colour of its own its yellow ends up mixed with the orange of the horizon. With ten different starting points, with 3 colours the sun disappears in 9 out of 10; with 4, in half; with 6, in just one. And that one is precisely the one the program uses by default, the worst of the ten: press "Again, starting differently" in the lab and you will see it come back. The same happens to any small detail, such as blue eyes.

**You have to tell it k.** It does not know how many colours the photo has. Module 32 explains how to choose it and why there is no single answer.

**Ordinary PNGs only.** On your computer it does not read JPGs, or PNGs with a palette or with 16 bits. Open them with any photo program and save them as PNG.

## Going further

- **No programming.** Upload a photo of yours, set 2 colours and go up from there. With how many do you recognise it?
- Press "Again, starting differently" several times with 6 colours. Does the same palette always come out?
- In `kmedias`, set `al_azar=True` and compare the palettes of the example.
- Cluster by position too: add x and y to each pixel. Now the groups are pieces of the photo, and that is a simple way of segmenting ([module 29](../../modulos/29-deteccion-y-segmentacion/README.en.md)).
