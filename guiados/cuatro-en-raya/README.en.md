# A Connect Four rival that thinks

You are going to program someone who beats you. It starts by playing at random and ends up imagining thousands of positions before each move. In every step you play against what you have just written.

<!-- pasos -->

## 1. Make it fall

<!-- paso: soltar -->

The board has 6 rows of 7 squares. Row 0 is the bottom one. An empty square is 0, one of your pieces is 1 and one of the rival's is −1.

`soltar` (drop) puts a piece in a column and returns a new board. It matters that it is a copy: soon the rival will try out moves in its head without touching the real board.

<!-- juega -->

**Now you play.** For now you move both colours. Fill a column and check that the pieces stack up.

## 2. Make someone win

<!-- paso: ganar -->

On a 6 × 7 board there are exactly 69 ways to get four in a row: horizontally, vertically and along both diagonals. The list `LINEAS` already has them all.

`gana` (does it win?) only has to go through them and see whether one is entirely the same colour.

<!-- juega -->

**Now you play.** You have a rival at last, although it plays at random. Beating it should not be hard.

## 3. Make it finish and block

<!-- paso: jugada -->

Two rules are enough for it to stop being hopeless. If it can win on this move, it wins. If you are about to win on the next one, it blocks you.

Notice how it is written: there is no need to recognise shapes on the board. It tries each column, looks at what would happen and keeps the one that works.

<!-- juega -->

**Now you play.** Try to beat it with a double trap: three pieces along the bottom with both ends open. It can only block one.

## 4. Make it give marks

<!-- paso: valorar -->

Hardly any move wins or loses on the spot. To choose among the rest, it has to give a mark to a half-played board.

The idea: a line that only has my pieces can still become four in a row, and is worth more the more it has. A line with pieces of both colours is no use to anyone.

<!-- juega -->

**Now you play.** The bars are the mark it gives each column. This rival has good taste but does not consider your reply: can you catch it handing you the win? Make it play the one from step 3 as well.

## 5. Make it think

<!-- paso: pensar -->

Now it imagines. It tries a move, then your best reply, then its best reply to yours, and so on as far as it can go. At the end of the path it gives the mark from step 4.

The function calls itself, swapping players. Since what is good for one is bad for the other, changing the sign of the mark is enough. This is called minimax, and it is how chess machines played for decades.

<!-- juega -->

**Now you play.** Start with 1 move and go up. Look at how many boards it checks: almost seven times more with each extra move. When a bar says “loses”, it has already seen how you beat it there.

## 6. Make it stop wasting time

<!-- paso: podar -->

It did not need to look at many of those boards. If it already has a move that guarantees a 5, and in another one it finds that you can hold it to 2, it does not need to know whether you could also hold it to 1.

That is alpha-beta pruning. `alfa` is what it already has for sure and `beta` is the most the other player will allow. When they cross, it stops looking. The move that comes out is the same, only sooner.

<!-- juega -->

**Now you play.** With 4 moves, compare how many boards it looks at with how many it would have looked at without pruning. Then set it to 5 and try to beat it.

<!-- /pasos -->

## It is yours

You have written a player that searches and evaluates. Run `python mi_rival.py` and play against it in the terminal. Nothing else to install.

**To take it further:**

- Change the mark in `valorar` and set both versions against each other with `enfrentar`.
- Make it remember the boards it has already looked at, so it does not work them out twice.
- Give it a time limit instead of a number of moves.

This rival plays by rules you wrote. In [Connect Four](../../proyectos/cuatro-en-raya/README.en.md) the marks come from a network that learnt by playing itself. Try them one after the other.
