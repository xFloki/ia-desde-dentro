# The bread forecast

An AI gets almost every sale in a bakery's notebook right. With new days it is hopeless.

<!-- aviso -->

**Marta, baker:** I wrote down sixteen days: the temperature and how many loaves I sold. The AI learnt from that and, if I ask it about those days, it is almost spot on. But I have been using it for two months to decide how much to bake, and I have bread left over every other day. What is wrong with it?

<!-- arreglo -->

`elegir_grado` tries curves that bend more and more and keeps the one with the smallest error. The problem is where it measures the error: on the very days it used to fit the curve. There, the one that bends the most always wins.

Change it so that it measures on days the curve has not seen.

<!-- explicacion -->

The AI was allowed to bend eleven times, and with sixteen points that is enough to pass close to all of them, including the ones when more bread was sold because of a festival. It did not learn how heat affects sales: it learnt the notebook. This is called **overfitting**.

The clue that gives it away is comparing the two errors. On the notebook it always falls as the curve gets more complicated. On new days it soon stops falling, and then it rises.

That is why part of the data is always set aside before training. It is the test, and it only works if nobody has seen it.

**In real life** this happens to any model with more freedom than data. If someone shows you a success, ask which data they measured it on.

<!-- /explicacion -->
