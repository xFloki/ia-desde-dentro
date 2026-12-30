# Your own GPT

Train a language model on any text you like and find out whether it learns or copies.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/tu-propio-gpt.html"><img src="../../docs/readme/proyectos/tu-propio-gpt.gif" width="640" alt="Your own GPT: Train a GPT on your text: does it learn or copy?"></a>
<!-- /gif -->

## Try it

<!-- laboratorio: migpt -->
**Lab.** [Train a GPT on your text, right here](https://xfloki.github.io/ia-desde-dentro/en/proyectos/tu-propio-gpt.html#laboratorio)
<!-- /laboratorio -->

The one in the browser is smaller and learns in a couple of minutes. For a better one, use the program:

```bash
python proyectos/tu-propio-gpt/mi_gpt.py entrenar mi_texto.txt --minutos 10
python proyectos/tu-propio-gpt/mi_gpt.py escribir "Había una vez"
python proyectos/tu-propio-gpt/mi_gpt.py examinar mi_texto.txt
```

You need a text file with at least 20,000 letters, and preferably more than 200,000. Your diaries, a band's lyrics, a book out of copyright or your exported messages will do, in any language. If you have nothing to hand, use `datos/quijote.txt`. Everything happens on your computer.

You give it an amount of time instead of a number of steps, because time is what you have. If it falls short, `--seguir` carries on where you left off.

## The basics

| Question | Answer |
|---|---|
| Whose is it? | Yours. The program is ours, and the network starts blank and is trained in front of you. It is not ChatGPT, nor built on it. |
| What did it learn from? | Only from the text you give it. If you have none, from Don Quixote. |
| What can it do? | Work out which letter may come next. |
| Why does it fail? | It is tiny and has read very little. It learns to spell words, but it does not know what it is talking about. |

## How it works

The model is the one from [module 7](../../modulos/07-transformer/README.en.md): it reads 96 letters and guesses the next one. The program adds what is needed to use it with any text:

- **It cleans.** It removes the letters that appear fewer than 20 times, which take up room and cannot be learned in time.
- **It sets aside an exam.** It keeps back 5% spread throughout the text. If it only kept back the end, and the end were different, the score would be misleading.
- **It keeps the best one.** If halfway through it starts to memorise, the exam score gets worse and the earlier one is kept.
- **It compares itself with a silly rival.** A program that counts which letter usually comes after the last five, with no network at all.

## How well it does

With *Don Quixote* and two cores of an ordinary computer. The loss measures surprise, and on the right it is translated: how many letters it is hesitating between.

| Who guesses | Loss | Hesitates between |
|---|---|---|
| At random | 4.22 | 68 letters |
| Counting the previous letter | 2.24 | 9.4 letters |
| Counting the previous three | 1.54 | 4.7 letters |
| Counting the previous five | 1.34 | 3.8 letters |
| Your GPT, half a minute (mini size) | 1.71 | 5.6 letters |
| **Your GPT, 10 minutes** | **1.32** | **3.7 letters** |

Ten minutes of training beat counting by very little. It is not a fault: counting five letters is a serious rival with a text like this, and it is as well to know it before boasting. The difference is that having more time is no use to the counter. With more letters of context it has hardly ever seen the exact combination, while the network keeps going down if you give it more time and more text.

Of what it writes, 86% of the words exist in the original. The longest piece copied word for word is " respondió don Quijote" (answered Don Quixote), so it is not reciting.

## Where it fails

**Spelling yes, sense no.** It learns to write words and to punctuate. It does not know what it is talking about.

**With little text, it copies.** If your file is short, look at what `examinar` says about the longest copied piece. If it is longer than a sentence, it is reciting.

**What it reads, it may repeat.** If you train it on private messages, it may let out pieces of them. Do not share the model file if you would not share the text.

## Going further

- **No programming.** On the page, paste in a short, repetitive text and see when it starts copying whole sentences.
- Train with two different authors and ask each model to continue the same sentence.
- Give it 30 minutes and compare. The loss keeps falling, but less and less ([module 26](../../modulos/26-preentrenamiento-y-escala/README.en.md)).
- Try `--temperatura 0.3` and `1.2` ([module 8](../../modulos/08-generacion/README.en.md)).
