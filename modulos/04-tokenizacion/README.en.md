# 04 · Tokenization

What pieces does a language model read in, and why do some languages cost it more than others? It reads neither letters nor words: it reads **tokens**, frequent pieces that are learned by counting.

## The idea

A model only handles numbers, so text has to be turned into a list of them. If you use letters, the list is extremely long. If you use words, the vocabulary is infinite and the first unusual surname leaves you without a code.

The middle ground is to use pieces. This module learns them from *Don Quixote* in Spanish. "Mancha" appears so often there that it deserves a piece of its own. "Hidalgo" is split into `hi`, `d`, `al` and `go`. And anything at all, however strange, can be written with the 256 basic bytes.

<!-- pregunta: apuesta -->
**A tokenizer learns from *Don Quixote* in Spanish. Which of these two sentences costs it more tokens? "El caballero llegó a la venta" or "The knight arrived at the inn"**

- **A.** About the same, because they are almost the same length
- **B.** The English one, by far
- **C.** The Spanish one, because it has accents

<details><summary>Answer</summary>

**B.** It is 7 tokens against 19. The tokenizer saves on what it has seen a lot of. Commercial models are trained mostly on English text, so with them it is usually the other way round, and other languages pay the higher price.

</details>
<!-- /pregunta -->

## How it works

The most widely used method is called **BPE** (*byte pair encoding*) and fits in one sentence: find the most frequent pair of neighbouring pieces, turn it into a new piece, and repeat.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/04-fusiones-bpe-oscuro.svg">
  <img alt="An example with the Spanish text casa cama capa. First c is joined with a, which appears three times, giving ca. Then a is joined with the space, which appears twice. The vocabulary grows with each merge." src="../../docs/en/diagramas/04-fusiones-bpe-claro.svg" width="640">
</picture>

<!-- animacion: tokenizacion -->
<img alt="Six words split into letters. In each round the two neighbouring tokens that repeat most are joined, and the learned rules are then used to split a new word." src="../../docs/animaciones/gif/tokenizacion.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/04-tokenizacion.html#animacion)
<!-- /animacion -->

1. Start with the 256 bytes as the vocabulary.
2. Count every pair of neighbouring pieces in the corpus.
3. The winner becomes a new token.
4. Go back to step 2 until the vocabulary reaches the size you want.

To tokenize a new text, the same merges are applied **in the same order** in which they were learned. Undoing it is trivial: each token knows which bytes it stands for.

Starting from bytes, rather than letters, guarantees that no text is left out. In exchange, non-ASCII characters take up several: "í" usually takes two bytes, and most emojis four or more.

<!-- laboratorio: tokenizador -->
**Lab.** [Split any sentence into tokens](https://xfloki.github.io/ia-desde-dentro/en/modulos/04-tokenizacion.html#laboratorio)
<!-- /laboratorio -->

## In the code

```bash
python modulos/04-tokenizacion/bpe.py
```

The heart of [`bpe.py`](bpe.py) is the loop that encodes a word:

```python
while len(ids) > 1:
    # aplicar siempre la fusión que se aprendió antes
    par = min(zip(ids, ids[1:]), key=lambda q: self.fusiones.get(q, 1 << 30))
    if par not in self.fusiones:
        break
    ids = fusionar(ids, par, self.fusiones[par])
```

The more merges, the fewer tokens for the same text:

| Merges | Tokens for 20,000 letters | Bytes per token | "…de la Mancha vivía un hidalgo" |
|---|---|---|---|
| 0 | 20,454 | 1.00 | byte by byte |
| 50 | 12,917 | 1.58 | `de` `la` `M` `an` `c` `h` `a` `v` `i` `v` `í` `a`… |
| 200 | 9,516 | 2.15 | `de` `la` `M` `an` `ch` `a` `vi` `v` `ía`… |
| 800 | 6,923 | 2.95 | `de` `la` `Mancha` `vi` `v` `ía` `un` `hi` `d` `al` `go` |

The first merges it learns are `d` with a space in front, `ue`, `e` with a space in front… and `que` turns up soon after. With the 800-merge tokenizer, these sentences cost:

| Text | Tokens |
|---|---|
| El caballero llegó a la venta | 7 |
| The knight arrived at the inn | 19 |
| 騎士は宿屋に着いた | 27 |
| `def f(x): return x**2` | 16 |

For real work you use the tokenizer that comes with each model (through Hugging Face's `tokenizers` or each API's token counter). They are never mixed: token 1,234 of one model means nothing in another.

## Where it fails

**The model does not see letters.** Asking it how many Rs there are in "strawberry" is asking about something it received already cut into pieces. It may have learned the answer, but it is not looking at it.

**Numbers are split badly.** Depending on the tokenizer, 1234 can be `12` and `34`, or `1` and `234`. That is why some models split digits one by one or in groups of three.

**The price depends on the language.** APIs charge per token and context is measured in tokens. The same content takes up more in languages that are scarce in the corpus.

**A frozen vocabulary ages.** New words can still be written, but in smaller and smaller pieces.

## Exercises

1. Train the tokenizer on an English text and repeat the language table. Does it flip?

   <details><summary>Hint</summary>

   Any Project Gutenberg book will do. Keep the same 800 merges so that the comparison is fair.

   </details>

2. Write a function that counts how many different tokens are actually used when encoding the whole of *Don Quixote*.

   <details><summary>Hint</summary>

   Many intermediate tokens are left orphaned: `Manch` only existed as a step towards `Mancha`.

   </details>

3. The model in this course uses single letters instead of BPE. What does it gain and what does it lose?

   <details><summary>Hint</summary>

   With 76 characters the vocabulary is tiny, and so is the last layer. But each step advances a single letter, and far fewer words fit in 96 positions of context.

   </details>

## Further reading

- [Neural Machine Translation of Rare Words with Subword Units](https://arxiv.org/abs/1508.07909) (Sennrich et al., 2015). The paper that brought BPE to language processing, for translation. Language models adopted it later.
- [SentencePiece](https://arxiv.org/abs/1808.06226) (Kudo and Richardson, 2018). Tokenizing without assuming that spaces separate words.
- [Byte Latent Transformer](https://arxiv.org/abs/2412.09871) (Pagnoni et al., 2024). What a model without a tokenizer could look like.
