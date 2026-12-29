# 03 · Arquitecturas clásicas

¿Por qué una imagen y una frase piden redes distintas? Porque una arquitectura es una forma de contarle a la red lo que ya sabes del problema.

Conviene haber leído antes [Redes neuronales](../02-redes-neuronales/README.md).

## La idea

Entrenas una red para distinguir cruces de cuadrados, pero solo le enseñas figuras en la mitad izquierda de la imagen. Luego le pones una a la derecha. Tú la reconoces sin pensar: una cruz es una cruz esté donde esté. La red densa del módulo anterior no lo sabe, porque cada píxel tiene sus propios pesos y los de la derecha nunca vieron una cruz.

Una **red convolucional** usa el mismo detector en toda la imagen, así que lo que aprende en un sitio vale en todos.

<!-- pregunta: apuesta -->
**La red densa tiene 8.290 parámetros y la convolucional 226. ¿Cuál acierta más con figuras en la zona que ninguna vio al entrenar?**

- **A.** La densa, porque tiene más capacidad
- **B.** La convolucional
- **C.** Las dos fallan por igual

<details><summary>Respuesta</summary>

**B.** La convolucional acierta el 100 % y la densa el 81 %. Tener la estructura adecuada valió más que tener 36 veces más parámetros.

</details>
<!-- /pregunta -->

## Cómo funciona

### Imágenes: convolución

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/03-red-convolucional-oscuro.svg">
  <img alt="Una imagen pasa por una convolución que produce mapas de rasgos, un agrupamiento que los reduce y una capa densa que da la clase. El filtro mira una ventana de tres por tres píxeles." src="../../docs/diagramas/03-red-convolucional-claro.svg" width="640">
</picture>

Un **filtro** es una plantilla pequeña, aquí de 5×5 números. Se desliza por la imagen y en cada posición mide cuánto se parece ese trozo a la plantilla:

$$m_{f,c} = \sum_{i,j} x_{f+i,\;c+j}\; w_{i,j}$$

Los índices $f$ y $c$ son la fila y la columna de la ventana, y $w$ los pesos del filtro, que se aprenden. Varios filtros dan varios mapas. Después se resume quedándose con el máximo de cada mapa, que responde a la pregunta «¿aparece esto en algún sitio?».

<!-- animacion: convolucion -->
<img alt="Un filtro de tres por tres recorre una imagen de un siete, multiplica y suma en cada posición y forma un mapa que después se resume quedándose con los máximos." src="../../docs/animaciones/gif/convolucion.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/03-arquitecturas-clasicas.html#animacion)
<!-- /animacion -->

<!-- laboratorio: convolucion -->
**Laboratorio.** [Pasa un filtro por tu propio dibujo](https://xfloki.github.io/ia-desde-dentro/modulos/03-arquitecturas-clasicas.html#laboratorio)
<!-- /laboratorio -->

### Secuencias: memoria

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/03-red-recurrente-oscuro.svg">
  <img alt="Las palabras el, gato y duerme entran una a una en la misma celda. Cada celda recibe además el estado oculto anterior y produce el siguiente estado y una salida." src="../../docs/diagramas/03-red-recurrente-claro.svg" width="640">
</picture>

Una **red recurrente** lee la secuencia de uno en uno y lleva una memoria $h$ que actualiza en cada paso: $h_t = \tanh(x_t\,W + h_{t-1}\,U)$. Vale para cualquier longitud con los mismos pesos.

El problema es que la memoria se reescribe entera en cada paso. Tras muchos pasos apenas queda rastro del principio. La solución de las redes LSTM y GRU son las **puertas**, números entre 0 y 1 que la propia red calcula. Esta es la de la GRU, simplificada:

$$h_t = (1 - z_t)\,h_{t-1} + z_t\,\tilde{h}_t$$

Con $z_t = 0$ la memoria pasa intacta, y el gradiente también.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/03-puerta-recurrente-oscuro.svg">
  <img alt="En una GRU, la puerta z, entre 0 y 1, pondera el estado anterior por uno menos z y el estado candidato por z. La suma es el nuevo estado. Si z es 0, la memoria pasa intacta." src="../../docs/diagramas/03-puerta-recurrente-claro.svg" width="640">
</picture>

### Comprimir: autoencoder

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/03-autoencoder-oscuro.svg">
  <img alt="La entrada de ocho valores pasa por un codificador hasta un código de dos valores y un decodificador la reconstruye. La pérdida compara la reconstrucción con la entrada." src="../../docs/diagramas/03-autoencoder-claro.svg" width="640">
</picture>

Si obligas a una red a reconstruir su entrada pasando por un cuello muy estrecho, tiene que descubrir qué es lo esencial. Aquí los datos son cuadrados blancos en una imagen de 256 píxeles. Con dos números basta, porque un cuadrado queda descrito por su fila y su columna. Esta idea reaparece en los [embeddings](../05-embeddings/README.md) y en la [difusión latente](../17-difusion/README.md).

## En el código

```bash
python modulos/03-arquitecturas-clasicas/arquitecturas.py
```

Convolucionar es recortar todas las ventanas y multiplicarlas por la misma matriz. Por eso la capa convolucional de [`arquitecturas.py`](arquitecturas.py) es una capa lineal normal aplicada a cada recorte:

```python
mapas = self.filtro(Tensor(ventanas(x, self.k))).relu()  # (n, posiciones, filtros)
```

| Experimento | Sin la estructura adecuada | Con ella |
|---|---|---|
| Figuras en una zona nunca vista | densa, 81 % | CNN, 100 % |
| Recordar el primer símbolo tras 40 pasos | recurrente simple, 45 % | con puerta, 100 % |
| Reconstruir 256 píxeles desde 2 números | imagen media, error 0,057 | autoencoder, error 0,017 |

El 45 % de la recurrente simple es, en la práctica, tirar una moneda: solo hay dos respuestas posibles.

## Dónde falla

**La estructura también limita.** La red convolucional de este módulo resume con un máximo global, así que sabe que hay una cruz pero no dónde. Para localizar objetos hay que conservar los mapas.

**La recurrencia no se puede paralelizar.** El paso 100 necesita el 99, que necesita el 98. Con secuencias largas eso desaprovecha las GPU, y es una de las razones por las que el [transformer](../07-transformer/README.md) la desplazó.

**La puerta ayuda, no hace milagros.** Toda la historia tiene que caber en un vector de tamaño fijo. La [atención](../06-atencion/README.md) nació para quitar ese cuello de botella.

**Con muchos datos, menos estructura puede ganar.** Los transformers de visión no llevan la convolución incorporada y, entrenados con cientos de millones de imágenes, la igualan o la superan.

## Ejercicios

1. Cambia el máximo global de la CNN por la media de cada mapa. ¿Sigue acertando igual?

   <details><summary>Pista</summary>

   La figura ocupa una sola ventana entre 144. Piensa cuánto pesa en una media y cuánto en un máximo.

   </details>

2. Alarga el ruido de la tarea de memoria de 40 a 150 pasos. ¿Hasta dónde aguanta la red con puerta?

   <details><summary>Pista</summary>

   Mira la línea `self.g.b.datos -= 2.0`. Con un valor más negativo la memoria se conserva más por defecto.

   </details>

3. Entrena el autoencoder con un cuello de 1 y de 8 números. ¿Mejora de 2 a 8?

   <details><summary>Pista</summary>

   Los datos solo tienen dos grados de libertad. Con uno falta sitio; con ocho sobra, y la mejora que veas vendrá de que es más fácil de entrenar.

   </details>

## Para saber más

- [Gradient-Based Learning Applied to Document Recognition](https://gwern.net/doc/ai/nn/cnn/1998-lecun.pdf) (LeCun y otros, 1998). La red convolucional que leía cheques.
- [Long Short-Term Memory](https://www.bioinf.jku.at/publications/older/3504.pdf) (Hochreiter y Schmidhuber, 1997). La primera memoria con puertas.
- [Deep Residual Learning for Image Recognition](https://arxiv.org/abs/1512.03385) (He y otros, 2015). La suma residual que permitió pasar de 20 capas a más de 100.
