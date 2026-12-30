# The wolf and the snow

An AI tells wolves from dogs, until someone walks their dog on a snowy day.

<!-- aviso -->

**Aitor, forest ranger:** We put cameras in the hills and the AI warns us if a wolf goes by. On the photos they showed us it was perfect. Now it warns me every time someone walks their dog in the snow, and it never mentioned the wolf we saw by the river.

<!-- arreglo -->

In the photos it learnt from, the wolves were in the snow and the dogs in the park. Looking at the background was easier than looking at the ears, and earned the same mark.

`preparar` decides what the network sees of each photo. Change it so that only the head gets through. `CAJA` tells you where it is.

<!-- explicacion -->

The network knew nothing about wolves. It had learnt to see snow. This is called a **shortcut**: an easy signal that goes along with the right one in the training data, and fails when the two part ways.

Two things give it away: the weights, which sit on the background, and the fact that the network is just as sure when you cover the animal.

Here we knew where the head was, and cropping was enough. When you do not know, you need photos that break the coincidence: wolves without snow and dogs with it.

**In real life** there is a famous experiment. In 2016, some researchers trained [a classifier like this on purpose, with twenty photos](https://arxiv.org/abs/1602.04938), and showed it to 27 students. At first ten of them trusted it. Once they saw what it was looking at, only three did.

<!-- /explicacion -->
