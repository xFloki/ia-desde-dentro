# 18 · Multimodal models

How do a photo and its description share a space? By training two networks so that what belongs together lands in the same place.

It helps to have read [Embeddings](../05-embeddings/README.en.md) and [Attention](../06-atencion/README.en.md) first.

## The idea

You have ten thousand unlabelled photos and want the ones that show "a yellow triangle". An ordinary classifier is no use: it only knows the categories it was trained on.

But if one network turns images into vectors, another turns sentences into vectors, and the two are trained so that each photo ends up near its description, then searching is measuring distances. So is classifying: you write the categories as sentences and see which one is closest. Even if you have just made them up.

<!-- pregunta: apuesta -->
**The model has seen green crosses and red circles, but no red cross. Does it recognise one?**

- **A.** Yes, because it already knows red and it knows crosses
- **B.** Sometimes
- **C.** Never

<details><summary>Answer</summary>

**B.** With the combinations it did see, it is right 99% of the time. With new ones it depends on luck: training it six times, changing only the initial randomness, it gets anywhere from under 50% to over 85% right. It recognises colour and shape well separately, and even so it does not always put them together into something new.

</details>
<!-- /pregunta -->

## How it works

### CLIP: the same map for images and text

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/18-clip-oscuro.svg">
  <img alt="Four images and four texts go through separate encoders. A matrix compares all of them with all the others: training raises the values on the diagonal, which are the correct pairs, and lowers the rest." src="../../docs/en/diagramas/18-clip-claro.svg" width="640">
</picture>

At each step, $N$ pairs of image and text go in. The similarity of all with all is computed, which is an $N \times N$ table. The true pairs are on the diagonal, and the loss asks them to win in their row and in their column:

$$L = \tfrac{1}{2}\big[\text{CE}(e^{s}\,I\,T^\top) + \text{CE}(e^{s}\,T\,I^\top)\big]$$

Here $I$ and $T$ are the matrices holding the vectors of the images and the texts, CE is the cross-entropy with the diagonal as the correct answer, and $s$ is a scale that is also learned. Nobody has to label anything by hand: the internet is full of photos with some text beside them, although much of it is poor and has to be filtered.

<!-- animacion: clip -->
<img alt="Four images and four sentences become vectors. A table compares all of them with all the others and, with training, the high similarities settle on the diagonal. Then a new image is classified." src="../../docs/animaciones/gif/clip.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/18-multimodal.html#animacion)
<!-- /animacion -->

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/18-zero-shot-oscuro.svg">
  <img alt="An image of a dog is encoded and compared with three sentences: a photo of a cat, of a dog and of a car. The highest similarity is the dog one, and that is the class chosen. Example values." src="../../docs/en/diagramas/18-zero-shot-claro.svg" width="640">
</picture>

### An image inside a language model

CLIP compares, but it does not hold a conversation. For a language model to "see", you have to give it the image in its own language, which is tokens:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/18-imagen-en-un-llm-oscuro.svg">
  <img alt="An image is cut into nine patches. A visual encoder and a projection turn them into tokens that are placed next to the tokens of the question. The LLM reads the full sequence and answers." src="../../docs/en/diagramas/18-imagen-en-un-llm-claro.svg" width="640">
</picture>

1. The image is cut into square **patches**, like a mosaic.
2. A visual encoder turns each patch into a vector.
3. A **projector** adapts those vectors to the size the language model uses.
4. They are placed in the sequence next to the tokens of the question. From there on it is ordinary attention.

## In the code

```bash
python modulos/18-multimodal/clip.py
python modulos/18-multimodal/parches.py
```

The CLIP loss is three lines ([`clip.py`](clip.py)):

```python
s = self.imagen(imagenes) @ self.frase(frases).transponer(1, 0) * self.log_escala.exp()
y = np.arange(len(frases))
return (entropia_cruzada(s, y) + entropia_cruzada(s.transponer(1, 0), y)) * 0.5
```

With drawings of 10×10 pixels, choosing among 16 descriptions (6% by chance):

| Test | Accuracy |
|---|---|
| Combinations seen in training | 99% |
| New combinations | 45% |
| New combinations, average of six training runs | about 70% (from under 50% to over 85%) |
| Colour only | 96% |
| Shape only | 97% |

The second row on its own would have been misleading: it is the worst of the six training runs. When a result changes that much with the seed, a single figure tells you nothing.

<!-- laboratorio: clip -->
**Lab.** [Paint a shape and see which sentence is closest](https://xfloki.github.io/ia-desde-dentro/en/modulos/18-multimodal.html#laboratorio)
<!-- /laboratorio -->

The lab uses precisely that model, the one in the second row: with the combinations it did not see, it is right less than half the time. Paint all three (a red cross, a blue circle and a green triangle) and see which ones it misses.

[`parches.py`](parches.py) builds a minimal model that answers questions about images and shows the path from image to patches (`parches`), visual tokens and the sequence with the question (`con la pregunta`):

```text
imagen (2, 10, 10, 3) -> parches (2, 4, 75) -> tokens visuales (2, 4, 32) -> con la pregunta (2, 5, 32)
```

It gets the colour right 100% of the time and the shape 97%, with the same image and a different question. It also works out why large photos are expensive, with 14×14 patches:

| Image | Tokens |
|---|---|
| 224×224 | 256 |
| 448×448 | 1,024 |
| 1344×1344 | 9,216 |

One large photo can take up more context than a chapter of a book. That is why many models reduce or group the patches.

For real work, trained CLIP and SigLIP models are available in `open_clip` and in `transformers`, and they run on a laptop.

## Where it fails

**It is bad at combining what it knows separately.** "A dog chases a cat" and "a cat chases a dog" look almost the same to it. It understands what things are there, and less well how they relate.

**It reads the labels.** If you stick a note saying "iPod" on an apple, a model like CLIP may believe the note. With models that act, text inside an image is a route for an [attack](../22-seguridad/README.en.md).

**Small details disappear.** A tiny number on an invoice may take up less than one patch. Crop and enlarge before asking.

**It sees what it expects to see.** If you ask "what colour is the umbrella?" and there is no umbrella, it will quite likely answer with a colour.

## Exercises

1. Add more shapes and colours while keeping the same three combinations out. Does it get better at the new ones?

   <details><summary>Hint</summary>

   With more variety, memorising pairs stops paying off, and it is better value to learn colour and shape separately.

   </details>

2. Replace the cross-entropy with SigLIP's sigmoid loss: each cell in the table is a yes or no question.

   <details><summary>Hint</summary>

   It is `-log(sigmoide(z * (s + b)))`, with `z` equal to 1 on the diagonal and −1 off it. It needs a bias `b` that starts out negative, because almost all the cells are "no".

   </details>

3. In `parches.py`, print which patch the question "¿forma?" (shape?) looks at. Does it make sense?

   <details><summary>Hint</summary>

   The variable `pesos` already contains it. Colour can be read from a single patch. Shape cannot.

   </details>

## Further reading

- [Learning Transferable Visual Models From Natural Language Supervision](https://arxiv.org/abs/2103.00020) (Radford et al., 2021). CLIP.
- [An Image is Worth 16x16 Words](https://arxiv.org/abs/2010.11929) (Dosovitskiy et al., 2020). Patches and the vision transformer.
- [Visual Instruction Tuning](https://arxiv.org/abs/2304.08485) (Liu et al., 2023). LLaVA, the simple bridge between a visual encoder and a language model.
- [Sigmoid Loss for Language Image Pre-Training](https://arxiv.org/abs/2303.15343) (Zhai et al., 2023). SigLIP.
