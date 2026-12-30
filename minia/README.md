# minia

El motor del curso: lo que hay debajo de cada red que se entrena aquí, en 400 líneas de Python y NumPy. Sin PyTorch ni TensorFlow, para que no quede nada sin ver.

| Archivo | Qué tiene |
|---|---|
| [`tensor.py`](tensor.py) | `Tensor`: un array de NumPy que recuerda cómo se calculó y sabe repartir el gradiente hacia atrás con `backward()` |
| [`capas.py`](capas.py) | `Lineal`, `MLP` y el optimizador `Adam`, construidos sobre `Tensor` |
| [`llm.py`](llm.py) | Acceso a un modelo de lenguaje: uno simulado, para trabajar sin red, o Claude |

Con esto basta para enseñar a una red la forma de un seno:

```python
import numpy as np
from minia import MLP, Adam, Tensor

rng = np.random.default_rng(0)
x = rng.uniform(-3, 3, (200, 1))
y = np.sin(x)                                   # lo que queremos que aprenda

red = MLP([1, 16, 16, 1], rng)
opt = Adam(red.parametros(), lr=0.01)
for paso in range(1001):
    perdida = ((red(Tensor(x)) - Tensor(y)) ** 2).mean()
    perdida.backward()                          # gradientes de todos los pesos
    opt.paso()
    if paso % 250 == 0:
        print(paso, round(float(perdida.datos), 4))
```

La pérdida baja de 3,78 a 0,0003 en mil pasos. Cómo funciona cada pieza se cuenta en los módulos [1](../modulos/01-aprender-de-datos/README.md) y [2](../modulos/02-redes-neuronales/README.md), y con este mismo motor se entrena el GPT del Quijote en el [módulo 7](../modulos/07-transformer/README.md).

[Volver al inicio](../README.md)
