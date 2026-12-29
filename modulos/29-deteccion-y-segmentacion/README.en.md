# 29 · Detection and segmentation

How does a network go from saying "there is a cat" to pointing out where it is? By letting it answer at every spot in the image, instead of just once at the end.

It helps to have read [Classic architectures](../03-arquitecturas-clasicas/README.en.md) first.

## The idea

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/29-tareas-de-vision-oscuro.svg">
  <img alt="The same scene, two cats that overlap slightly and a dog, in four tasks. Classify: there is a cat and a dog. Detect: one box per animal. Segment by class: the pixels of both cats have the same colour. Segment by object: each cat has its own." src="../../docs/en/diagramas/29-tareas-de-vision-claro.svg" width="640">
</picture>

The convolutional network in [module 3](../03-arquitecturas-clasicas/README.en.md) summed up the whole image in one number per class, and in doing so it forgot where each thing was. Counting cars, measuring a tumour or avoiding a pedestrian requires not forgetting it.

There are two ways of pointing. **Detecting** means putting a box around each object. **Segmenting** means deciding what each pixel belongs to.

<!-- pregunta: apuesta -->
**A detector looks for shapes in images that contain two on average. It finds 97% of them, but only 31% of its boxes count as good. What is wrong with it?**

- **A.** It confuses some shapes with others
- **B.** It points at each shape several times
- **C.** It sees shapes where there is only noise

<details><summary>Answer</summary>

**B.** It gives 3.1 boxes per object. Several neighbouring cells see the same shape and all of them raise their hands. By removing the repeats, precision goes from 31% to 86% without any retraining.

</details>
<!-- /pregunta -->

## How it works

### Measuring the overlap

A box hardly ever matches exactly, so we need a way of saying how similar two of them are. The measure is the **IoU**: what they share divided by what they cover together.

$$\text{IoU} = \frac{\text{shared area}}{\text{total area}}$$

It is 1 if they are identical and 0 if they do not touch. The classic choice is to accept a box from 0.5 upwards. Current benchmarks repeat the sum with thresholds from 0.5 to 0.95 and take the average: that is the **mAP** you will see everywhere. For the pixels of a class it is computed in the same way.

### Detecting: a grid that raises its hand

The network reduces the 32×32 image to an 8×8 grid. Each cell answers three things: whether there is something, what it is, and how far away the four edges are. It all comes out of one pass.

Since the cells do not agree among themselves, at the end the result is cleaned up with **NMS**: keep the most confident box, throw away the ones that overlap it a lot, and repeat with what is left.

<!-- animacion: detector -->
<img alt="A grid proposes many boxes over a drawing, each with its confidence. The weak ones are discarded, the overlap between two is measured and the repeats are removed." src="../../docs/animaciones/gif/detector.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/29-deteccion-y-segmentacion.html#animacion)
<!-- /animacion -->

<!-- laboratorio: deteccion -->
**Lab.** [Place some shapes and see what the detector sees](https://xfloki.github.io/ia-desde-dentro/en/modulos/29-deteccion-y-segmentacion.html#laboratorio)
<!-- /laboratorio -->

### No final clean-up

There is another way out: teaching the network to raise its hand only once per object. During training only the centre cell is rewarded, and the others learn to keep quiet. It is a simple version of what recent detectors do. [YOLOv10](https://arxiv.org/abs/2405.14458), for example, trains with many cells per object, to learn better, and at the same time with just one, so as not to repeat itself. DETR took it further with a [transformer](../07-transformer/README.en.md) that shares out the objects among its answers, one each.

### Segmenting: going down and coming back up

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/29-u-net-oscuro.svg">
  <img alt="The 64 by 64 image goes down to 32 by 32 and to 16 by 16 while the channels go from 16 to 32 and 64. Then it goes back up to 64 by 64. Two shortcuts copy the maps from the way down to the same-sized ones on the way up. The output gives one class per pixel." src="../../docs/en/diagramas/29-u-net-claro.svg" width="640">
</picture>

There are two needs that clash. To know that a pixel belongs to a circle and not to a square you have to see the whole shape, and that is achieved by shrinking the image. But when you shrink it, the exact edge is lost.

The **U-Net** does both things. It goes down to understand and up to point, and some shortcuts carry the detail from the way down straight to the way up. The one in the drawing is the textbook version; the one in the program is half the size, with 32 by 32 images and from 12 to 48 channels. It is also the network that removes the noise in many [diffusion](../17-difusion/README.en.md) models, although the most recent ones usually use a transformer.

## In the code

```bash
python modulos/29-deteccion-y-segmentacion/vision.py
```

[`vision.py`](vision.py) trains five networks in one go, in about a minute, with drawings it makes up as it goes: circles, squares and crosses with noise. The U-Net's shortcut consists of joining two maps of the same size:

```python
h, fino = subir(h), guardado.pop()
h = capa(concatenar([h, fino])).relu()
```

**Segmenting.** IoU of each shape on 200 new images:

| Network | Circle | Square | Cross | Average |
|---|---|---|---|---|
| Only looks close up (7×7 pixels) | 0.43 | 0.67 | 0.52 | 0.54 |
| Goes down and up, no shortcuts | 0.78 | 0.89 | 0.73 | 0.80 |
| **U-Net, with shortcuts** | **0.85** | **0.93** | **0.91** | **0.90** |

The cross gains the most from the shortcuts, from 0.73 to 0.91: it has thin arms, exactly what gets erased when shrinking.

**Detecting.** Two ways of training the same network:

| Who learns to raise their hand | | Boxes per object | Precision | Recall |
|---|---|---|---|---|
| Every cell of the object | no clean-up | 3.1 | 31% | 97% |
| | with NMS | 1.1 | 86% | 96% |
| Only the centre one | no clean-up | 1.0 | 94% | 91% |
| | with NMS | 0.9 | 96% | 91% |

Precision says how many of its boxes are good, and recall, how many objects it has found. The second way hardly needs any clean-up. In exchange it misses more, because each object teaches a single cell instead of several.

## Where it fails

**NMS throws away real objects.** If two people are very close together, their boxes overlap and one disappears. Raising the threshold saves them, but lets repeats through.

**Confidence is not a probability.** A 0.9 does not mean being right 9 times out of 10. Choose the minimum by looking at your data: looking for tumours and counting cars call for different limits.

**The average hides what matters.** A model can score 0.90 and always fail on small objects. Look at the score by class and by size.

**These drawings are easy.** Plain background, three shapes, a single channel. With photos you need networks already trained on millions of images. To use them today you do not start from scratch: you fine-tune an existing detector, or use a model from the SAM family, which segments whatever you point at or name.

**Anchor boxes are no longer compulsory.** Many courses devote half a chapter to them and to two-stage detectors. The most recent ones do without anchors, and more and more without NMS too. Understanding NMS is still worth it: it is ten lines, it is in many systems in use, and it explains which problem they want to get rid of.

## Exercises

1. Lower the threshold of `sin_repetir` to 0.1 and raise it to 0.9. What changes, precision or recall?

   <details><summary>Hint</summary>

   With 0.1, boxes that barely touch are removed. With 0.9, only what is almost identical is removed.

   </details>

2. Give the U-Net one more step down and one fewer. Which is enough for 12-pixel shapes?

   <details><summary>Hint</summary>

   It is the `bajadas` argument. Each one doubles the piece of image seen by each point at the bottom.

   </details>

3. Turn segmentation by class into segmentation by object, without training anything else.

   <details><summary>Hint</summary>

   Separate the patches of the same class that do not touch. What happens when two circles touch? That is where the detector helps you.

   </details>

## Further reading

- [U-Net](https://arxiv.org/abs/1505.04597) (Ronneberger, Fischer and Brox, 2015). Going down, going up and connecting the two sides.
- [You Only Look Once](https://arxiv.org/abs/1506.02640) (Redmon et al., 2015). Detecting in a single pass.
- [End-to-End Object Detection with Transformers](https://arxiv.org/abs/2005.12872) (Carion et al., 2020). DETR: no anchors and no NMS.
- [An Image is Worth 16x16 Words](https://arxiv.org/abs/2010.11929) (Dosovitskiy et al., 2020). The image as a sentence made of patches.
- [YOLOv10](https://arxiv.org/abs/2405.14458) (Wang et al., 2024). The same idea of one box per object, in real time.
- [SAM 3: Segment Anything with Concepts](https://arxiv.org/abs/2511.16719) (Carion et al., 2025). Segmenting whatever you name in a phrase.
