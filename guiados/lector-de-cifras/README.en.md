# A network that reads your handwriting

You are going to program a neural network by hand: the numbers that go in, the bet, the error and the correction. At the end you draw a digit and a network you trained yourself reads it.

<!-- pasos -->

## 1. From drawing to numbers

<!-- paso: preparar -->

A network does not see drawings, only numbers. Ours are 8 × 8 squares, and each one says how much ink there is, from 0 to 16.

There are 1,797 digits handwritten by real people. Get them ready the way the network expects: 64 numbers in a row, between 0 and 1. The function is called `preparar` (prepare).

<!-- juega -->

**Now draw.** Write a digit and see what is left of it. With so few squares, a 4 and a 9 look very alike. That is all the network will have to decide with.

## 2. Make it bet

<!-- paso: apostar -->

The network multiplies each square by a weight and adds everything up. There are ten sets of weights, one per digit, so ten scores come out.

Loose scores do not say much. `apostar` (bet) turns them into probabilities: all positive and adding up to 1. This function is known as softmax, and it is the one a language model uses to [choose the next word](../../modulos/08-generacion/README.en.md).

<!-- juega -->

**Now draw.** It bets, but with no judgement: its weights are random numbers. Getting it wrong is normal.

## 3. How wrong it is

<!-- paso: medir -->

To improve, it needs a number that says how badly it is doing. We look at the probability it gave to the correct digit and take minus the logarithm. That is `medir` (measure).

If it was sure and right, the error is almost 0. If it was sure and wrong, it is huge. Being wrong with doubts costs less than being wrong with great confidence.

<!-- juega -->

**Now look.** Go through the drawings and find one with a very high error. The yellow dot shows where it falls on the curve.

## 4. Make it learn

<!-- paso: corregir -->

The blame (`culpa`) is the difference between what it said and what it should have said. Multiplying it by the input tells us how much each weight contributed, and in which direction.

We move every weight a little the other way. Once makes no visible difference. A hundred times does. This is [gradient descent](../../modulos/01-aprender-de-datos/README.en.md), and it is also how the enormous networks are trained.

<!-- juega -->

**Now train it.** The ten drawings below are its weights: green is where it wants to see ink. At first they are noise and little by little shapes appear. Draw something after about a hundred rounds. Then start from zero with a very high rate.

## 5. Another layer

<!-- paso: capa -->

So far each digit has a single template. But there are sevens with a bar and sevens without, and one template cannot be both.

The solution is to put 32 detectors in the middle that look for pieces, and decide from what they say. For this to be of any use, a detector that sees nothing has to stay quiet. Without that cut at 0, two layers in a row would do the same as one. `capa` means layer.

<!-- juega -->

**Now draw.** Each bar is a detector. Draw a 1, erase it and draw a 0: different ones speak. They still look at random, because nobody has trained them.

## 6. Passing the blame back

<!-- paso: dos-capas -->

How do you correct a detector that sits in the middle and does not bet on any digit? You pass it the blame from the digits it helped, in proportion to its weight in each one. And if it was quiet, it pays nothing.

That is [backpropagation](../../modulos/02-redes-neuronales/README.en.md). It makes no difference whether there are two layers or a hundred: the blame passes from each one to the one before.

<!-- juega -->

**Now train it.** Compare it with step 4 after 300 rounds. It wins here, but only just: 91% against 89%. There is not much more to squeeze out of 8 × 8 drawings. Draw, find a digit it always gets wrong and think about why.

<!-- /pasos -->

## It is yours

You have written and trained a neural network without any learning library. The program needs NumPy: `pip install numpy` and then `python mi_red.py`. It trains in a couple of seconds.

**To take it further:**

- Change `OCULTAS` (hidden) to 8 and to 128. When does it stop being worth it?
- Print all the digits it gets wrong in the terminal. Could you read them?
- Train it with only 100 drawings and see how much it loses.

The big version, with 60,000 digits of 28 × 28 and filters that sweep across the drawing, is in [Read your handwriting](../../proyectos/lee-tu-letra/README.en.md).

The digits are by E. Alpaydin and C. Kaynak, [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), from the UCI Machine Learning Repository, under the [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) licence.
