# 17 · Diffusion and generative models

How does an image come out of noise? By teaching a network to clean up a tiny bit, and letting it clean up many times in a row.

It helps to have read [Neural networks](../02-redes-neuronales/README.en.md) first.

## The idea

Take a photo and add a little noise. You can still see it. Add more, and more, until only television snow is left. Ruining things is easy and there is nothing to learn.

The opposite seems impossible, but taking **a single** step back is not: with the photo only slightly dirty, a network can guess which noise to remove. If it learns to do that for any level of dirt, you can give it pure snow and ask it to clean a little, and a little more, and more again. In the end an image appears that never existed.

<!-- pregunta: apuesta -->
**What does the network predict at each step?**

- **A.** The final image
- **B.** The noise to be removed
- **C.** Whether the image is real or fake

<details><summary>Answer</summary>

**B.** In the classic version it predicts the noise that was added. Deciding whether something is real or fake is what a GAN does, the technique that dominated before.

</details>
<!-- /pregunta -->

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/17-difusion-oscuro.svg">
  <img alt="Four panels of points: a sharp spiral that gradually gets covered in noise until it is a shapeless cloud. Towards the right noise is added; towards the left the model removes it step by step to create new data." src="../../docs/en/diagramas/17-difusion-claro.svg" width="640">
</picture>

**Adding noise** is done in one go for any step $t$:

$$x_t = \sqrt{\bar\alpha_t}\;x_0 + \sqrt{1-\bar\alpha_t}\;\varepsilon$$

Here $x_0$ is the clean data, $\varepsilon$ random noise, and $\bar\alpha_t$ says how much signal is left: almost 1 at the start, almost 0 at the end.

**Training** means asking the network to guess that noise. The loss used in practice is this:

$$L = \lVert \varepsilon - \text{net}(x_t, t) \rVert^2$$

**Generating** means starting from pure noise and repeating: predict the noise, remove some of it and put back a little randomness. Without that randomness, each step would head for the average of what it could be, and everything would end up shrunk into the middle.

<!-- animacion: difusion -->
<img alt="A cloud of points with a shape dissolves into noise. Then new points that start out as noise gradually arrange themselves until they recover the shape." src="../../docs/animaciones/gif/difusion.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/17-difusion.html#animacion)
<!-- /animacion -->

<!-- laboratorio: difusion -->
**Lab.** [Draw shapes out of noise](https://xfloki.github.io/ia-desde-dentro/en/modulos/17-difusion.html#laboratorio)
<!-- /laboratorio -->

### Flow matching: the straight path

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/17-flow-matching-oscuro.svg">
  <img alt="On the left, noise points; on the right, data points on a circle. Each pair is joined by a straight line and the model learns the velocity at each point along the path. To generate, you follow that velocity in a few steps." src="../../docs/en/diagramas/17-flow-matching-claro.svg" width="640">
</picture>

Many recent models use a more direct version. Each noise point is joined to a data point by a straight line, and the network learns the **velocity** at each point along the path:

$$x_t = (1-t)\,\varepsilon + t\,x_0 \qquad \text{target} = x_0 - \varepsilon$$

Generating means letting the current carry you. Since the paths are fairly straight, it usually takes fewer steps. They are not perfect straight lines: where many pairs cross, the network learns the average velocity and the path bends.

### Guiding with text

To ask for "a cat", the network also receives the description. Sometimes, during training, it is hidden. That way it learns both things, with and without the condition, and when generating the difference is exaggerated:

$$v = v_{\text{free}} + g\,(v_{\text{with text}} - v_{\text{free}})$$

The number $g$ is the **guidance**. It is the setting that many generators call *CFG*.

### Before, and all around

Two earlier families are still alive. A **VAE** compresses the image into a code you can sample from. Many image generators today work inside a code like that, which is much smaller than the pixels: this is called latent diffusion.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/17-vae-oscuro.svg">
  <img alt="The image goes through the encoder, which gives a mean and a deviation. A code z is sampled with noise, and the decoder rebuilds it. The loss adds the reconstruction error and the KL divergence." src="../../docs/en/diagramas/17-vae-claro.svg" width="640">
</picture>

A **GAN** pits a forger against a detective. It is extremely fast at generating, and hard to train.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/17-gan-oscuro.svg">
  <img alt="The generator turns noise into fake samples. The discriminator receives real and fake samples and decides which is which. Its signal corrects both: the discriminator to get it right and the generator to fool it." src="../../docs/en/diagramas/17-gan-claro.svg" width="640">
</picture>

## In the code

```bash
python modulos/17-difusion/difusion.py
python modulos/17-difusion/flujo.py
```

Instead of images, it generates points on a plane in the shape of two half-moons. The arithmetic is the same and you can see everything. The training in [`difusion.py`](difusion.py) is one line:

```python
perdida = ((red(con_tiempo(ensuciar(x0, t, ruido), t)) - ruido) ** 2).mean()
```

Quality is measured by the distance from each generated point to the nearest real data point. The smaller the better, although it does not tell the whole story: a model that always repeated the same real point would score zero.

| Points | Distance |
|---|---|
| Initial noise | 0.355 |
| Generated with 50 diffusion steps | 0.054 |
| Other real data (the best possible) | 0.014 |

[`flujo.py`](flujo.py) measures how many steps flow matching needs:

| Steps | 1 | 2 | 4 | 16 | 64 |
|---|---|---|---|---|---|
| Distance | 0.367 | 0.152 | 0.078 | 0.048 | 0.046 |

Beyond 16 there is hardly anything to gain. And this is what guidance does when you ask for "the right-hand side":

| Guidance | Does what was asked | Variety |
|---|---|---|
| 0 | 45% | 0.86 |
| 1 | 99% | 0.58 |
| 3 | 100% | 0.38 |

More obedience, less variety. That is why, with very high guidance, the images all look alike.

For real images, the usual library is `diffusers`, from Hugging Face, with a GPU.

## Where it fails

**It is slow.** Each step is a whole pass through the network. It can be sped up with straighter paths and with distillation, which teaches a model to do in one step what another did in twenty.

**It is bad at counting and at writing.** It learns what things look like, not rules. Current models have improved a lot at hands and letters, but the underlying reason is still there.

**It reproduces what it saw.** If you ask for "a person in charge of a company", you get whatever was common in its data. And it can return [near copies](https://arxiv.org/abs/2301.13188) of images that were repeated in training, with all that implies for copyright.

**Measuring quality is hard.** In two dimensions a distance is enough. With images, automatic metrics do not always agree with what people see.

## Exercises

1. In `generar` in `difusion.py`, do not put the noise back (`if t > 0`). What happens to the samples?

   <details><summary>Hint</summary>

   The points shrink towards the centre and end up in a blob between the two moons: the distance rises from about 0.05 to about 0.3 (it varies a little from one machine to another). Each step heads for the average of what it could be, and without noise nothing sends the points back to a specific place.

   </details>

2. Swap the moons for another shape, for example a ring or your initial.

   <details><summary>Hint</summary>

   You only need to replace the `lunas` function with another that returns centred points of a size close to 1.

   </details>

3. Try guidance of 5 and 10 in `flujo.py`. Do the points still land on the shape?

   <details><summary>Hint</summary>

   Yes, and even closer: the distance drops from 0.039 to 0.012. But look at the variety, which falls from 0.58 to 0.27. The points crowd into the most typical area. The same happens with images: with a lot of guidance they are faithful to the request and very similar to each other.

   </details>

## Further reading

- [Denoising Diffusion Probabilistic Models](https://arxiv.org/abs/2006.11239) (Ho et al., 2020). The version in `difusion.py`.
- [Flow Matching for Generative Modeling](https://arxiv.org/abs/2210.02747) (Lipman et al., 2022). The one in `flujo.py`.
- [Classifier-Free Diffusion Guidance](https://arxiv.org/abs/2207.12598) (Ho and Salimans, 2022). Guidance.
- [Generative Adversarial Networks](https://arxiv.org/abs/1406.2661) (Goodfellow et al., 2014) and [Auto-Encoding Variational Bayes](https://arxiv.org/abs/1312.6114) (Kingma and Welling, 2013). The two earlier families.
