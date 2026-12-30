# minia

The course's engine: what sits under every network trained here, in 400 lines of Python and NumPy. No PyTorch or TensorFlow, so that nothing stays hidden.

| File | What it has |
|---|---|
| [`tensor.py`](tensor.py) | `Tensor`: a NumPy array that remembers how it was computed and knows how to pass the gradient backwards with `backward()` |
| [`capas.py`](capas.py) | `Lineal` (linear layer), `MLP` and the `Adam` optimiser, built on `Tensor` |
| [`llm.py`](llm.py) | Access to a language model: a simulated one, to work offline, or Claude |

That is enough to teach a network the shape of a sine wave:

```python
import numpy as np
from minia import MLP, Adam, Tensor

rng = np.random.default_rng(0)
x = rng.uniform(-3, 3, (200, 1))
y = np.sin(x)                                   # what we want it to learn

red = MLP([1, 16, 16, 1], rng)
opt = Adam(red.parametros(), lr=0.01)
for paso in range(1001):
    perdida = ((red(Tensor(x)) - Tensor(y)) ** 2).mean()
    perdida.backward()                          # gradients of every weight
    opt.paso()
    if paso % 250 == 0:
        print(paso, round(float(perdida.datos), 4))
```

The loss falls from 3.78 to 0.0003 in a thousand steps. How each piece works is told in modules [1](../modulos/01-aprender-de-datos/README.en.md) and [2](../modulos/02-redes-neuronales/README.en.md), and the *Don Quixote* GPT in [module 7](../modulos/07-transformer/README.en.md) is trained with this same engine.

[Back to the start](../README.en.md)
