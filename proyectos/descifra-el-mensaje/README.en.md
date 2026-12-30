# Crack the message

Write a secret message and encrypt it by swapping each letter for another: a for q, b for m... There are more possible keys than stars in the observable universe, and even so this program cracks it in a couple of seconds without knowing the key. All it knows about Spanish is which letter usually follows which, so write your message in Spanish.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/descifra-el-mensaje.html"><img src="../../docs/readme/proyectos/descifra-el-mensaje.gif" width="640" alt="Crack the message: Cracks a cipher without knowing the key."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: cifra -->
**Lab.** [Write a message and watch it being deciphered letter by letter](https://xfloki.github.io/ia-desde-dentro/en/proyectos/descifra-el-mensaje.html#laboratorio)
<!-- /laboratorio -->

On your computer, without installing anything:

```bash
python proyectos/descifra-el-mensaje/cifra.py "Tu mensaje secreto, cuanto más largo mejor"
python proyectos/descifra-el-mensaje/cifra.py --archivo carta-cifrada.txt   # uno cifrado por otro, sin la clave
python proyectos/descifra-el-mensaje/cifra.py --examen                      # ¿cuánto texto hace falta? Tarda un minuto
```

## The basics

| Question | Answer |
|---|---|
| Whose is it? | Ours, made from scratch. It is not a network: it is counts of which letter follows which. |
| What did it learn from? | From Don Quixote. It has not seen the key to your message: it looks for it by trial and error. |
| What can it do? | Decipher messages in Spanish where each letter is always swapped for the same other one. |
| Why does it fail? | Short messages give few clues, and it may land on another sentence that also sounds like Spanish. |

## How it works

**The cipher.** It is the substitution cipher, the one in puzzle magazines and the one Mary, Queen of Scots used: each letter is always swapped for the same other letter. The spaces stay where they are. With the 27 letters of Spanish there are 27 × 26 × 25 × ... × 1 keys, about 10²⁸. Trying them all is not an option.

**The usual trick is not enough.** In Spanish the most common letter is e, then a, then o... If you change the most frequent letter in the message to e, the second to a, and so on, you get between 15 and 35% of the letters right. Unreadable. A short message has no reason to follow the frequencies of a whole book.

**What it does know: pairs of letters.** From reading *Don Quixote* it has counted how many times each letter follows another, with the space as one more letter. "qu" is extremely common; "qz" never appears. With that it can give a score to any text: it multiplies the probability of each pair (in practice, it adds up their logarithms). "querida lucia" (dear Lucía) scores far better than "zhqerida lhcia". It is the smallest possible language model, the one from [text generation](../../modulos/08-generacion/README.en.md), used the other way round: not for writing, but for judging.

**Looking for the key blindly.** It starts with the key given by the frequencies and repeats thousands of times:

1. Swap two letters of the key.
2. If the text sounds more like Spanish, the change stays.
3. If it sounds worse, sometimes it keeps it too: the worse it sounds, the less often. Without that it would get stuck on the first key that no small change improves, even if it were far from the right one.

That step 3 has a name: it is the **Metropolis** algorithm, from 1953, designed for simulating atoms. With it the search spends more time on the keys that sound best. And the one that sounds best is very close to the true one, although it is not always the same: in 26 of 30 messages in the exam the key it found sounds better than the real one, with two or three rare letters swapped. There the limit is not the search, it is the model of pairs.

**Four attempts are better than one.** An attempt can end up going round and round an almost right key, with two rare letters swapped for ever. That is why it splits the steps into four attempts with different random numbers and keeps the one that sounds best. That fixes the dead ends, not the rare letters: if a wrong key sounds better, more chance does not change it.

## How much text does it need?

`--examen` encrypts ten extracts of each length with random keys. The text does not come from *Don Quixote* but from this course's READMEs, in present-day Spanish (saved in [`prueba.txt`](prueba.txt)). In each cell, how many of the ten end up completely readable (95% of the letters right, or more) and the average share of letters right:

| Letters | By frequency | 1 attempt of 20,000 steps | 4 attempts of 5,000 |
|---|---|---|---|
| 50 | 0 of 10, 16% | 0 of 10, 46% | 0 of 10, 43% |
| 100 | 0 of 10, 15% | 0 of 10, 55% | 1 of 10, 68% |
| 200 | 0 of 10, 22% | 2 of 10, 64% | 4 of 10, 77% |
| 400 | 0 of 10, 29% | 5 of 10, 78% | 6 of 10, 84% |
| 800 | 0 of 10, 34% | 9 of 10, 89% | 9 of 10, 89% |

**It takes a paragraph.** With one sentence there are too many keys that give something pronounceable. With 400 letters it works more than half the time, and with 800, almost always. The rare letters (j, ñ, x, z, k, w) are the last to fall into place, because they appear little and count for little in the score: in the example of the grandmother it leaves "nijos" instead of "niños" (children), and as far as the pairs go "nijos" sounds as good as "niños". The figures count only the letters, not the spaces.

**Splitting into attempts helps with medium-sized texts**, from 100 to 400 letters: there a single attempt often gets stuck. With long texts it makes no difference.

## Where it fails

**Only this cipher.** If each letter is not always swapped for the same one (as in Enigma, or in any modern cipher), the pairs are no use at all. This breaks puzzle ciphers, not your bank.

**Without spaces it is much harder.** Spaces say where each word begins and ends, and "a " or " y " are huge clues. In a separate test, with the same ten texts of each length without spaces, 0 of 10 were readable with 200 letters, 2 with 400 and 6 with 800: far fewer than in the table above. Removing them was the first thing serious cipher users did.

**It speaks like *Don Quixote*.** It has counted pairs in a book from 1605. A message full of "whatsapp" or strange names puts up more of a fight.

**It can say something that makes sense and be wrong.** With very short texts it sometimes finds another sentence that sounds like Spanish and is not yours. That is why the score is not enough: a short text can have several equally good readings.

## Going further

- **No programming.** In the lab, lower "Letters of the message it uses" until it stops working. Where is the limit with your message?
- Count triplets of letters instead of pairs. Does it need less text? And more steps?
- Replace *Don Quixote* with a book in English and write in English. What else has to change? Look at the alphabet.
- Remove the spaces from the message before encrypting it (and from the text it counts the pairs with). How much text does it need now?
- In step 3, multiply the difference in scores by 2 before drawing (it is like lowering the temperature). Does it get stuck more or less?
