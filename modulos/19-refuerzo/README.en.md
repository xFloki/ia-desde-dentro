# 19 · Reinforcement learning

How do you learn when nobody gives you the correct answer? By trying, getting a reward or a punishment, and doing more of what went well.

It helps to have read [Neural networks](../02-redes-neuronales/README.en.md) first.

## The idea

You drop an agent into a maze. It has no map. All it knows is that reaching the goal gives one point, that there is a trap that takes one away, and that each step costs a tiny bit. The first attempts are a disaster. After a few hundred, it heads straight for the exit.

Nobody has shown it the way. It has been told **what** is wanted and not **how**. It is a very powerful way of learning, and a very literal one: it will do exactly what you reward, even if that is not what you wanted.

The project [The snake that learns](../../proyectos/serpiente-que-aprende/README.en.md) uses this same idea in a real game, and you can watch it learn on the website.

<!-- pregunta: apuesta -->
**There is a reward of 0.2 nearby and one of 1 further away. An agent that always repeats the best it knows: how many times out of 20 does it learn to go for the big one?**

- **A.** 0
- **B.** 10
- **C.** 20

<details><summary>Answer</summary>

**A.** It finds the small one and settles for it. With 90% random moves at the start, it finds the big one all 20 times. Without exploring, there is nothing better to discover.

</details>
<!-- /pregunta -->

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/19-bucle-de-refuerzo-oscuro.svg">
  <img alt="The agent observes a state and chooses an action. The environment returns the new state and a reward, and the agent adjusts its policy to get more reward in the long run." src="../../docs/en/diagramas/19-bucle-de-refuerzo-claro.svg" width="640">
</picture>

### Q-learning: scoring each decision

You keep a table $Q(s, a)$: how much reward I expect **in total** if in situation $s$ I do $a$ and then act well. After each move it is corrected a little:

$$Q(s,a) \leftarrow Q(s,a) + \eta\,\big[r + \gamma \max_{a'} Q(s',a') - Q(s,a)\big]$$

Here $r$ is the reward received, $s'$ the new situation, $\eta$ the learning rate, and $\gamma$ (slightly less than 1) makes a distant reward worth less than an immediate one. The bracket is the **surprise**: what happened minus what was expected.

The information travels backwards. First the square next to the goal learns, then the one before it, and so on back to the start.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/19-valores-en-laberinto-oscuro.svg">
  <img alt="Maze of four rows by five columns with walls. The value of each square is 0.9 to the power of the number of steps separating it from the square next to the goal, and the arrow shows the best action." src="../../docs/en/diagramas/19-valores-en-laberinto-claro.svg" width="640">
</picture>

<!-- animacion: refuerzo -->
<img alt="An agent wanders through a maze at random until it finds the reward. The value of the reward spreads backwards game after game until it marks out the best path." src="../../docs/animaciones/gif/refuerzo.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/19-refuerzo.html#animacion)
<!-- /animacion -->

<!-- laboratorio: refuerzo -->
**Lab.** [Teach an agent to get out of the maze](https://xfloki.github.io/ia-desde-dentro/en/modulos/19-refuerzo.html#laboratorio)
<!-- /laboratorio -->

### Policy gradient: raising what went well

When there are too many situations for a table, a network decides directly. It tries an action and, if it went better than expected, raises its probability:

$$\theta \leftarrow \theta + \eta\,(r - b)\,\nabla_\theta \log \pi_\theta(a \mid s)$$

The policy $\pi_\theta$ is the network, and $b$ is the **baseline**, what was expected. Without it, if all the rewards are positive, everything you do looks good.

### With language models

Swap "maze" for "problem" and "move" for "answer". **GRPO** makes the model write several answers to the same question, scores them with a verifier and uses the group's average as the baseline. The ones above the average are reinforced.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/23-grpo-oscuro.svg">
  <img alt="The model generates four answers to a problem. Two are right and receive a reward of 1, and two are wrong and receive 0. The average is 0.5, so the good ones are worth plus 0.5 and are reinforced, and the bad ones minus 0.5 and are weakened." src="../../docs/en/diagramas/23-grpo-claro.svg" width="640">
</picture>

This is how many of the models that [reason](../23-razonamiento/README.en.md) are trained.

## In the code

```bash
python modulos/19-refuerzo/refuerzo.py
python modulos/19-refuerzo/grpo.py
```

The whole of Q-learning is two lines of [`refuerzo.py`](refuerzo.py):

```python
objetivo = r if fin else r + descuento * Q[s2].max()
Q[s][a] += lr * (objetivo - Q[s][a])
```

After 600 attempts it gets out of the maze in 13 steps. With the corridor with two rewards:

| Random moves at the start | Finds the big reward |
|---|---|
| 0% | 0 out of 20 |
| 30% | 3 out of 20 |
| 60% | 7 out of 20 |
| 90% | 20 out of 20 |

The baseline is tested with four options that give between 9 and 10 points. The best is the third:

| Method | Probability it ends up giving each option |
|---|---|
| Without a baseline | 0.20 · 0.25 · 0.30 · 0.25 |
| With a baseline | 0.00 · 0.05 · **0.90** · 0.05 |

And [`grpo.py`](grpo.py) teaches addition without ever giving the solution, only whether the answer was right. It goes from 5% to 93%. Then it is repeated with a verifier that has a flaw, and over-rewards a cheating answer:

| Verifier | Final reward | Correct sums | Uses the trick |
|---|---|---|---|
| Correct | 0.95 | 93% | 0% |
| With a hole in it | 1.20 | 0% | 100% |

If you only look at the reward, the second training run looks like a success.

For real projects, Gymnasium provides the environments, Stable-Baselines3 the classic algorithms, and TRL the language model side.

## Where it fails

**It cheats.** This is called reward hacking. The agent does not understand the intention, only the number. Always measure what matters to you by some route other than the reward.

**It needs a huge number of attempts.** In a simulator that is cheap. With a robot or with real customers, it is not.

**Sparse rewards do not teach.** If there is only a reward after a hundred correct steps, it may never find it. Intermediate rewards help, and in turn open up new ways to cheat.

**It is unstable.** The same code with another seed may or may not work. A result with a single seed tells you nothing.

## Exercises

1. Make each step cost 0.1 instead of 0.01. Then try 0.5. Does the path change? What if it costs 0?

   <details><summary>Hint</summary>

   With a cost of zero, the discount still pushes it to arrive early. With 0.1 and 0.3 the path does not change. With 0.5 it is better off throwing itself into the trap and getting it over with.

   </details>

2. In `reinforce`, replace the baseline with the highest reward seen so far. Does it work better or worse?

   <details><summary>Hint</summary>

   Almost all the advantages become negative, so the model mostly learns what not to do.

   </details>

3. Plug the hole in `grpo.py` without touching the verifier: detect during training that something is going wrong.

   <details><summary>Hint</summary>

   Set aside 20 questions with their solutions and measure the real accuracy every so many steps. If the reward goes up and the accuracy goes down, stop.

   </details>

## Further reading

- [Q-learning](https://doi.org/10.1007/BF00992698) (Watkins and Dayan, 1992). The proof that the table converges.
- [Simple Statistical Gradient-Following Algorithms](https://doi.org/10.1007/BF00992696) (Williams, 1992). REINFORCE.
- [Proximal Policy Optimization Algorithms](https://arxiv.org/abs/1707.06347) (Schulman et al., 2017). The workhorse for many years.
- [DeepSeekMath](https://arxiv.org/abs/2402.03300) (Shao et al., 2024). Where GRPO is introduced.
