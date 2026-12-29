# 09 · Fine-tuning

How do you specialise a model without training it from scratch? You start from what it already knows and teach it a little more, touching as little as possible.

It helps to have read [Text generation](../08-generacion/README.en.md) first.

## The idea

We have a model that has only read *Don Quixote* in Spanish. If you ask it to continue "Corta " (it can mean "cut" or "short"), it writes "la boca, y así como a lo más de aquello que había merced…", in the voice of the novel. We teach it nine Spanish cooking recipes in under a minute, and now it writes:

> Corta el calabacín, la berenjena, el pimiento y la cebolla en dados. Sofríe la cebolla en aceite de oliva.

That is "Dice the courgette, the aubergine, the pepper and the onion. Fry the onion gently in olive oil." Nobody learns Spanish from nine recipes. It learned it by reading Cervantes, and the tuning only changed the subject. That is **fine-tuning**: making one expensive training run serve many cheap uses.

<!-- pregunta: apuesta -->
**After learning to cook, how does it do on *Don Quixote*?**

- **A.** The same as before, because the new is added to the old
- **B.** Worse
- **C.** Better, because it has read more

<details><summary>Answer</summary>

**B.** Its loss on *Don Quixote* goes from 1.40 to 3.25. The same weights are used for everything: moving them towards cooking moves them away from Cervantes. This is called **catastrophic forgetting**.

</details>
<!-- /pregunta -->

## How it works

### LoRA: adding instead of changing

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/09-lora-oscuro.svg">
  <img alt="The input x goes through the frozen matrix W and, in parallel, through two small trainable matrices A and B of rank r. The two outputs are added. With d equal to 4096 and r equal to 8, W has 16.8 million numbers and A plus B 65,536." src="../../docs/en/diagramas/09-lora-claro.svg" width="640">
</picture>

Instead of touching the matrix $W$, you freeze it and add a correction made of two narrow matrices:

$$y = x\,W + s\;x\,A\,B$$

If $W$ measures $d \times d$, then $A$ measures $d \times r$ and $B$ measures $r \times d$, with a very small $r$. The number $s$ controls how much the correction weighs. $B$ starts at zero, so at first the model behaves exactly as before.

The advantage is practical. The correction takes up very little space, trains with much less memory, and lets you have twenty specialities on top of a single base model. And if you only use one, you add $s\,A\,B$ to $W$ and it costs nothing when generating.

<!-- animacion: lora -->
<img alt="A large weight matrix is frozen. Beside it, two narrow matrices are multiplied to form a correction of the same size, which is added to the original." src="../../docs/animaciones/gif/lora.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/09-ajuste-fino.html#animacion)
<!-- /animacion -->

### Learning from preferences

For many things there is no correct answer to copy, but it is easy to say which of two you like better. That is what **DPO** works with:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/09-dpo-oscuro.svg">
  <img alt="Each example has a question, a preferred answer and a rejected one. The model being trained and a frozen reference copy score both, and the DPO loss updates only the model being trained." src="../../docs/en/diagramas/09-dpo-claro.svg" width="640">
</picture>

$$L = -\log\,\sigma\Big(\beta\,\big[\Delta(\text{preferred}) - \Delta(\text{rejected})\big]\Big)$$

Here $\Delta$ is how much the probability of an answer has risen (as a logarithm) compared with the original model, $\sigma$ is the sigmoid function and $\beta$ says how costly it is to move away from that original. To turn a model that continues texts into an assistant, you first show it examples of good answers and then refine it with preferences like these.

### Tune, ask or search?

| You need… | Try first |
|---|---|
| It to follow instructions or a format | A good [prompt](../11-prompting/README.en.md) |
| It to know your documents, which change | [RAG](../13-rag/README.en.md) |
| A tone, or a very repetitive task with hundreds of examples | Fine-tuning |
| A small model that imitates a large one at one task | Distillation: fine-tuning on the large model's answers, if its licence allows it |

## In the code

```bash
python modulos/09-ajuste-fino/lora.py
python modulos/09-ajuste-fino/dpo.py
```

LoRA is a layer that wraps another ([`lora.py`](lora.py)):

```python
def __call__(self, x):
    return self.base(x) + x @ self.A @ self.B * self.escala
```

150 steps with nine recipes. The loss is measured on recipes it has not seen:

| Model | Parameters trained | Loss on recipes | Loss on *Don Quixote* |
|---|---|---|---|
| Original | 0 | 2.64 | 1.40 |
| Full fine-tuning | 356,256 (100%) | 1.85 | 3.25 |
| LoRA, rank 4 | 18,432 (5%) | 1.59 | 3.09 |

LoRA generalises better here, probably because it has less room to memorise nine recipes. You can tell from its text that it has memorised less: "Corta el calabaza y córtala en deja reposar…", which mixes up genders and jams two instructions together. Full fine-tuning, on the other hand, recites whole sentences from the recipes.

<!-- laboratorio: lora -->
**Lab.** [The same GPT, with and without the recipe adapter, writing at the same time](https://xfloki.github.io/ia-desde-dentro/en/modulos/09-ajuste-fino.html#laboratorio)
<!-- /laboratorio -->

The adapter in the lab is trained the same way: rank 4 and 150 steps on the first nine recipes. `herramientas/exportar_modelos.py lora` does it in about twenty seconds.

[`dpo.py`](dpo.py) starts from a model that imitates the internet and uses 2,000 comparisons between pairs of answers:

| Type of answer | Before | β = 2 | β = 0.5 |
|---|---|---|---|
| Correct and brief | 15% | 34% | 80% |
| Correct but endless | 30% | 38% | 17% |
| "I don't know" when it does not know | 3% | 4% | 3% |
| Something made up, said with confidence | 40% | 21% | 1% |
| Rude | 12% | 4% | 0% |

For real models people use libraries such as PEFT and TRL, from Hugging Face, and a GPU.

## Where it fails

**It is no good for loading data.** Teaching it new facts through fine-tuning works badly and [can increase made-up answers](https://arxiv.org/abs/2405.05904). That is what search is for.

**It learns what you reward, not what you want.** Look at the DPO table: with β = 0.5, "I don't know" drops from 3% to 2.5%, even though it is a valued answer. The probability the best answer gains comes out of all the others. If people like long, confident answers, you will get a long-winded, confident model.

**LoRA forgets too.** In the literature it forgets less than full fine-tuning, and in exchange it learns less. Here the difference is small, 3.09 against 3.25.

**It ages twice.** When a better base model comes out, your tuning does not carry over. Keep the data and the evaluation, because those are what you reuse.

## Exercises

1. Try ranks of 1, 2, 8 and 32. From which one does LoRA start reciting the recipes?

   <details><summary>Hint</summary>

   Compare the loss on the training recipes with the loss on the test recipes. When they drift apart, it is memorising.

   </details>

2. Reduce the forgetting by mixing half recipes and half *Don Quixote* in each batch. How much does it learn and how much does it forget now?

   <details><summary>Hint</summary>

   This is called rehearsal. You have to concatenate two calls to `lote`, one with each text.

   </details>

3. In DPO, flip 20% of the comparisons, as if people made mistakes. Which β holds up best?

   <details><summary>Hint</summary>

   With noisy labels it is better not to stray too far from the starting point.

   </details>

## Further reading

- [LoRA: Low-Rank Adaptation of Large Language Models](https://arxiv.org/abs/2106.09685) (Hu et al., 2021). The method in this module.
- [Training language models to follow instructions with human feedback](https://arxiv.org/abs/2203.02155) (Ouyang et al., 2022). How GPT-3 became an assistant.
- [Direct Preference Optimization](https://arxiv.org/abs/2305.18290) (Rafailov et al., 2023). Preferences without a separate reward model.
- [LoRA Learns Less and Forgets Less](https://arxiv.org/abs/2405.09673) (Biderman et al., 2024). The careful comparison between the two.
