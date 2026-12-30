# The palette of your photo

A photo has thousands of colours, but five or six usually dominate. You are going to find them without telling anyone which they are, and then paint the photo with others.

<!-- pasos -->

## 1. From photo to list

<!-- paso: lista -->

To a computer, a photo is a matrix of height × width × 3: for each pixel, how much red, how much green and how much blue, from 0 to 255.

To group colours it does not matter where each pixel is. Turn it into one long list, with one row per pixel. The function is called `a_lista` (to list).

<!-- juega -->

**Now try it.** Use a photo of yours. In the cloud, each dot is a pixel placed according to its colour. The groups you can spot at a glance are what we are going to look for. The photo never leaves your browser.

## 2. A colour for each pixel

<!-- paso: repartir -->

We start with a few colours picked at random from the photo itself. Each pixel takes the one closest to it. That is the job of `repartir` (share out).

Closest in what sense? A colour is three numbers, so it is a point in space, and you can measure the distance between two points. It is the same idea used to compare texts in [Embeddings](../../modulos/05-embeddings/README.en.md).

<!-- juega -->

**Now try it.** Ask for other random colours several times. Sometimes you get a recognisable photo and sometimes a mess: it depends on luck.

## 3. Make the colours move

<!-- paso: recolocar -->

Here is the trick. Each colour now has its group of pixels, so it moves to the centre of that group: the mean. `recolocar` means put back in place.

After the move, some pixels find another colour closer to them and change group. Then the colours move again. With each round the error goes down or stays the same, and it never goes up.

<!-- juega -->

**Now try it.** Go one round at a time and watch the big circles in the cloud: each one travels to the centre of its group.

## 4. Let it carry on alone

<!-- paso: buscar -->

All that is left is to repeat until nothing changes. The whole method is called k-means and is one of the most widely used for grouping things without labels: colours, customers, similar news stories.

<!-- juega -->

**Now try it.** Change how many colours you look for. At what point do you stop noticing the difference? Also try starting from other colours: sometimes it settles for a worse solution and has no way of knowing.

## 5. Paint it another way

<!-- paso: cambiar -->

You now have the six colours that dominate. Swap them for six others.

If you swap them in any old order, the photo becomes unrecognisable. What lets us understand an image is, above all, what is light and what is dark. So sort both palettes by brightness and pair the darkest with the darkest.

<!-- juega -->

**Now create.** Add a photo of yours, choose a palette and download the result.

<!-- /pasos -->

## It is yours

You have written k-means from scratch. The program needs NumPy: `pip install numpy` and then `python mi_paleta.py neon`. It leaves a PNG poster in the same folder.

**To take it further:**

- Add your own palette to `PALETAS`.
- Start with colours far apart from each other instead of picking them at random. Does it fail less?
- Instead of by colour, group the pixels by colour and position. What does it draw?

The finished version, which opens your photos and compares methods, is in [The palette of your photo](../../proyectos/paleta-de-tu-foto/README.en.md).
