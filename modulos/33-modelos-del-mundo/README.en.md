# 33 · World models

Can you learn to do something almost without practising it? Yes, if you first learn how the world responds and rehearse in your head.

It helps to have read [Reinforcement learning](../19-refuerzo/README.en.md) first.

## The idea

Before overtaking a lorry you do not just try it and see what happens. You imagine where each car will be in five seconds and, if you do not like the ending, you do not pull out. You carry inside you a model of how things move.

The agent in [module 19](../19-refuerzo/README.en.md) had nothing like that: it tried thousands of times and kept what earned a reward. In a game it does not matter. With a robot that breaks, or with patients, it does.

A **world model** answers a single question: if I am like this and I do that, how will I be afterwards? With that piece you can practise without moving.

<!-- pregunta: apuesta -->
**You have to swing up a pendulum with a motor too weak to lift it in one go: you have to rock it. How much real experience does an agent need if it learns a model and plans with it?**

- **A.** About five six-second games
- **B.** About two hundred games
- **C.** Several thousand, like the maze in module 19

<details><summary>Answer</summary>

**A.** Five games: half a minute of experience. What it spends is computation, because before each move it imagines 300 futures.

</details>
<!-- /pregunta -->

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/33-modelo-del-mundo-oscuro.svg">
  <img alt="The observation enters a model that predicts the next state. With it, three plans of three actions are imagined, with results 3, 8 and 5. Plan 2 is chosen, only its first action is carried out in the real world, and what really happens comes back as an observation and as data for improving the model." src="../../docs/en/diagramas/33-modelo-del-mundo-claro.svg" width="640">
</picture>

**Learning the model.** A network receives the state and the action, and predicts the change:

$$\hat{s}_{t+1} = s_t + f(s_t, a_t)$$

It is trained like any other: there is a right answer, which is what happened. No reward is needed. That is why every second of experience teaches something, even the bad ones.

**Planning.** A hundred random plans of twenty actions are made up and lived through inside the model. The ten that end best are taken, another hundred similar to them are made up, and so on again. It is called the cross-entropy method.

**Taking one step and thinking again.** Only the first action of the winning plan is carried out. You look at what really happened and plan from scratch. That way a mistake, in the model or in the plan, does not drag the following ones along. It is called **model predictive control**.

<!-- animacion: imaginar -->
<img alt="An agent learns to predict what happens after each action, imagines several plans without moving, chooses the best, takes a single step and imagines again. The further ahead it imagines, the more the error builds up." src="../../docs/animaciones/gif/imaginar.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/33-modelos-del-mundo.html#animacion)
<!-- /animacion -->

<!-- laboratorio: pendulo -->
**Lab.** [Watch the pendulum imagine and change how much it knows](https://xfloki.github.io/ia-desde-dentro/en/modulos/33-modelos-del-mundo.html#laboratorio)
<!-- /laboratorio -->

### On a large scale

A pendulum is three numbers. With a camera, each observation is millions, and predicting every pixel is very expensive and almost all of it useless: it does not matter how each leaf on the tree moves. There are several ways out, and all of them are called "world models", although they do different things. The first two were born for deciding, the third for understanding (although it is now also used for planning) and the fourth for generating:

- **Imagining in summary.** The image is compressed into a vector and the next vector is predicted. **Dreamer** learns this way, and practises inside what it imagines.
- **Predicting only what helps to decide.** **MuZero**, heir to AlphaZero, does not rebuild the board: it predicts moves, rewards and who wins. It is [Connect Four](../../proyectos/cuatro-en-raya/README.en.md) without being given the rules.
- **Predicting the meaning, not the pixels.** This is what **JEPA** proposes: filling in the missing part of a video in the space of [embeddings](../05-embeddings/README.en.md).
- **Generating the whole video.** Models such as [**Genie**](https://arxiv.org/abs/2402.15391) make up settings you can move around in. They are impressive, and their problem is the one in this module: the further they imagine, the more they drift.

Current robots usually take another route: **vision-language-action** models, such as [RT-2](https://arxiv.org/abs/2307.15818), which look, read the order and give the movement, without deliberately imagining anything. The two paths are merging.

## In the code

```bash
python modulos/33-modelos-del-mundo/mundo.py
```

[`mundo.py`](mundo.py) takes about 25 seconds. The reward goes from 0 (hanging down) to 1 (upright and still):

| What it knows about the world | Reward |
|---|---|
| Nothing: it acts at random | 0.05 |
| What it learned in 1 game | 0.54 |
| In 3 games | 0.73 |
| In 5 games | 0.99 |
| The exact laws of physics | 0.97 |

What it learned matches exact physics (the two hundredths are the planner's luck). And it is a network of 4,700 numbers that has never heard of gravity.

The first game is random and hardly leaves the bottom. In the following ones it already tries to get up, and by failing it visits new places, which are exactly the ones it was missing. **Its mistakes bring it the data it needs.** With five games played at random, the reward stays around 0.5.

## Where it fails

**Imagining drifts.** Each prediction starts from the previous one, with its error inside:

| Steps imagined | 1 | 5 | 10 | 20 | 40 |
|---|---|---|---|---|---|
| Difference from reality | 1° | 3° | 6° | 8° | 23° |

**Imagining too little is no good either.** To get up, you first have to move away to the other side, and that only pays off if you can see the end:

| Imagines | Thinks again | Reward |
|---|---|---|
| 3 steps | always | 0.01 |
| 10 steps | always | 0.12 |
| 20 steps | always | 0.99 |
| 20 steps | every 5 | 0.99 |
| 20 steps | every 20 | 0.47 |

The last row is the most useful: with the same model, trusting the whole plan cuts the reward in half. And it is not the model's fault: with the exact laws the same thing happens, 0.51. The plan is approximate, and at the top any slip is costly if you do not look again.

**The planner looks for the holes in the model.** If, in a corner where it has never been, the model mistakenly believes there is a reward, it will go there. It is [optimising the measure instead of the goal](../19-refuerzo/README.en.md), but inside your own head. You fight it by training several models and distrusting the places where they disagree.

**A world that looks right is not a world that is understood.** A video generator can draw a glass falling perfectly and forget that it exists when it goes out of shot. In an [experiment with simulated balls](https://arxiv.org/abs/2411.02385), the generators were right in cases similar to the ones they had seen and failed outside them: they copied the nearest example. Looking real does not prove that it has learned the laws.

**A robot at 95% does not understand the task either.** When [the objects, the positions or the order are changed](https://arxiv.org/abs/2510.03827), models that scored above 90% on the exam drop as low as 0%.

## Exercises

1. Change the pendulum halfway through a game: make the motor push the other way. How many games does it take to adapt?

   <details><summary>Hint</summary>

   Change the 3 in `mover` to -3. The old model no longer gets anything right, and if you train on everything it remembers it does not improve for several games either: the old memories now lie. Try training only on the latest ones: in about four games it does well again.

   </details>

2. Train three models with different seeds and subtract their disagreement from the imagined reward. Does the second game improve?

   <details><summary>Hint</summary>

   Imagine the same plan with all three and measure the deviation of the angle at each step.

   </details>

3. Add noise to what the agent sees. What helps more, imagining more plans or thinking again more often?

   <details><summary>Hint</summary>

   Add noise to `s` only when calling `planear`, not in `mover`. The world is still the same; it is its eyes that fail.

   </details>

## Further reading

- [World Models](https://arxiv.org/abs/1803.10122) (Ha and Schmidhuber, 2018). An agent that practises inside its own dream, with an interactive demonstration.
- [Deep Reinforcement Learning in a Handful of Trials](https://arxiv.org/abs/1805.12114) (Chua et al., 2018). This module's recipe, with several models at once.
- [Mastering Atari, Go, Chess and Shogi by Planning with a Learned Model](https://arxiv.org/abs/1911.08265) (Schrittwieser et al., 2019). MuZero.
- [Mastering Diverse Domains through World Models](https://arxiv.org/abs/2301.04104) (Hafner et al., 2023). DreamerV3, with the same settings in more than 150 tasks.
- [V-JEPA 2](https://arxiv.org/abs/2506.09985) (Assran et al., 2025). Predicting video in the space of meanings, and planning with a robot.
