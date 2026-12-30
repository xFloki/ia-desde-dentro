# The snake that learns

A snake that cannot play. Nobody tells it the rules: it only gets a reward when it eats and a punishment when it dies. Game by game, it fills in a table of 216 numbers, and with it ends up playing as well as a rule written by hand.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/serpiente-que-aprende.html"><img src="../../docs/readme/proyectos/serpiente-que-aprende.gif" width="640" alt="The snake that learns: A snake learns to play from rewards alone."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: serpiente -->
**Lab.** [Watch it learn, game by game](https://xfloki.github.io/ia-desde-dentro/en/proyectos/serpiente-que-aprende.html#laboratorio)
<!-- /laboratorio -->

On your computer it downloads nothing and takes a few seconds:

```bash
python proyectos/serpiente-que-aprende/serpiente.py             # el examen: cuánto come, y contra quién
python proyectos/serpiente-que-aprende/serpiente.py --ver 300   # la entrena 300 partidas y enseña cómo acaba una
```

## The basics

| Question | Answer |
|---|---|
| Whose is it? | Ours, made from scratch. It is not a network: it is a table of 216 numbers. |
| What did it learn from? | By playing alone. It gets a reward for eating and a punishment for dying, and nothing else. |
| What can it do? | Choose between going straight on, turning left and turning right. |
| Why does it fail? | It only sees one step ahead. It traps itself with its own body without noticing. |

## How it works

It is the reinforcement learning from [module 19](../../modulos/19-refuerzo/README.en.md), in its simplest version: Q-learning with a table.

**What it sees.** It does not see the whole board. It sees three things: whether there is danger one step ahead, to the left and to the right; whether the food is ahead or behind; and whether it is to its left or to its right. That makes 72 different situations.

**What it can do.** Go straight on, turn left or turn right.

**What it learns.** For each situation and each move, a number: how much reward it expects to get from there if it does that. That is 72 × 3 = 216 numbers, all zero at the start. It always plays the move with the highest number, except now and then, when it tries one at random to discover things.

**How it corrects a number.** After each step it looks at what happened: the reward it received (10 if it eats, −10 if it dies, almost nothing if it just moves on) plus the best it expects from the new situation, discounted a little because the future counts for less. It moves the number 20% towards that. That way, the reward for eating spreads backwards, to the steps that led to the food.

**At first it explores a lot.** Half its moves are random. From game 300 it hardly tries anything new and just applies what it knows.

## Does it really learn?

This is how it plays, over 200 games on a 12 × 12 board:

| Who plays | Average meals | Best game | Dies against the wall | Dies against itself |
|---|---|---|---|---|
| At random | 0.1 | 2 | 99% | 1% |
| A rule written by hand | 20.7 | 42 | 5% | 95% |
| The table, after 10 games | 3.2 | 15 | 84% | 14% |
| The table, after 50 games | 8.9 | 27 | 44% | 56% |
| The table, after 200 games | 16.4 | 35 | 1% | 99% |
| The table, after 1,000 games | **21.3** | **47** | 13% | 87% |

The handwritten rule goes towards the food and dodges whatever is right in front of it. The table learns the same thing without being told, and a little more. After a thousand games, which take a couple of seconds, it already eats as much as the rule or slightly more. From then on it goes up and down: with another seed, or after more games, it is sometimes a little below.

**First it learns not to crash.** After 10 games it almost always dies against the wall; after 200, almost never. What kills it then is its own tail, which gets long.

**What it has learned can be read.** For example, in the situation "wall ahead and food to the right" the table says: straight on, −9.7; left, +3.0; right, +12.0. In other words: turn right. Nobody wrote that rule.

## Where it fails

**It sees very little.** It only looks one step ahead. It does not know whether turning will take it into a gap closed off by its own body, and that is why almost all its deaths are against itself. To see that, it would have to be shown more of the board.

**A table can only take you so far.** If you show it the whole board, there are so many different situations that it will never see the same one twice. That is where the table is replaced by a neural network, which behaves alike in similar situations: it is what DeepMind did in 2015 with the Atari games.

**The reward is everything.** It learns exactly what the reward asks for. If you reward staying alive and give nothing for eating, it learns not to crash and only eats in passing. Since it cannot see its hunger, it almost always ends up starving. You can try it in the lab. It is reward hacking, which happens to large models too ([module 19](../../modulos/19-refuerzo/README.en.md)).

## Going further

- **No programming.** In the lab, press "Learn" and watch the bars: they are the three numbers for the situation it is in. At first they are zero; later they decide for it.
- Change the punishment for dying to −1 and repeat the exam. Does it die more?
- Set `gamma` to 0: only the immediate reward matters to it. Does it reach the food if it is far away?
- Add to what it sees whether there is danger two steps away (it multiplies the states) and compare.
