# 32 · Clustering and reduction

What can you learn from data if nobody has said what it means? You can look for groups, sum up many numbers in a few, and point out what does not fit.

It helps to have read [Embeddings](../05-embeddings/README.en.md) first.

## The idea

You are given 180 customer messages and nobody has classified them. Are there topics? If each message is a point in space, as in [module 5](../05-embeddings/README.en.md), the ones about the same thing should land close together. Looking for groups means looking for clumps.

The problem is that there is no right answer to compare with. Groups will always come out, because you asked for them. Whether they mean anything is another matter.

<!-- pregunta: apuesta -->
**A classifier with labels gets the topic of 79% of these messages right. If we cluster the same vectors without saying what the five topics are, how closely will the groups match them?**

- **A.** Around 80%: the vectors are the same
- **B.** Around 60%
- **C.** Around 40%

<details><summary>Answer</summary>

**C.** Between 35% and 49% depending on how it starts, and sharing them out at random would give 28%. The information is in the vectors, and the classifier proves it. But the messages also resemble each other in tone, length or wording, and nobody has told it that what matters is the topic.

</details>
<!-- /pregunta -->

## How it works

### k-means: two steps that repeat

You place $k$ centres. Each point signs up to its nearest centre. Each centre moves to the average of its points. You repeat until nobody moves.

<!-- animacion: k-medias -->
<img alt="Some centres placed at random. Each point chooses the nearest, each centre goes to the average of its points, and this repeats until nothing changes. A bad start gets stuck." src="../../docs/animaciones/gif/k-medias.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/32-agrupar-y-reducir.html#animacion)
<!-- /animacion -->

<!-- laboratorio: grupos -->
**Lab.** [Place the centres and see where they end up](https://xfloki.github.io/ia-desde-dentro/en/modulos/32-agrupar-y-reducir.html#laboratorio)
<!-- /laboratorio -->

The end depends on the beginning. With four very clear clouds, starting at random finds them 66% of the time. The usual improvement, **k-means++**, places each new centre far from the ones already there, and rises to 94%. Even so, the normal thing is to repeat it ten times and keep the best.

### PCA: keeping what varies most

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/32-pca-oscuro.svg">
  <img alt="A cloud of points stretched out diagonally. The first axis follows the direction in which it varies most. Each point is projected onto that axis: its position along it is what is kept, and the distance to the axis, in a dashed line, is what is lost." src="../../docs/en/diagramas/32-pca-claro.svg" width="640">
</picture>

If you measure the height and arm span of a lot of people, you hardly need one of the two, because they go together. **Principal component analysis** (PCA) finds the direction in which the data varies most, then the next one, and throws away the ones that hardly change. It comes straight out of the SVD:

```python
_, s, V = np.linalg.svd(X - self.media, full_matrices=False)
```

The rows of `V` are the axes, and the squares of `s` say how much variation each one carries.

### t-SNE and UMAP: maps for looking at

PCA only knows how to rotate and flatten. **t-SNE** and **UMAP** do something else: they place the points on a sheet of paper, trying to let each one keep its neighbours. The maps look very striking. Use them for looking and for asking yourself questions, not for measuring: neither the size of the clumps nor the distance between them can be read. It is often said that UMAP does preserve the overall shape, but [the difference came from how each one starts](https://dkobak.github.io/pdfs/kobak2021initialization.pdf). Starting at random, both lose it.

## In the code

```bash
python modulos/32-agrupar-y-reducir/agrupar.py
```

Everything is programmed from scratch in [`agrupar.py`](agrupar.py), t-SNE included.

**The messages.** It uses the vectors from the [message classifier](../../proyectos/clasificador-de-mensajes/README.en.md). Some groups make sense: in one, 24 out of 36 are returns, and in another, 20 out of 35 are about accounts. Others are a jumble.

**How many numbers are needed.** The vectors have 384. With 100, 92% of the variation is kept, and with 30, 60%. But careful, that is on the same messages the axes were computed with. Computing them with 120 and looking at the other 60, 100 numbers keep only 57%. To summarise well you need many more examples than axes. Then it does help to make searches faster. What gets thrown away is not always what is surplus: PCA keeps what varies most, which may not be what interests you.

**Finding the odd one out.** Among 2,000 payments there are 20 strange ones. Each of their measurements is normal on its own, but together they do not fit, like a small purchase with the time and place of a large one:

| What is looked at | Odd ones among the 20 most suspicious |
|---|---|
| The most extreme value | 0 |
| The distance to the average | 0 |
| **What PCA cannot rebuild** | **15** |

PCA learns how the measurements usually go together. When an odd payment is compressed and decompressed, what comes out is not what went in. It is not the only way: the Mahalanobis distance, which also looks at how they go together, does slightly better here. And the result changes a lot with the data, from 2 to 20 hits over twenty repetitions. It is the idea of the [autoencoder](../03-arquitecturas-clasicas/README.en.md). Another widely used one, the **isolation forest**, cuts the data at random with [trees](../31-arboles-y-tablas/README.en.md): odd things end up alone in few cuts.

No method always wins. In a [comparison with 57 datasets](https://arxiv.org/abs/2206.09426), none of the ones without labels stood out, and with 1% of the odd cases already flagged, most of the ones that mix those few labels with the unlabelled data beat them. Labelling a few pays off more than changing algorithm.

## Where it fails

**You have to tell it how many groups.** The **silhouette** helps you choose: it measures whether each point is closer to its own group than to the one next door, from −1 to 1. Here it never goes above 0.045 with any number of groups, so it does not help. Beware of reading too much into it: with hundreds of dimensions all distances look alike, and the silhouette comes out low even if there are groups. With five made-up groups that k-means separates without a single mistake, it does not reach 0.1.

You may be taught the **elbow method**: plotting the error for each $k$ and choosing where the curve bends. [Better not to use it](https://arxiv.org/abs/2212.12189): the curve bends in a similar way even when there are no groups.

**In two dimensions, chance looks as if it has groups.** We made points of pure noise in 30 dimensions and looked for eight groups:

| Where they are looked for | Silhouette |
|---|---|
| In the 30 dimensions | 0.03 |
| On the PCA map | 0.34 |
| On the t-SNE map | 0.34 to 0.37 |

On the map they look far more real, and there is nothing there. It is down to the two dimensions: random points created directly on a plane give 0.33. Cluster in the original space and use the map only for showing it.

**It looks for balls.** k-means divides space with straight lines. With two interlocking moons it gets 80% right, and a density-based method, **DBSCAN**, 100%. But DBSCAN asks for a radius, and is unforgiving: with half of it, it sees 10 groups, and with more than double, just one.

**The groups come without a name.** Someone has to read a few from each one and decide whether they are any use. These days people ask a language model for a first name, and check it.

## Exercises

1. Cluster the messages into 20 groups and name them by hand. Does it take you less time than labelling the 180 one by one?

   <details><summary>Hint</summary>

   Print the three messages closest to each centre. It is the cheapest way of getting to know new data.

   </details>

2. Multiply one of the two coordinates of the four clouds by 100 and cluster again. What happens?

   <details><summary>Hint</summary>

   The distance only sees the large coordinate. That is why columns are scaled before clustering, unless they already have the same units.

   </details>

3. In the search for odd payments, change the number of PCA axes from 2 to 1 and to 5.

   <details><summary>Hint</summary>

   The data was created with two hidden causes. With one axis it cannot explain what is normal; with five it also explains what is odd.

   </details>

## Further reading

- [k-means++: The Advantages of Careful Seeding](https://theory.stanford.edu/~sergei/papers/kMeansPP-soda.pdf) (Arthur and Vassilvitskii, 2007). Starting well, with guarantees.
- [Visualizing Data using t-SNE](https://www.jmlr.org/papers/v9/vandermaaten08a.html) (Van der Maaten and Hinton, 2008). The method, told by its authors.
- [How to Use t-SNE Effectively](https://distill.pub/2016/misread-tsne/) (Wattenberg, Viégas and Johnson, 2016). An interactive article on how not to be fooled.
- [UMAP](https://arxiv.org/abs/1802.03426) (McInnes, Healy and Melville, 2018). The most widely used alternative today.
