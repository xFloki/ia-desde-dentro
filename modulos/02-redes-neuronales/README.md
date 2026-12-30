# 02 · Redes neuronales

¿Cómo sabe cada peso de una red hacia dónde moverse? Con la regla de la cadena, aplicada de atrás hacia delante.

Conviene haber leído antes [Aprender de datos](../01-aprender-de-datos/README.md) y la guía [Clasificar](../../guias/clasificar.md).

## La idea

Dos espirales entrelazadas, una de puntos azules y otra de puntos rojos. Ninguna recta las separa: la que encuentra el programa acierta un 69 %. Una red neuronal pequeña llega al 100 %, porque puede **doblar el espacio** hasta que las espirales queden a lados distintos.

Una neurona hace muy poco: multiplica cada entrada por un peso, suma, y pasa el resultado por una función curva. Lo interesante es apilarlas. La primera capa dibuja bordes rectos, la segunda los combina en curvas y la siguiente combina curvas.

<!-- pregunta: apuesta -->
**Apilas diez capas pero quitas la función curva que hay entre ellas. ¿Qué consigues?**

- **A.** Una red más profunda, algo menos precisa
- **B.** Lo mismo que con una sola capa
- **C.** Una red que no se puede entrenar

<details><summary>Respuesta</summary>

**B.** Multiplicar por una matriz y luego por otra equivale a multiplicar por una sola. Sin la función curva (la activación), diez capas valen por una y vuelves a tener una recta.

</details>
<!-- /pregunta -->

## Cómo funciona

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/02-perceptron-multicapa-oscuro.svg">
  <img alt="Red con dos entradas, dos capas ocultas de cuatro neuronas y una salida. Cada neurona se conecta con todas las de la capa siguiente. El número de neuronas es solo un ejemplo." src="../../docs/diagramas/02-perceptron-multicapa-claro.svg" width="640">
</picture>

Cada capa calcula

$$h = \sigma(x\,W + b)$$

donde $x$ es lo que entra, $W$ la matriz de pesos, $b$ el sesgo y $\sigma$ la **activación**, por ejemplo $\tanh$ o ReLU, que deja pasar lo positivo y anula lo negativo.

### Repartir la culpa

La red se equivoca y hay miles de pesos. ¿Cuánta culpa tiene cada uno? La **retropropagación** lo calcula con una sola pasada hacia atrás. Si la pérdida depende de $s$ y $s$ depende de $w$, las derivadas se multiplican:

$$\frac{\partial L}{\partial w} = \frac{\partial L}{\partial s}\cdot\frac{\partial s}{\partial w}$$

Con números se ve mejor. Cada nodo solo necesita saber dos cosas: qué gradiente le llega y cómo depende su salida de sus entradas.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/02-retropropagacion-oscuro.svg">
  <img alt="Grafo de cálculo con w=0,5, x=2 y b=1. Hacia delante: el producto da 1, la suma 2 y la pérdida (s−5)² da 9. Hacia atrás: el gradiente de s es −6, el de b −6, el de w −12 y el de x −3." src="../../docs/diagramas/02-retropropagacion-claro.svg" width="640">
</picture>

<!-- animacion: retropropagacion -->
<img alt="Una red de cinco neuronas calcula su salida hacia delante, el error vuelve hacia atrás repartiéndose por las conexiones y los pesos se corrigen." src="../../docs/animaciones/gif/retropropagacion.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/02-redes-neuronales.html#animacion)
<!-- /animacion -->

La gracia es el precio. Calcular el gradiente de **todos** los pesos cuesta más o menos lo mismo que un par de pasadas hacia delante, haya mil o mil millones.

<!-- laboratorio: red -->
**Laboratorio.** [Entrena una red y mira cómo dobla el plano](https://xfloki.github.io/ia-desde-dentro/modulos/02-redes-neuronales.html#laboratorio)
<!-- /laboratorio -->

### Medir el error y dar el paso

Para clasificar, la pérdida habitual es la **entropía cruzada**: $L = -\log p$, donde $p$ es la probabilidad que el modelo daba a la respuesta correcta. Si le daba un 90 %, la pérdida es 0,1. Si le daba un 1 %, es 4,6. Estar muy seguro y equivocarse sale caro.

Con el gradiente en la mano falta decidir cuánto se mueve cada peso. El descenso puro usa el mismo paso para todos. **Adam** lleva dos cuentas por cada peso: la media de sus últimos gradientes, que da inercia, y la media de sus cuadrados, que dice cómo de grandes suelen ser. Divide la primera entre la raíz de la segunda, y así un peso con gradientes diminutos avanza a un ritmo parecido al de los demás. Son diez líneas en [`capas.py`](../../minia/capas.py), y es lo que usan casi todos los módulos.

## En el código

```bash
python modulos/02-redes-neuronales/red.py
```

Todo el repositorio se entrena con un motor propio, [`minia/tensor.py`](../../minia/tensor.py), de unas 200 líneas. Es una versión pequeña de lo que hacen PyTorch o JAX: cada operación recuerda de dónde viene y cómo repartir el gradiente hacia atrás. Así es la multiplicación:

```python
def __mul__(self, otro):
    otro = a_tensor(otro)

    def repartir(g):
        self._sumar_grad(g * otro.datos)
        otro._sumar_grad(g * self.datos)

    return self._nuevo(self.datos * otro.datos, (self, otro), repartir)
```

El método `backward()` ordena las operaciones de la última a la primera y llama a `repartir` en cada una.

¿Cómo saber que el motor no miente? Se mueve cada número un poquito, se mira cuánto cambia la pérdida y se compara con el gradiente calculado. La diferencia máxima es 0,0009, lo esperable con números de 32 bits. Si alguna vez escribes una operación nueva, haz esta comprobación antes que nada.

| Modelo | Acierto en puntos nuevos |
|---|---|
| Sin capas ocultas | 69 % |
| Dos capas de 32 neuronas | 100 % |

El programa termina dibujando en la terminal la frontera que ha aprendido la red.

## Dónde falla

**El gradiente se apaga o explota.** Al multiplicar muchas derivadas seguidas, el resultado tiende a cero o a infinito. Por eso las redes profundas usan ReLU, pesos iniciales de tamaño controlado, normalización y conexiones residuales. Las verás juntas en el [módulo 07](../07-transformer/README.md).

**El punto de partida importa.** Si todos los pesos empiezan iguales, todas las neuronas de una capa reciben el mismo gradiente y nunca se diferencian. Hay que empezar con números al azar.

**No sabe que no sabe.** Lejos de los puntos de entrenamiento la red puede responder con la misma seguridad, o con más. Fíjate en las esquinas del dibujo: nunca hubo datos ahí y aun así elige color.

**Puede memorizar cualquier cosa.** Una red grande aprende incluso etiquetas puestas al azar. Que baje la pérdida de entrenamiento no demuestra nada por sí solo.

## Ejercicios

1. Añade a `Tensor` la operación seno, con su gradiente, y compruébala con `comprobar_gradiente`.

   <details><summary>Pista</summary>

   La derivada del seno es el coseno. Copia la estructura de `exp` o de `tanh`.

   </details>

2. ¿Cuál es la red más pequeña que separa las espirales? Prueba una capa de 2, 3, 4 y 8 neuronas, y dos capas de 3.

   <details><summary>Pista</summary>

   Cuenta parámetros con `n_parametros()`. Compara redes de tamaño parecido y distinta profundidad, y repite con varias semillas antes de sacar conclusiones.

   </details>

3. Cambia Adam por descenso de gradiente puro. ¿Cuántos pasos más necesitas?

   <details><summary>Pista</summary>

   Para quitarlo basta con `p.datos -= lr * p.grad` para cada parámetro, y después poner `p.grad = None`. Tendrás que volver a buscar la tasa de aprendizaje.

   </details>

## Para saber más

- [Learning representations by back-propagating errors](https://doi.org/10.1038/323533a0) (Rumelhart, Hinton y Williams, 1986). El artículo que popularizó la retropropagación. Son cuatro páginas.
- [Understanding deep learning requires rethinking generalization](https://arxiv.org/abs/1611.03530) (Zhang y otros, 2016). El experimento de las etiquetas al azar.
- [Adam: A Method for Stochastic Optimization](https://arxiv.org/abs/1412.6980) (Kingma y Ba, 2014). El optimizador que usan casi todos los módulos de este curso.
