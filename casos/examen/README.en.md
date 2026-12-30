# The giveaway test

An AI gets 100% in the lab and stumbles over the first real washing machine.

<!-- aviso -->

**Sonia, washing machine repairs:** We recorded forty washing machines, eight times each, and the AI learnt to hear whether the bearing is broken. In the test it did not miss a single one. We launched it on Monday with real customers and it gets one in three wrong. Who is lying, the test or the customers?

<!-- arreglo -->

`repartir` draws recordings one by one. So seven recordings of a machine end up in what it studies and the eighth in the test. The AI recognises it and copies the answer.

Change it so that each machine is entirely in one place or the other.

<!-- explicacion -->

The AI had learnt to recognise washing machines, not bearings. In the test that was enough, because it already knew them all. This is called **data leakage**: what is in the test slips into what is studied.

Looking at what each test question resembles gives it away. If it is always something almost identical that it had already seen, the mark is a gift.

Notice that the fix does not make the AI any better. It only makes the test tell the truth, which is the first thing you need in order to improve it.

**In real life** it is a very common trap. A Princeton team collected [errors of this kind from 41 papers reviewing 30 scientific fields](https://reproducible.cs.princeton.edu/), affecting 648 studies.

<!-- /explicacion -->
