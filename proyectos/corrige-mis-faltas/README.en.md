# Fix my spelling

You write with spelling mistakes, in Spanish, and it corrects them as you type. It knows no grammar and has no dictionary: it has read *Don Quixote* and this course, has counted how many times each word appears and knows how people tend to get things wrong. With that it fixes "tambien", "aprobechar" and "hechar".

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/corrige-mis-faltas.html"><img src="../../docs/readme/proyectos/corrige-mis-faltas.gif" width="640" alt="Fix my spelling: Fixes your spelling without knowing grammar."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: corrector -->
**Lab.** [Write in Spanish with mistakes and see what it bases its corrections on](https://xfloki.github.io/ia-desde-dentro/en/proyectos/corrige-mis-faltas.html#laboratorio)
<!-- /laboratorio -->

On your computer it downloads nothing:

```bash
python proyectos/corrige-mis-faltas/corrector.py "tambien quiero hechar una siesta asta las cinco"
python proyectos/corrige-mis-faltas/corrector.py --examen      # ¿cuántas arregla y cuántas estropea? Unos segundos
```

If you do not know Spanish, copy these: "tambien" should be "también" (also), "hechar" is "echar" (to throw), and "asta" is almost always "hasta" (until).

## The basics

| Question | Answer |
|---|---|
| Whose is it? | Ours, made from scratch. It is not a network: it is a list of words with how many times each one appears. |
| What did it learn from? | From Don Quixote and the Spanish texts of this course, about 149,000 words. It does not learn from what you write. |
| What can it do? | Replace each word it does not know with the most likely one it does. |
| Why does it fail? | A correct word it has never read looks like a mistake to it. And it does not look at the sentence, only at each word. |

## How it works

It is the idea spelling correctors were built on for decades: a **noisy channel**. Imagine that you thought of a word and, as you wrote it, the keyboard or your spelling spoiled it. The corrector looks for the word you most probably had in mind. To do that it multiplies two things.

**How frequent the word is.** It has read about 149,000 words: *Don Quixote*, for the Spanish of old, and the Spanish texts of this course, for today's. It has counted each one. "hasta" appears 160 times and "asta", never. That count is its entire model of the language, the simplest possible. A GPT like the one in [module 7](../../modulos/07-transformer/README.en.md) also gives the probability of each word, but by looking at all the ones around it.

**How probable the mistake is.** Each type of mistake has its probability, written by hand:

| Mistake | Example | Probability |
|---|---|---|
| None: the word already exists | casa | 95% |
| An accent | tambien → también | 10% |
| It sounds the same | hechar → echar, asta → hasta | 5% |
| One letter deleted, changed, inserted, or two swapped | tienpo → tiempo | 1% |
| Two letters | | 0.01% |

"It sounds the same" means that you cannot tell them apart when you read them aloud. In Spanish the h is silent, b and v are identical, and so are ll and y, c, z and s in many places, and g and j before e or i. They are the most typical Spanish spelling mistakes, and a six-line rule recognises them.

**The one with the highest product wins.** For "asta" there are many candidates one letter away ("esta", "basta") and one that sounds the same ("hasta"). "esta" has been read more often, but "hasta" appears almost as much and its mistake is five times more probable. "hasta" wins. In the lab, when you touch a word, you see that sum.

## Does it get it right?

Three exams. In the first, 300 common words are spoiled with a random change. In the second there are 29 real mistakes, the kind you see every day. In the third, twelve ordinary sentences without any mistakes: there it can only do damage. All of them use the same counts, those in `palabras.json`, which is what the corrector uses.

| Who corrects | Manufactured mistakes | Real mistakes | Sentences without mistakes: words it spoils |
|---|---|---|---|
| Nobody: leaves it as it is | 0% | 0% | 0 of 91 |
| The most similar word, without counting anything | 88% | 59% | 16 of 91 |
| The similar one it has read most often | 92% | 62% | 16 of 91 |
| And it also knows which letters sound the same | 91% | 79% | 16 of 91 |
| And it also trusts words it does not know a little | **91%** | **76%** | **8 of 91** |
| The same, trusting them ten times more | 36% | 69% | 4 of 91 |
| The same, trusting them a hundred times more | 2% | 38% | 1 of 91 |

Counting words helps. Knowing what sounds the same changes almost nothing on the manufactured mistakes, because chance does not make mistakes the way people do, but on the real ones it goes up from 62 to 79%. A good model of the mistakes is worth as much as a good model of the language.

**The third exam is the one that hurts most.** Without anything else, it spoils 16 of 91 correctly spelled words: "autobús" (bus) turns into "autores" (authors) and "huevos" (eggs) into "nuevos" (new), because it has never read them. That is why it has one last piece: the possibility that an unknown word is spelled correctly. The more it trusts that, the less it spoils, but also the less it corrects. There is no point that wins at everything: you have to choose, and the lab lets you move it. The program uses the one in the bold row.

A word it has read is never changed, even if a similar one is more frequent. Otherwise "sé" (I know) would turn into "se".

## Where it fails

**It only knows what it has read.** "necesito" (I need), "excepción", "lápiz" (pencil) and "ojalá" appear neither in *Don Quixote* nor in the course. For it they do not exist, and "nesecito" or "lapiz" stay as they are.

**It does not look around.** It changes "cojer" into "comer" (to eat), which it has read far more often than "coger" (to take). And "a ver" and "haber" sound the same, but only the rest of the sentence tells you which one it is. A model that looks at the neighbouring words would solve it, and that is what phone keyboards do.

**It spoils what it does not know.** Even with its best setting, out of every 100 correctly spelled words in ordinary sentences it changes about 9: "cine" (cinema) to "cien" (a hundred), "parque" (park) to "porque" (because), "jueves" (Thursday) to "jueces" (judges). It has read little everyday Spanish.

**It does not see mistakes that form another word.** "ves" (you see) and "vez" (time) both exist. If you write "otra ves" instead of "otra vez" (again), it says nothing.

**The probabilities of the mistakes are made up.** They were set by eye. The right thing is to measure them with thousands of real mistakes and their corrections.

## Going further

- **No programming.** In the lab, switch off "It knows which letters sound the same" and type "hechar" and "asta" again. Then write a sentence without mistakes and move "How much it trusts you".
- Add a text of your own to `textos()`, count again with `--entrenar` and repeat the exam. Does it learn "necesito"? You can also give it texts in another language, but then you would have to rewrite the rule about what sounds the same.
- Change the probabilities in `COSTE`. How far can you raise "one letter" before it starts spoiling words?
- Make it look at the previous word: count pairs of words and use the frequency of the pair instead of that of the word alone.
