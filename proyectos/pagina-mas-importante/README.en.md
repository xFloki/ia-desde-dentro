# The most important page

Give it a folder of pages that link to each other, such as a website, a wiki or your notes, and it tells you which are the most important. It does not read what they say: it only looks at who links to whom. It is the idea Google started with, PageRank.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/pagina-mas-importante.html"><img src="../../docs/readme/proyectos/pagina-mas-importante.gif" width="640" alt="The most important page: PageRank: which page matters most, without reading it."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: pagerank -->
**Lab.** [Draw a website, let surfers loose and cheat](https://xfloki.github.io/ia-desde-dentro/en/proyectos/pagina-mas-importante.html#laboratorio)
<!-- /laboratorio -->

On your computer, without installing anything:

```bash
python proyectos/pagina-mas-importante/pagerank.py                 # las páginas de este curso
python proyectos/pagina-mas-importante/pagerank.py ~/mis-apuntes   # cualquier carpeta con .md o .html
python proyectos/pagina-mas-importante/pagerank.py --examen        # ¿cuadran las cuentas? ¿se puede hacer trampa?
```

With this course, the [transformer](../../modulos/07-transformer/README.en.md) module comes first, with 13.3% of the visits: almost everything that comes after it takes it as read.

## The basics

| Question | Answer |
|---|---|
| Whose is it? | The program is ours. The idea is PageRank, the one Google started with. There is no network. |
| What did it learn from? | It does not learn. It does the sums with the links you give it. |
| What can it do? | Rank pages by who links to whom. |
| Why does it fail? | It does not read what they say. A link that criticises a page counts the same as one that recommends it. |

## How it works

**A surfer who clicks at random.** Imagine someone who opens a page, chooses one of its links at random, clicks it, and so on without stopping. Now and then, 15 clicks out of every 100, they get bored and jump to any page at all. After a huge number of clicks, on which page will they have spent the most time? That is the most important one.

**There is no need to let the surfer loose.** Each page's visits are shared out equally among its links. If you start with the same amount for all of them and repeat the sharing, the numbers stop moving after a few dozen rounds: with this course, 44. The exam also lets a real surfer loose, 200,000 clicks, and the largest difference from the calculation is 0.14 points.

**Why counting links is not enough.** A link from a heavily visited page is worth more than ten from pages nobody sees. And a page that links to forty others splits its visits into forty small pieces. That is why "Fine-tuning" comes seventh with only 3 links, ahead of many pages that receive more: one of those three comes from the transformer.

**Random jumps fix two problems.** Without them, a page with no outgoing links would be a well where the surfer gets trapped, and two pages that only link to each other would keep all the visits. With more jumps everything evens out: with half the clicks jumping, the transformer drops to 6.7%; with one in a hundred, it rises to 17.3% and more rounds are needed.

**It is a Markov chain.** Where the surfer will go depends only on where they are now, not on how they got there. What PageRank calculates is where they end up spending their time in the long run, its stationary distribution. The same sums appear in [graph networks](../../modulos/27-redes-de-grafos/README.en.md), where each node also mixes what reaches it from its neighbours.

## Can you cheat?

Counting links is easy to fool: all you have to do is create fake pages that link to yours. The exam tests it with the project page that had the fewest visits, the 47th of 66 (the course's links on that day are in [`curso.json`](curso.json), so that the figures do not change as it grows):

| Fake pages | Counting links | PageRank | Jumping only to trusted pages |
|---|---|---|---|
| 0 | 46 | 47 | 47 |
| 10 | 2 | 14 | 47 |
| 50 | 1 | 5 | 47 |
| 200 | 1 | 2 | 47 |

**PageRank holds up better, but not completely.** Nobody links to the fake pages, so they have only what reaches them through the random jumps. With 10 fakes that is not much. With 200, on a website of 66, they are most of the pages, and the jumps feed them well.

**The defence: jump only to trusted pages.** If the surfer, when bored, only lands on known pages, the fake ones receive nothing to share out and the trick does not work. That variant, personalised PageRank, is the basis of TrustRank and of recommendations of the kind "what people who read the same as you are reading".

## Where it fails

**It does not know what anything is about.** An important page on a topic you are not looking for is still important. Search engines combine this with how well a page matches your search, as in [module 12](../../modulos/12-busqueda-vectorial/README.en.md).

**It only sees what is in the folder.** Links to other websites do not count, and a page you can only reach from outside looks abandoned.

**Links are not votes.** "Look how bad this is" is also a link. PageRank does not tell a recommending link from a complaining one.

**New means invisible.** A page that has just been written has no links yet. In the lab, each new page starts with only what reaches it through the jumps.

## Going further

- **No programming.** In the lab, make two pages link only to each other and lower the jumps to 0. What happens to the others?
- Give it your notes, an exported wiki or the `docs` folder of any project. Does what you expected come first?
- Change `SALTO` and see how many rounds are needed. Why does it take longer the less it jumps?
- Make the links in the first half of a page worth twice as much as the ones at the end, as if people clicked more on what is at the top.
