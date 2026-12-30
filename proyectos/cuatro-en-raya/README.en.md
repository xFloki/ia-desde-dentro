# Connect Four

A network that has learned to play on its own, without seeing human games or any strategy advice. Play against it.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/cuatro-en-raya.html"><img src="../../docs/readme/proyectos/cuatro-en-raya.gif" width="640" alt="Connect Four: Play against a network that taught itself."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: raya -->
**Lab.** [Play against the network and see what it is thinking](https://xfloki.github.io/ia-desde-dentro/en/proyectos/cuatro-en-raya.html#laboratorio)
<!-- /laboratorio -->

```bash
python proyectos/cuatro-en-raya/jugar.py                     # en la terminal
python proyectos/cuatro-en-raya/jugar.py --torneo            # la pone a prueba contra otros programas
python proyectos/cuatro-en-raya/entrenar.py --minutos 45     # empieza de cero
```

`entrenar.py` replaces the weights that come with the project. If you want to keep them, copy `pesos.npz` first.

## The basics

| Question | Answer |
|---|---|
| Whose is it? | Ours, trained from scratch with [`minia`](../../minia/README.en.md). The recipe is AlphaZero's, by DeepMind; the program and the network are not. |
| What did it learn from? | From about 200,000 games against itself. It has seen none played by people, and it does not learn from yours. |
| What can it do? | Say which column it likes and who is winning. Then it imagines moves to check. |
| Why does it fail? | It imagines some moves, not all of them. A trap that lies beyond them gets past it. |

## How it works

It is the recipe of [AlphaZero](https://arxiv.org/abs/1712.01815), the program that learned chess, shogi and Go by playing against itself, reduced to a small game. It has two pieces that teach each other.

**Intuition** is a network of 107,000 parameters. It sees the board and answers two things: which columns it likes and who it thinks is winning. Before thinking, it looks with the same filters at each of the 69 lines of four that fit on the board. It is the idea of convolution, adapted to what matters here. It is also some help we give it: it knows from the outset which squares form a line, and AlphaZero's network had no such clue.

**Search** checks that intuition. It imagines moves, replies and replies to the replies, and spends more time on what looks promising. Each simulation chooses the move with the best

$$\text{average} + c \cdot \text{intuition} \cdot \frac{\sqrt{N}}{1 + n}$$

The average is how that path has gone so far, $N$ the visits to the position, $n$ the visits to that move and $c$ how much to explore. What has been visited little gets a push, and that push fades as it is visited.

There is only one rule put in by hand: if it can win on this turn, it wins. Without it, it sometimes left it for later, because winning later seemed just as good.

Learning is a circle ([`entrenar.py`](entrenar.py)):

1. It plays hundreds of games against itself, using the search on every move.
2. It trains the network so that its intuition resembles what the search decided, and its forecast, who won in the end.
3. With better intuition, the search gets further. Back to step 1.

Nobody tells it that the centre is good or that three in a row has to be blocked. All it receives is the result of each game ([module 19](../../modulos/19-refuerzo/README.en.md)).

## How well it does

The one that comes with the project played about 200,000 games against itself, in a little under an hour and on two cores. A hundred games against each opponent, starting half of them:

| Opponent | Intuition only | Looking at 200 positions |
|---|---|---|
| Plays at random | wins 98, draws 1 | wins 100 |
| Calculates 2 moves | wins 81, draws 7 | wins 95, draws 3 |
| Calculates 4 moves | wins 71, draws 7 | wins 92, draws 2 |
| Calculates 6 moves | wins 72, draws 6 | **wins 91, draws 3** |

The left-hand column is the striking one: without calculating anything, just looking at the board, it wins seven out of ten games against a program that examines every move up to six ahead. Searching gives it the rest.

With a hundred games per cell, three or four up or down mean nothing. And these opponents calculate, but do not understand: beyond what they can see, all positions look the same to them.

## Where it fails

**Without searching, it gets distracted.** Choose "Nothing: intuition only" and set up a double threat. The network sees patterns, it does not calculate.

**It is not perfect.** 7×6 Connect Four has been solved since 1988: whoever starts in the centre wins if they never slip up. This network can slip up, and a program that calculates to the end always beats it if it goes first.

**It only knows this.** Change the board to 8×8 and it is useless: it has to be trained again.

## Going further

- **No programming.** On the page, beat it twice in a row without letting it think. Then let it think and repeat the same moves.
- Train with `--simulaciones 16` and with `256` for the same amount of time. Is it better to play more games or to think harder about them?
- Remove the mirror from `estudiar`. How much longer does it take to learn?
- Change the rules in `juego.py`: for example, whoever makes four loses. The rest of the code is not touched.
