# Cars that learn to drive

Eighty cars that start out crashing and within a few generations go round the track on their own, without anyone explaining anything to them.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/coche-que-aprende.html"><img src="../../docs/readme/proyectos/coche-que-aprende.gif" width="640" alt="Cars that learn to drive: Eighty cars learn to lap the track on their own."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: coches -->
**Lab.** [Draw your own track and watch them learn](https://xfloki.github.io/ia-desde-dentro/en/proyectos/coche-que-aprende.html#laboratorio)
<!-- /laboratorio -->

```bash
python proyectos/coche-que-aprende/coche.py                              # aprende en un circuito, unos 10 segundos
python proyectos/coche-que-aprende/coche.py --circuitos ocho dientes     # aprende en dos a la vez
python proyectos/coche-que-aprende/coche.py --examen                     # ¿sabe conducir, o se sabe el circuito? Unos 3 minutos
```

```text
generación   0   el mejor da  0.63 vueltas   █████
generación   5   el mejor da  0.71 vueltas   ██████
generación  10   el mejor da  1.64 vueltas   █████████████
```

(It prints the best car of each generation and how many laps it does.) Between generation 5 and 10 one of them discovers how to take the bend that was killing them all. By the next one, its children already know how.

## The basics

| Question | Answer |
|---|---|
| Whose is it? | Ours, made from scratch. Each car is a network of 90 numbers, and it uses nobody else's model or data. |
| What did it learn from? | By driving. It sees no examples: eighty cars try, and the ones that get furthest are copied with small changes. |
| What can it do? | Turn eight numbers (seven distances and its speed) into steering wheel and pedal. |
| Why does it fail? | It only cares about getting far, so it swerves. And depending on how it starts, it sometimes gets stuck at a bend. |

## How it works

**What it sees.** Seven sensors measure how much road is left in seven directions. The eighth piece of data is its speed. It does not see the track from above and does not know where it is on it.

**What it decides.** A network of eight neurons turns those eight numbers into two: how much to turn the wheel and how hard to press the pedal. That is 90 numbers in all. A car is those 90 numbers, and nothing else.

**How it learns.** There is no gradient here, unlike in [almost the whole course](../../modulos/02-redes-neuronales/README.en.md). It is evolution:

1. Eighty random cars drive until they crash or time runs out.
2. The ten that get furthest are the parents.
3. The two best go through as they are. The other 78 are copies of a parent with 30% of their numbers changed a little.
4. Start again.

In [`coche.py`](coche.py), breeding a generation takes four lines:

```python
mejores = genes[np.argsort(-notas)[:padres]]
hijos = mejores[rng.integers(0, padres, len(genes) - elite)]
toca = rng.random(hijos.shape) < 0.3
return np.vstack([mejores[:elite], hijos + toca * cambio * rng.normal(size=hijos.shape)])
```

It is useful when you cannot work out which way to improve, only who did best. Crashing has no derivative. The price is that each improvement has to be found blindly: with 90 numbers it goes well; with the millions of a large network, it usually works out far more expensive than the gradient.

## Can it drive, or does it know the track?

Five champions from each track, tested on all four ("Bends" is the `ocho` track in the program). The table counts how many complete a lap:

| Learned on | Oval | Bean | Bends | Teeth |
|---|---|---|---|---|
| Oval | 5 | 0 | 0 | 0 |
| Bean | 5 | 3 | 2 | 0 |
| Bends | 5 | 0 | 5 | 0 |
| **Teeth** | 5 | 3 | 5 | **5** |
| Bends and teeth | 5 | 4 | 4 | 4 |

A car raised on the oval cannot drive: it knows how to keep turning the same way. One raised on the difficult track manages on almost any of them, without having seen them. It is the usual [overfitting](../../modulos/01-aprender-de-datos/README.en.md), and so is the solution: **the variety it learns with matters more than the hours it puts in**.

It is five champions per row. A 3 and a 4 are the same thing; a 0 and a 5 are not.

## Where it fails

**Luck counts for a lot.** Of five attempts on the bean, two were stuck on the same bend for 40 generations. They all descend from the one that did best at the start, and if that one was on the wrong path, there is no variety to get out of it. Raising "how much the children change" helps them escape and spoils what was already working.

**It rewards what it measures.** Only distance counts. Nobody has asked it to drive smoothly, and that is why it jerks the wheel ([module 19](../../modulos/19-refuerzo/README.en.md)).

**It is not a car.** There are no other cars, no pedestrians, no rain, no skidding. The sensors are never wrong. Going from a simulator to the world is the hard part.

## Going further

- **No programming.** On the page, draw an easy track and, once they have mastered it, switch to "Sawteeth". Then do it the other way round.
- Remove sensors from `RAYOS`. How few make it stop learning?
- Take off a little reward for each jerk of the wheel and see whether it drives better or just more slowly.
- Add crossover: let each child take half its numbers from one parent and half from another. Does it learn sooner?
