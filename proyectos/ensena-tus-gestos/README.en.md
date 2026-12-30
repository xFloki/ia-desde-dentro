# Teach it your gestures

Make a gesture in front of the camera, press a button, and in a second and a half it has learned it. With three gestures you can play without touching the keyboard.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/ensena-tus-gestos.html"><img src="../../docs/readme/proyectos/ensena-tus-gestos.gif" width="640" alt="Teach it your gestures: Teach it three gestures on camera and play."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: gestos -->
**Lab.** [Teach it three gestures and play with them](https://xfloki.github.io/ia-desde-dentro/en/proyectos/ensena-tus-gestos.html#laboratorio)
<!-- /laboratorio -->

The camera image does not leave your browser. If you have no camera, there is a puppet that you move yourself.

On your computer it works with photos. Put each gesture in a subfolder:

```bash
pip install pillow
python proyectos/ensena-tus-gestos/gestos.py mis_fotos nueva.jpg   # ¿qué gesto es?
python proyectos/ensena-tus-gestos/gestos.py --examen              # cuántas fotos hacen falta
```

## The basics

| Question | Answer |
|---|---|
| Whose is it? | Ours, made from scratch. You train it, every time, and it uses no pre-trained network. |
| What did it learn from? | From your camera images. It is one of the few projects that learn from you while you use them. |
| What can it do? | Share out 100% among the gestures you have taught it. |
| Why does it fail? | It looks at outlines and where they are. If you move, the background changes or someone else puts their hand there, it gets lost. |

## How it works

**From the image to 288 numbers.** The image is shrunk to 48×48 in grey and divided into 36 zones. In each zone it measures how much edge there is in eight directions. It is a technique from 2005 called HOG, and there is nothing learned in it. It ignores the colours and almost all of the lighting: it only sees outlines. In the lab they are drawn below the camera.

**From the numbers to the gesture.** A logistic regression (the guide [Classifying](../../guias/clasificar.en.md)) is trained from scratch every time you teach it something. With a few dozen examples it takes an instant, and that is why it seems to learn live.

**Why so little is enough.** The hard work, choosing what to look at, is already done. It is the same idea as using a large pretrained model and adding a small layer to it ([module 9](../../modulos/09-ajuste-fino/README.en.md)). Here the features were chosen by people. The normal thing today is for them to be chosen by a network that has seen millions of photos.

## How many photos it needs

Rock, paper or scissors, with 372 photos of four different hands. By chance it would get 33% right. "Pixels" is the same model, but it just receives the shrunken photo:

| Photos of each gesture | Your hand, pixels | Your hand, edges | Another hand, pixels | Another hand, edges |
|---|---|---|---|---|
| 1 | 72% | 82% | 38% | 48% |
| 5 | 89% | **96%** | 41% | **56%** |
| 20 | 97% | 100% | 43% | 57% |
| Those of three other hands | | | 48% | **77%** |

With five photos it already recognises your hand. But show it someone else's and it fails almost half the time, and going from 5 to 20 photos of yours **does not fix it**. What helps is showing it different hands: with three people it goes up from 57 to 77%.

It is the most expensive mistake in many projects: measuring with the same people it learned from. If you only look at the column for your own hand here, the model looks perfect.

## Where it fails

**If you move from your spot.** The zones are fixed. It learns the gesture in the centre; make it in a corner and it is lost. That is why it is best to move a little while you teach it.

**If the background changes.** It also sees the edges of the bookcase behind you. These photos were taken on a white background: in your room it will be harder.

**It cannot say "none".** It always shares out 100% among the gestures it knows. For there to be a "nothing", you have to teach it as one more gesture: that is what "Still" does in the game.

## Going further

- **No programming.** Teach it yourself and have someone else play. Then both of you teach it.
- Make it answer "I don't know" if no gesture goes above 60%.
- Replace `rasgos` with the vectors from an already trained network and repeat the exam.

Photos for the exam: [Rock, Paper, Scissors](http://laurencemoroney.com/rock-paper-scissors-dataset), by Laurence Moroney. The program downloads them; they are not included in the repository.
