# Guess the language

Type a sentence and it guesses which language it is in, out of 17, as you type. It does not know a single word of any of them: it only counts which bits of letters are typical of each one. "th" sounds English, "ñ" Spanish and "ää" Finnish. If it gets one wrong, you teach it and it learns on the spot.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/adivina-el-idioma.html"><img src="../../docs/readme/proyectos/adivina-el-idioma.gif" width="640" alt="Guess the language: Guesses the language, out of 17, as you type."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: idiomas -->
**Lab.** [Type and watch it change its mind letter by letter](https://xfloki.github.io/ia-desde-dentro/en/proyectos/adivina-el-idioma.html#laboratorio)
<!-- /laboratorio -->

On your computer:

```bash
python proyectos/adivina-el-idioma/idiomas.py "Bon dia, com estàs?"   # catalán (84 %)
python proyectos/adivina-el-idioma/idiomas.py --examen                 # ¿con cuántas letras acierta?
```

The exam downloads the texts the first time (1.2 MB) and takes a few seconds.

## The basics

| Question | Answer |
|---|---|
| Whose is it? | Ours, made from scratch. It is not a network: it is counts of pieces of words. |
| What did it learn from? | From a single text per language, the Declaration of Human Rights. It also learns if you correct it, though only a little. |
| What can it do? | Choose between 17 languages that use the Latin alphabet. |
| Why does it fail? | It has read very little, and all of it law. With short everyday sentences it mixes up similar languages. |

## How it works

**It has read a single text per language:** the Universal Declaration of Human Rights, which has been translated into almost all of them. That is about 1,700 words in each one.

**It cuts it into pieces.** Each word, with a gap on either side, is cut into pieces of one, two and three letters. "el" gives `e`, `l`, `_e`, `el`, `l_`, `_el` and `el_`. The underscore marks the beginning or end of the word, which says a lot: in Spanish many words end in `os_`, and in English many begin with `_th`.

**And it counts.** For each language it notes down how many times each piece appears. That is the whole model: 6,636 different pieces and their counts.

**To guess, it multiplies.** For each language, it multiplies how typical each piece of your sentence is there. The language with the largest product wins. To avoid multiplying by zero when a piece never appeared, half is added to every count. It is the *naive Bayes* classifier, one of the oldest in machine learning and still one of the first worth trying. It does not learn with losses or gradients like the networks in [module 1](../../modulos/01-aprender-de-datos/README.en.md): it just counts. It is naive because it treats each piece as if it did not depend on the others, and even so it works very well.

**The clues can be read.** For each answer it shows the pieces that push hardest towards the winning language and against the second one. With "Where is the train station?", they are `th`, `_th`, `the` and `wh`.

## Does it get it right?

It learns from three quarters of each text and is examined with sentences from the rest, which it has not seen. A hundred sentences per language and length:

| Sentence length | With pieces of letters | With whole words |
|---|---|---|
| About 5 letters | 77% | 57% |
| About 10 letters | 86% | 67% |
| About 20 letters | 95% | 84% |
| About 40 letters | 98% | 94% |
| About 80 letters | 100% | 98% |

The right-hand column is the same method with whole words instead of pieces. It loses on short sentences because almost all their words are new to it. The pieces repeat even when the word does not: if it has never seen "zapatillas" (slippers), it has seen `_za`, `ill` and `as_`.

**Neighbours confuse it most.** With about 20 letters, out of every 100 sentences in Galician it thinks 15 are Spanish and 9 Portuguese. Something similar happens with Portuguese, and Italian sometimes looks like Latin to it.

## Where it fails

**It has only read laws.** In the exam, with twelve everyday sentences in Spanish ("¿Dónde está el baño?", "Quiero un café con leche"…) it gets 8 right. The other four it takes for Portuguese, French, Catalan and Galician. In English it gets all twelve right. The Spanish in a declaration of rights has few "y", few "ñ" and not one "hoy" (today). Try "hola qué tal" (hello, how are you): it says Catalan at 95%, and Spanish does not even show up. "Hola" does not appear in the whole declaration, and "tal" and "qué" hardly do either. Teach it the sentence in the lab and see how hard it is for it to change its mind.

**It is sure even when it is wrong.** Since it treats each piece separately, it counts the same clue several times: `_th`, `th` and `the` are almost the same thing, and it adds them up as three pieces of evidence. That is why it often says 100%, even when it is wrong. That overconfidence is typical of naive Bayes.

**Learning from you is hard.** What you teach it is added to the counts like any other text. A few sentences hardly move anything.

**Mixtures.** If you write half in Spanish and half in English, it has to choose one.

**Latin alphabet only.** With Greek, Russian or Japanese it does not know a single piece, and it says so.

## Going further

- **No programming.** Type "Quiero un café con leche", see what it says, choose "Spanish" and press "Teach it this sentence". It now gets that sentence right, but similar ones hardly improve: three sentences weigh little next to a whole text. To really fix it, it would need to read a lot of everyday Spanish.
- Add a language: in `IDIOMAS` put the name of its file inside the zip and run `--entrenar`.
- Use only three-letter pieces, or add four-letter ones, and repeat the exam.
- Change `SUAVIZADO` from 0.5 to 0.01 or to 5. What happens with short sentences?

Texts: the Universal Declaration of Human Rights, from NLTK's UDHR corpus. The program downloads it; it is not included in the repository. The counts, which are the model, are.
