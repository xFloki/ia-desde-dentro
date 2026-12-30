# The story that goes nowhere

An AI that writes stories starts well and gets stuck on the same phrase.

<!-- aviso -->

**Lucía, children's library:** We ask it to carry on a story for reading time. It gets going, and by the first line it is saying "a fox heard a fox heard a fox heard…" until the page runs out. The children laugh a lot, but that was not the idea.

<!-- arreglo -->

For each word, the AI works out which ones could come next and how likely they are. Then `elegir` always takes the first on the list. As soon as it returns to a word it has already been through, it takes the same path again.

Change it so that the less likely ones get a chance too.

<!-- explicacion -->

Always choosing the most likely word seems prudent and traps you in a circle: the same word leads to the same word. A **draw** using the probabilities breaks the wheel, because sometimes it takes another path.

Asking for the same thing three times gives it away. If it comes out identical, nobody is drawing.

The draw is not free either. The more chance, the more nonsense. That is why chatbots have a dial, the temperature, and usually discard very unlikely words before drawing.

**In real life** it happens to huge models. In 2019, a paper showed that [always looking for the most likely text produces bland, repetitive writing](https://arxiv.org/abs/1904.09751), and proposed drawing only among the words holding the most tickets.

<!-- /explicacion -->
