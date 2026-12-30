# Without gluten, with gluten

You ask for a dish without gluten and the search offers you the wheat sponge cake.

<!-- aviso -->

**Inés, restaurant:** We put a search on our website that understands what you type. A customer with coeliac disease asked for "something without gluten" and the first thing that came up was the wheat sponge cake. Luckily they asked before trying it. We do have dishes they can eat, and they are on the menu.

<!-- arreglo -->

The search measures whether two texts are about the same thing. "Without gluten" and "with gluten" are both about gluten, so they look very much alike. But every dish has a list of what it contains, and nobody is looking at it.

`cumple` decides whether a dish qualifies for a request. Right now it says yes to everything. Make it check whatever follows "without".

<!-- explicacion -->

**Embeddings** are good for finding what a text is about. They do not check whether it meets a condition, and they slip on negations: a small word like "without" changes everything and barely moves the vector.

Asking for one thing and its opposite gives it away. If the same dishes come up, the search is ignoring the difference.

The remedy is not to ask it for what it cannot do: first filter by the data, then sort by similarity.

**In real life** it happens to very good search engines. A 2023 study tested them with pairs of texts that differed only in a negation, and [most of them did not take it into account](https://arxiv.org/abs/2305.07614). The similarities in this case come from a real model, [multilingual-e5-small](https://huggingface.co/intfloat/multilingual-e5-small). And if there is an allergy involved, a person should have the last word.

<!-- /explicacion -->
