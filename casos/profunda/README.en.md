# The network born asleep

A network with seven layers does no better than a coin. Training it longer changes nothing.

<!-- aviso -->

**Teo, laboratory:** I wanted the network to separate two spirals, and I gave it seven layers to be on the safe side. It gets half of them right, the same as tossing a coin. I left it training for three times as long and it has not moved at all. With a toy network it worked.

<!-- arreglo -->

The weights each layer is born with are set by `iniciar`. They are so small that each layer lets through a bit less signal than the one before. Almost nothing reaches the seventh, and the corrections fade in the same way on the way back.

Change it so that each layer lets out about as much signal as it takes in.

<!-- explicacion -->

Each layer multiplied the signal by a very small number. Seven times in a row, that is almost zero. With no signal there are no corrections, and with no corrections nothing is learnt. This is called the **vanishing gradient**, and here the **initial weights** were to blame.

Measuring what comes out of each layer before training gives it away. The check takes a second and saves you hours of waiting.

Weights that are too large are no good either: the signal grows at every layer until it blows up. The right size depends on how many inputs each neuron has.

**In real life** this held deep networks back for years. [A paper from 2010](https://proceedings.mlr.press/v9/glorot10a.html) measured the signal layer by layer and proposed initial weights that are still used, with variants such as the one in your fix.

<!-- /explicacion -->
