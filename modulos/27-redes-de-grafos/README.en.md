# 27 · Graph networks

How does a network learn from something that is neither a row nor a grid, like a network of friends or a molecule? By letting each point ask its neighbours.

It helps to have read [Classic architectures](../03-arquitecturas-clasicas/README.en.md) and [Attention](../06-atencion/README.en.md) first.

## The idea

You have 300 scientific papers and want to know which topic each one belongs to. Only 15 are labelled, and the text gives very weak clues. But there is something else: you know who cites whom. A paper cited by five biology papers is probably about biology.

That is a **graph**: points, called nodes, joined by lines, called edges. A **graph network** uses both things at once, what each node says and whom it keeps company with.

The project [The most important page](../../proyectos/pagina-mas-importante/README.en.md) uses a graph like this, the links of a website, to find its key pages.

<!-- pregunta: apuesta -->
**Reading only the words gets 43% of the topics right. How many does someone get right who ignores the words and looks only at the links?**

- **A.** Fewer: without reading you cannot know what something is about
- **B.** About the same
- **C.** About twice as many

<details><summary>Answer</summary>

**C.** 92%, without reading a single word. In this data each paper mostly cites others on its own topic, and that is more informative than an ambiguous text. The graph network, which uses both, reaches 93%.

</details>
<!-- /pregunta -->

## How it works

### Message passing

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/27-paso-de-mensajes-oscuro.svg">
  <img alt="Node A has three neighbours, B, C and D, with vectors 0.9 and 0.1; 0.6 and 0.4; 0.3 and 0.7. Their average is 0.6 and 0.4. It is mixed in equal parts with A's vector, 0.2 and 0.8, and A's new vector is 0.4 and 0.6." src="../../docs/en/diagramas/27-paso-de-mensajes-claro.svg" width="640">
</picture>

Each node starts with a vector, for example its words. On each round it does three things: it receives its neighbours' vectors, sums them up, and updates its own. The best-known version, the GCN, boils down almost entirely to an average (the original weights things slightly differently, according to how many neighbours each end has):

$$H' = \text{relu}(\hat{A}\,H\,W)$$

$H$ has one row per node. $\hat{A}$ is the table of links, with each node counted as its own neighbour, and divided so that each row adds up to 1. Multiplying by it means averaging the neighbours. $W$ holds the weights that are learned, the same for every node.

After one round, each node knows about its neighbours. After two, about its neighbours' neighbours.

<!-- animacion: mensajes-grafo -->
<img alt="The nodes of a graph gather what their neighbours know, mix it with their own and repeat. After many rounds they all end up almost the same." src="../../docs/animaciones/gif/mensajes-grafo.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/27-redes-de-grafos.html#animacion)
<!-- /animacion -->

<!-- laboratorio: grafo -->
**Lab.** [Label two nodes and watch it spread](https://xfloki.github.io/ia-desde-dentro/en/modulos/27-redes-de-grafos.html#laboratorio)
<!-- /laboratorio -->

### What you already knew was a graph

A convolution is message passing on a grid, where a pixel's neighbours are the ones around it and each position has its own weight. Attention is message passing on a graph where everyone is connected to everyone, and where it also learns whom to listen to. What changes between architectures is who talks to whom.

### Three different questions

- **About a node.** What is this paper about? Is this account fake?
- **About a link.** Do these two people know each other? Will they like this film? The [next module](../28-recomendacion/README.en.md) is about that.
- **About the whole graph.** Is this molecule toxic? The vectors of all the nodes are combined into one.

## In the code

```bash
python modulos/27-redes-de-grafos/grafos.py
```

In [`grafos.py`](grafos.py) the whole round is two multiplications (ask the neighbours, then make something of it):

```python
h = Tensor(normalizar(A)) @ h  # preguntar a los vecinos
h = capa(h)                    # y sacar algo en claro
```

Two worlds are compared. In one, papers cite others on their own topic. In the other, almost always papers on other topics.

| Accuracy with 15 labels | Cites its own | Cites the others |
|---|---|---|
| Words only | 43% | 43% |
| Links only, no network | 92% | 31% |
| Graph network (average) | **93%** | 39% |
| Graph network, keeping its own part separate | 69% | **53%** |

The last row stores a node's own information and its neighbours' in separate places, instead of taking a single average. That way it can learn that having neighbours on one topic is a sign of *not* being about that topic. In exchange it has twice as many weights and, with 15 examples, it does worse in the easy case.

Look at the second row too: spreading labels along the links, without training anything, almost ties with the network. Always try that first.

## Where it fails

**More rounds is not better.** Averaging averages ends up making everyone the same:

| Rounds | Distance between two papers | Network accuracy |
|---|---|---|
| 1 | 1.46 | 78% |
| 2 | 0.85 | 93% |
| 4 | 0.43 | **96%** |
| 8 | 0.18 | 86% |

This is called over-smoothing. There is a similar problem that is not the same one: what arrives from thousands of distant nodes has to fit in a vector of fixed size, and gets lost.

**There are graphs it cannot tell apart.** If all the nodes start out the same, a ring of six and two rings of three look identical to it: in both cases each node sees two neighbours just like itself. The program checks this, and the same numbers come out to the last decimal. In chemistry that matters, because they are different molecules.

**The exam is easily contaminated.** Nodes are not independent. If an account in the exam is linked to one in the training set, the model gets a hint. That is only valid if those links will also be there when it is used for real.

**You do not always need the fashionable model.** Graph transformers connect every node to every other and add clues about position. But when the classic networks in this module have their details well tuned, they match or win on [17 of 18 node datasets](https://arxiv.org/abs/2406.08993).

## Exercises

1. Lower the labels from 5 to 1 per topic. Which holds up better, the network or label spreading?

   <details><summary>Hint</summary>

   It is the `por_tema` argument of `repartir`. The network wins by a little: 74% against 71% with one, and 85% against 81% with two. It also looks at each paper's words, while spreading looks only at the links. Try several seeds, because with one example per topic it matters a lot which one you get.

   </details>

2. Change the average to a sum in `normalizar`. What happens to nodes with many neighbours?

   <details><summary>Hint</summary>

   The sum tells "three neighbours" from "six neighbours", and the average does not. But the numbers grow with every round.

   </details>

3. Get the network to tell the ring of six from the two rings of three.

   <details><summary>Hint</summary>

   The failure comes from all the nodes starting out the same. Give them something different at the start, for example how many triangles each one takes part in: the diagonal of `A @ A @ A`.

   </details>

## Further reading

- [Semi-Supervised Classification with Graph Convolutional Networks](https://arxiv.org/abs/1609.02907) (Kipf and Welling, 2016). The GCN, the one programmed here.
- [Neural Message Passing for Quantum Chemistry](https://arxiv.org/abs/1704.01212) (Gilmer et al., 2017). Gave message passing its name.
- [How Powerful are Graph Neural Networks?](https://arxiv.org/abs/1810.00826) (Xu et al., 2018). Which graphs cannot be told apart, and why.
- [On the Bottleneck of Graph Neural Networks](https://arxiv.org/abs/2006.05205) (Alon and Yahav, 2020). The bottleneck for distant information.
- [Classic GNNs are Strong Baselines](https://arxiv.org/abs/2406.08993) (Luo et al., 2024). The classics, well tuned, hold their own.
