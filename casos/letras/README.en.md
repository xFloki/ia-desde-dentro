# The r's in strawberry

An AI counts the r's correctly in words it already knew. In "strawberry" it misses two.

<!-- aviso -->

**Sergio, primary school teacher:** I use it to make letter games. I asked it how many r's there are in "strawberry" and it told me one. In "warrior", none. My six-year-old pupils count them with their finger. How can it be so clever and not know how to count letters?

<!-- arreglo -->

Letters never reach the AI. `trocear` gives it the word in pieces, and it has memorised how many r's each one usually has. If a piece is new, it has no way of looking inside.

Change `trocear` so that it can see the letters.

<!-- explicacion -->

Language models read in pieces called **tokens**, because that way they read far more with the same effort. For almost everything it makes no difference. For counting letters it is like counting the windows of a house when all you have is the address.

Seeing the word as it arrives gives it away: "straw · berry" is not ten letters, it is two pieces.

Reading letter by letter fixes it here, but multiplies the work. Today's chatbots solve it another way: they spell the word out letter by letter before counting, or use a program.

**In real life** this very question about "strawberry" became famous. Many chatbots answered two, and it has three.

<!-- /explicacion -->
