# 25 · Speech and audio

How does a voice become text? First the sound is turned into a kind of image, and then you work out who sounds when.

It helps to have read [Classic architectures](../03-arquitecturas-clasicas/README.en.md) first.

## The idea

One second of audio is thousands of numbers going up and down. Looking at them, there is no way to tell an "ah" from an "oh", and yet your ear does it instantly. It manages by separating the tones: some low, some high, and how much there is of each.

If you do that separation with a computer, bit by bit, you get a **spectrogram**: a drawing with time across and pitch up the side. In it, a melody looks like a staircase. And drawings are something we already know how to work with.

<!-- pregunta: apuesta -->
**To recognise musical notes, what length of sound should you analyse at a time?**

- **A.** The shorter the better
- **B.** Neither very short nor very long
- **C.** The longer the better

<details><summary>Answer</summary>

**B.** A short piece tells you when something sounds, but confuses neighbouring notes. A long one tells the notes apart well and does not know when they change. With 32 milliseconds, 8 out of 12 notes are recognised; with 128, all 12.

</details>
<!-- /pregunta -->

## How it works

### From sound to drawing

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/25-del-sonido-al-espectrograma-oscuro.svg">
  <img alt="At the top, the wave of five notes, with one window marked. The Fourier transform is applied to each window. At the bottom, the spectrogram: time runs across, frequency up the side, and each note leaves a band at its own height." src="../../docs/en/diagramas/25-del-sonido-al-espectrograma-claro.svg" width="640">
</picture>

The **Fourier transform** measures how much there is of each frequency $k$ in a piece of $N$ samples:

$$X_k = \sum_{n=0}^{N-1} x_n\; e^{-2\pi i\,kn/N}$$

Done literally, it costs $N^2$ operations. The trick of the **FFT** is that a transform of $N$ points is two of half the size, plus some $N$ operations to join them, which brings it down to $N \log N$. Without it, neither MP3 nor speech recognition would be practical.

Between 200 and 300 Hz the ear hears a huge jump. Between 5,000 and 5,100, a very small one. The **mel scale** imitates that with narrow bands for low tones and wide ones for high tones. Along the way, it reduces the data.

<!-- laboratorio: audio -->
**Lab.** [See your own voice turned into a drawing](https://xfloki.github.io/ia-desde-dentro/en/modulos/25-audio.html#laboratorio)
<!-- /laboratorio -->

### When each letter sounds

For training you have the audio and its transcription, but nobody has noted down at what instant each letter starts. **CTC** solves this by letting the model say one symbol per instant, including a "nothing":

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/25-ctc-oscuro.svg">
  <img alt="The model gives one symbol per instant: c, c, a, blank, l, blank, l, e, e. First the consecutive repeats are merged and then the blanks are removed. That leaves calle (street), with its two Ls, because there was a blank between them." src="../../docs/en/diagramas/25-ctc-claro.svg" width="640">
</picture>

<!-- animacion: ctc -->
<img alt="The model gives one symbol for each instant of audio, including a blank. Consecutive repeats are merged, the blanks are removed, and the word is left. Many different paths give the same text, and their probabilities are added up." src="../../docs/animaciones/gif/ctc.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/25-audio.html#animacion)
<!-- /animacion -->

First the repeated symbols are merged, and then the blanks are removed. Many different paths give the same text, and the probability of the text is the sum of all of them. They look like too many to add up, and they are, but they share pieces: with dynamic programming it takes no time.

### From speech to text, today

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/25-de-voz-a-texto-oscuro.svg">
  <img alt="The wave is turned into a mel spectrogram, a transformer encoder summarises it and a decoder writes the text token by token, looking at the encoder with cross-attention. This is how Whisper is laid out." src="../../docs/en/diagramas/25-de-voz-a-texto-claro.svg" width="640">
</picture>

Whisper and other current models use one transformer that looks at the mel spectrogram and another that writes the text. In the opposite direction, to **generate** speech, the audio is usually turned into tokens with a neural codec and treated as if it were just another language.

## In the code

```bash
python modulos/25-audio/espectrograma.py
python modulos/25-audio/ctc.py
```

The complete FFT fits in a handful of lines ([`espectrograma.py`](espectrograma.py)):

```python
def fft(x):
    n = len(x)
    if n == 1:
        return x.astype(complex)
    pares, impares = fft(x[::2]), fft(x[1::2])
    giro = np.exp(-2j * np.pi * np.arange(n // 2) / n) * impares
    return np.concatenate([pares + giro, pares - giro])
```

It matches NumPy's to the thirteenth decimal place. It is used to analyse a twelve-note melody with a lot of noise:

| Piece analysed | Tells apart tones separated by | Notes right |
|---|---|---|
| 32 ms | 31 Hz | 8 out of 12 |
| 128 ms | 7.8 Hz | 12 out of 12 |

The mel spectrogram sums up the 24,000 samples in 3,600 numbers, and the program draws it in the terminal.

[`ctc.py`](ctc.py) checks the sum over the 19,683 possible paths of a small example against the fast version: 0.0041356467 in both cases. And it shows a trap. With two instants, the most likely path is "nothing, nothing" (0.36), but the most likely text is "h" (0.64), because it is reached by three paths.

To transcribe for real, Whisper runs on a laptop with `faster-whisper` or `whisper.cpp`.

## Where it fails

**It fills in silences.** A model that has learned to write sentences may make them up when there is no voice. Detect first whether anyone is speaking.

**Accents and small languages.** The error shoots up with speakers who are poorly represented in the data. Measure it separately before using it with your audience.

**Everything at once.** Two people talking over each other, background music or an echoing room are still difficult.

**Voices can be copied.** A few seconds of audio are enough to imitate someone. Using that to impersonate a person can be a crime, and in Europe the AI Act requires, depending on the case, that synthetic content be marked and deepfakes disclosed. See the guide on [impact and regulation](../../guias/impacto-y-regulacion.en.md).

## Exercises

1. Raise the noise in the melody to 1, 2 and 4. When does each window length start to fail?

   <details><summary>Hint</summary>

   It is the `ruido` argument of `tocar`. The long window gathers more signal and holds up better.

   </details>

2. Write the beam search for CTC and find "h" in the example where greedy search finds nothing.

   <details><summary>Hint</summary>

   For each partial text, keep two probabilities: that of the paths ending in a blank and that of the ones ending in a letter. You need this to tell a repeated "l" from "ll".

   </details>

3. Read a WAV file of your own with Python's `wave` module and draw its spectrogram.

   <details><summary>Hint</summary>

   Convert the bytes with `np.frombuffer(..., dtype=np.int16)`, divide by 32,768 and set `HZ` to the file's sample rate.

   </details>

## Further reading

- [Robust Speech Recognition via Large-Scale Weak Supervision](https://arxiv.org/abs/2212.04356) (Radford et al., 2022). Whisper.
- [Connectionist Temporal Classification](https://mediatum.ub.tum.de/doc/1292048/341531.pdf) (Graves et al., 2006). The CTC paper.
- [wav2vec 2.0](https://arxiv.org/abs/2006.11477) (Baevski et al., 2020). Learning from audio without transcriptions.
- [High Fidelity Neural Audio Compression](https://arxiv.org/abs/2210.13438) (Défossez et al., 2022). Turning sound into tokens.
