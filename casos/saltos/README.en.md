# The minus seven billion flat

An AI that prices flats learns so fast that it flies off the map.

<!-- aviso -->

**Rocío, estate agent:** We trained it with sixty flats and I asked it the price of an 80 m² one. It says they would have to pay us seven billion euros to take it. The more I train it, the more money we are owed.

<!-- arreglo -->

On each round, the AI looks at which way the error goes down and takes a step. The size of that step is decided by `elegir_paso`. Right now it is so big that it jumps over the bottom and lands on the other side, higher and higher up.

Find a step that gets it to the bottom.

<!-- explicacion -->

The direction was right and the step was not. At 1.15, each leap overshot and ended up further from the bottom than before, so the next leap was even bigger. The **learning rate** was too high and training blew up.

The error curve gives it away: if it goes up instead of down, the step is the first thing to check. The same if it falls very slowly, because then it is probably too small.

**In real life** it is the first number you tune when training any network. For large ones it starts low, rises a little and then falls until the end, and a badly chosen step can waste days of computing.

<!-- /explicacion -->
