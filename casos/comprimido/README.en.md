# Compressed and blind

An AI reads postcodes well. You compress it to fit in a small device and it stops seeing.

<!-- aviso -->

**Gabriel, post office:** The AI read nine out of ten digits without trouble. To fit it into the handheld reader we compressed it: each weight now takes up 4 bits instead of 64. Now it gets one in ten right, which is no better than guessing. Other offices compressed it the same way and theirs works.

<!-- arreglo -->

With 4 bits there are only fifteen possible values, from −7 to 7. `escala_de` decides how much each notch is worth, and it does so using the largest weight in the whole network. One square of the drawing has weights a hundred times larger than the others, and because of it all the rest get rounded to zero.

Change it so that each square has its own scale.

<!-- explicacion -->

Compressing like this is called **quantisation**: storing each weight as a small integer plus a shared scale. If a single weight is huge, the scale stretches to fit it, and the normal ones all fall to zero.

Looking at the weights once compressed gives it away. Out of 640, only nine kept anything.

The odd weight had its reason. This office's scanner has a dirty sensor in one square that reads a hundred times lower, so the network learnt to make up for it. With one scale per square, each one uses all fifteen of its values and only 64 more numbers need storing.

**In real life** large language models also have a few outsized values that spoil compression. In 2022, [LLM.int8()](https://arxiv.org/abs/2208.07339) handled them separately and managed to compress huge models without losing accuracy. The digits are by E. Alpaydin and C. Kaynak, [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

<!-- /explicacion -->
