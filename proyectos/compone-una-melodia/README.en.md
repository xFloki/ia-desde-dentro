# Compose a melody

Play four notes on the piano and a small network carries on with the tune, chords included. It also composes on its own. It is the same GPT that in this course writes letter by letter like *Don Quixote*, without a single line changed.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/compone-una-melodia.html"><img src="../../docs/readme/proyectos/compone-una-melodia.gif" width="640" alt="Compose a melody: Play four notes and a GPT carries on the tune."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: componer -->
**Lab.** [Start a melody and let the network carry on](https://xfloki.github.io/ia-desde-dentro/en/proyectos/compone-una-melodia.html#laboratorio)
<!-- /laboratorio -->

On your computer it leaves the tune in a file that opens with any player:

```bash
python proyectos/compone-una-melodia/componer.py                    # una giga, en melodia.wav
python proyectos/compone-una-melodia/componer.py 3/4 --semilla 5    # un vals
python proyectos/compone-una-melodia/componer.py --examen           # ¿sabe música? ¿copia?
```

The first time it downloads the scores (0.6 MB). The exam takes a couple of minutes.

## The basics

| Question | Answer |
|---|---|
| Whose is it? | Ours, trained from scratch. It is the same GPT as in [module 7](../../modulos/07-transformer/README.en.md), with notes instead of letters. |
| What did it learn from? | From 915 pieces of traditional English, Scottish and Irish music, for twelve minutes. |
| What can it do? | Work out which note or chord may come next. |
| Why does it fail? | It only remembers about eight bars, so it wanders. And it pulls everything towards the only style it knows. |

## How it works

**Music is written like a text.** Each note is a word that says its pitch and how long it lasts: `67:12` is a G lasting one crotchet. Chords are words too, and so are the line that separates the bars and "end". A tune is a list of those words. Here they are the tokens from [module 4](../../modulos/04-tokenizacion/README.en.md), chosen by hand.

**And a GPT learns to continue texts.** It reads the last 96 tokens and shares out probability among the 183 it knows. One is drawn, added, and the process repeats. The network is the one from [module 7](../../modulos/07-transformer/README.en.md): it does not know that what it reads is music. In the lab, the piano shows how much probability it gives each key before playing.

**Everything in the same key.** Before learning, each piece is moved as a whole to C major or A minor. To us it sounds the same, and it saves the network from learning the same thing twelve times. With only 915 pieces, that saving counts.

## Does it compose, or does it repeat what it has heard?

It has 376,800 parameters and learned from 915 pieces for twelve minutes. Another 48 were set aside for the exam.

**It guesses the next token far better than counting.** On pieces it has not seen, it hesitates as if it were choosing among 6.0 equally likely tokens. Counting what usually comes after the previous three tokens leaves the doubt at 11.7.

| 100 melodies of each | Bars with the right length | Notes in the scale | Longest copy, median | Longest copy, maximum |
|---|---|---|---|---|
| People, pieces it has not seen | 95% | 98% | 9 notes | 37 notes |
| The network, daring 0.6 | 40% | 100% | 9 | 14 |
| The network, daring 0.9 | 45% | 100% | 8 | 15 |
| The network, daring 1.2 | 30% | 99% | 8 | 14 |
| The network with the bar rule | **100%** | 100% | 8 | 14 |

**It does not copy.** The "longest copy" is the longest run of consecutive notes that is also found, identical, in one of the pieces it learned from. In its melodies it is 8 notes, about the same as in the human ones it has not seen: that is the size of the typical phrases in this music, which everyone repeats. It never goes above 15.

**But it cannot count.** More than half of its bars are too long or too short. How long a bar lasts depends on all the notes since the last bar line, and twelve minutes are not enough for it to learn that. A four-line rule fixes it: it does not let a note overrun the bar or the bar line arrive early. In the lab it is switched on, and you can switch it off to hear the difference.

That rule is not part of the network. It is what is also done with large models when the output has to follow a format, for example valid JSON: the tokens that would break it are forbidden by hand ([module 11](../../modulos/11-prompting/README.en.md)).

## Where it fails

**It has no plan.** It sees 96 tokens, which is about eight bars. A real tune presents a melody, leaves it and comes back to it. This one cannot come back to something it no longer sees, and that is why it seems to ramble.

**It only knows one style.** It has read English, Scottish and Irish dances. If you start with something unlike them, it will bring it round to its own ground.

**It does not know whether it is beautiful.** It knows which note usually comes next. The ones we really like are often the ones that did not usually come.

## Going further

- **No programming.** Press "I'll start", play the beginning of a tune you know and let it carry on. Then turn the daring up to the maximum and repeat.
- Remove the rule (`contar=False`) and train it for an hour. Does it learn to count on its own?
- Leave the pieces in their original key (`mueve = 0`) and repeat the exam. How much does it cost?
- Change the sound: in `sonar`, each note is a sum of four sine waves.

Scores: [Nottingham Music Database](https://github.com/jukedeck/nottingham-dataset), collected by Eric Foxley and corrected by Jukedeck. The program downloads them; they are not included in the repository. The network's weights are.
