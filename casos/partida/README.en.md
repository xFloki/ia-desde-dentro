# The swimming pool rules

A search finds the right place and still gives half an answer.

<!-- aviso -->

**Nuria, pool reception:** We gave it the rules so it could answer our members. If they ask how many days they have to return a season pass, it replies that you must show the receipt at the. At the, and that is it. The deadline is written down, I wrote it myself.

<!-- arreglo -->

Before searching, the rules are split into chunks, and each answer is one chunk. `trocear` cuts every ten words, even in the middle of a sentence. The question matches the first half and the fact stays in the second.

Change `trocear` so that no answer gets split.

<!-- explicacion -->

The search worked: it always picked the chunk most similar to the question. But the answer was spread over two chunks, and only one is shown.

Looking at the chunks as the search sees them, rather than at the original document, gives it away. In any system that searches documents, that is the first thing to do.

Cutting by sentences works here because each rule fits in one. Longer texts are cut by paragraphs or sections, and each chunk repeats the end of the previous one just in case.

**In real life** this is one of the most common faults when setting up a chat over documents, and one of the hardest to spot: the answer sounds fine and is missing exactly the fact you need.

<!-- /explicacion -->
