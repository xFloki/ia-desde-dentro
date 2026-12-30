# Oranges called lemons

A machine sorts fruit and sends one piece in six to the wrong box.

<!-- aviso -->

**Vicent, fruit warehouse:** The machine looks at weight and colour and sends each piece to its box. It could not be easier: even my granddaughter can tell a lemon from an orange. Yet the machine gets mixed up all the time. The scales are fine and so is the camera, I checked them myself.

<!-- arreglo -->

The machine copies the label of the most similar fruit it knows. One afternoon, whoever was labelling swapped the two buttons, and forty fruits carry the wrong name.

`dudosas` should find them so that nothing is learnt from them. For now it trusts them all. Make it flag the ones that do not look like their neighbours.

<!-- explicacion -->

The model did its job well, with badly copied notes. Forty **wrong labels** out of 240 are enough to ruin a task that was easy.

Plotting the data with the label it carries gives it away: oranges show up among the lemons. And the clincher is that they are all from the same afternoon. Real mistakes are almost never spread at random.

Asking the neighbours works here because the two groups are separate. If they overlapped, it would also remove odd fruits that were labelled correctly, and a person should look at them.

**In real life** it happens even in the most widely used data in the world. In 2021, a study found [at least 3.3% of wrong labels on average](https://arxiv.org/abs/2103.14749) in the test sets of ten very well-known collections.

<!-- /explicacion -->
