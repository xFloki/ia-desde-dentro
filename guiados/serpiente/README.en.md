# A snake that teaches itself

It starts out unable to move. In six steps you give it a body, eyes and a memory, and let it play until it learns. Nobody explains the rules: it only gets a reward for eating and a punishment for crashing.

<!-- pasos -->

## 1. Make it move

<!-- paso: avanzar -->

The board is a grid and the head is on a square `(x, y)`. `x` grows to the right and `y` grows downwards. The heading (`rumbo`) is a number: 0 up, 1 right, 2 down and 3 left.

The list `RUMBOS` says how much `x` and `y` change with each heading. Complete `avanzar` (move forward) so that it returns the next square.

<!-- juega -->

**Now you play.** Press “Play” and steer it with the arrow keys. Try leaving the board: nothing happens, because it does not know what a wall is yet.

## 2. Make it crash

<!-- paso: chocar -->

Without danger there is nothing to learn. `choca` (does it crash?) has to say whether a square is deadly: because it is off the board or because the body is there.

One detail: the last square of the body does not count. By the time the head arrives, the tail has moved away.

<!-- juega -->

**Now you play.** How long can you last? Write down your best game. Three steps from now you will compare it with the snake's own.

## 3. Make it see

<!-- paso: mirar -->

The snake will not see the whole board. Five facts are enough: whether there is danger ahead, to the left and to the right, and which way the food is.

With so little, there are only 72 possible situations. That way it can learn by heart what to do in each one, with no need for a neural network. Choosing well what a program sees often saves a lot of work later.

`donde` (where) already gives you the food. You fill in the three dangers.

<!-- juega -->

**Now you play.** The marked squares are what it is looking at: a cross for danger and a circle for a free square. Steer it into a corridor made of its own body. Can it know there is no way out?

## 4. Make it decide

<!-- paso: elegir -->

For each situation, the snake keeps three scores: go straight, turn left or turn right. Normally it picks the highest.

But if it always does what it already thinks is best, it never discovers anything new. So every now and then it tries something at random. That balance between exploiting and exploring appears in almost everything that learns by trial and error.

<!-- juega -->

**Now watch.** It plays on its own, with every score at zero. With 0% randomness it always goes straight into the wall. Turn up the randomness: it lasts longer, but gets nowhere.

## 5. Make it learn

<!-- paso: aprender -->

This is the important step. After each move it knows three things: what it did, what reward it got and what situation it is in now. With that it corrects its score.

The new score aims at the reward it just got plus a share of the best it expects afterwards. That share is `PACIENCIA` (patience): thanks to it, turning towards the food gains value even if the reward comes five moves later. And it does not fully trust each experience: it only moves a little closer, as much as `RITMO` (rate) says.

This method is called Q-learning. The full explanation is in [Reinforcement learning](../../modulos/19-refuerzo/README.en.md).

<!-- juega -->

**Now train it.** Press “Train” five or six times and watch how its play changes. Then wipe everything, set patience to 0 and train again: it only cares about what is right next to it. How much less does it eat?

## 6. Raise it your way

<!-- paso: premios -->

So far the rewards were +10 for eating and −10 for dying. Now you decide, and there is no single right answer.

What you reward is not always what you want. If you only punish death, it learns to go round in circles without eating. If getting closer to the food is worth more than eating it, it pays never to arrive. Anyone who trains a system with rewards faces this.

<!-- juega -->

**Now experiment.** The stage trains it for 200 games with your rewards and compares it with the one from the previous step. Press “Train it again” before you celebrate: with different luck, the result changes.

<!-- /pasos -->

## It is yours

You have written a whole reinforcement learning agent. Run the downloaded program with `python mi_serpiente.py`; it needs nothing else installed.

**To take it further:**

- Change `LADO` (the side of the board) to 20 and see whether what it learnt on a small board works on a big one.
- Make `mirar` see two squares instead of one. How many situations are there now?
- Give it a second reward, for example for passing through the centre.

The finished version, with its exam and its figures, is in [The snake that learns](../../proyectos/serpiente-que-aprende/README.en.md).
