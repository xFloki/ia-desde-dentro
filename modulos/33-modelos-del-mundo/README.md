# 33 · Modelos del mundo

¿Se puede aprender a hacer algo casi sin practicarlo? Sí, si antes aprendes cómo responde el mundo y ensayas en la cabeza.

Conviene haber leído antes [Aprendizaje por refuerzo](../19-refuerzo/README.md).

## La idea

Antes de adelantar a un camión no pruebas a ver qué pasa. Imaginas dónde estará cada coche dentro de cinco segundos y, si no te gusta el final, no sales. Llevas dentro un modelo de cómo se mueven las cosas.

El agente del [módulo 19](../19-refuerzo/README.md) no tenía nada de eso: probaba miles de veces y se quedaba con lo que daba premio. En un juego da igual. Con un robot que se rompe, o con pacientes, no.

Un **modelo del mundo** contesta a una sola pregunta: si estoy así y hago esto, ¿cómo estaré después? Con esa pieza se puede practicar sin moverse.

<!-- pregunta: apuesta -->
**Hay que levantar un péndulo con un motor demasiado flojo para subirlo de un tirón: hay que balancearlo. ¿Cuánta experiencia real necesita un agente que aprende un modelo y planea con él?**

- **A.** Unas cinco partidas de seis segundos
- **B.** Unas doscientas partidas
- **C.** Varios miles, como el laberinto del módulo 19

<details><summary>Respuesta</summary>

**A.** Cinco partidas: medio minuto de experiencia. Lo que gasta es cálculo, porque antes de cada movimiento imagina 300 futuros.

</details>
<!-- /pregunta -->

## Cómo funciona

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/33-modelo-del-mundo-oscuro.svg">
  <img alt="La observación entra en un modelo que predice el estado siguiente. Con él se imaginan tres planes de tres acciones, con resultados 3, 8 y 5. Se elige el plan 2, se ejecuta solo su primera acción en el mundo real y lo que pasa de verdad vuelve como observación y como dato para mejorar el modelo." src="../../docs/diagramas/33-modelo-del-mundo-claro.svg" width="640">
</picture>

**Aprender el modelo.** Una red recibe el estado y la acción, y predice el cambio:

$$\hat{s}_{t+1} = s_t + f(s_t, a_t)$$

Se entrena como cualquier otra: hay una respuesta correcta, que es lo que pasó. No hace falta premio. Por eso cada segundo de experiencia enseña algo, también los malos.

**Planear.** Se inventan cien planes de veinte acciones al azar y se viven por dentro con el modelo. Se cogen los diez que acaban mejor, se inventan otros cien parecidos a ellos, y otra vez. Se llama método de la entropía cruzada.

**Dar un paso y volver a pensar.** Del plan ganador se hace solo la primera acción. Se mira qué ha pasado de verdad y se planea desde cero. Así un error, del modelo o del plan, no arrastra a los siguientes. Se llama **control predictivo**.

<!-- animacion: imaginar -->
<img alt="Un agente aprende a predecir qué pasa tras cada acción, imagina varios planes sin moverse, elige el mejor, da un solo paso y vuelve a imaginar. Al alargar lo imaginado, el error se acumula." src="../../docs/animaciones/gif/imaginar.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/33-modelos-del-mundo.html#animacion)
<!-- /animacion -->

<!-- laboratorio: pendulo -->
**Laboratorio.** [Mira cómo imagina el péndulo y cambia cuánto sabe](https://xfloki.github.io/ia-desde-dentro/modulos/33-modelos-del-mundo.html#laboratorio)
<!-- /laboratorio -->

### En grande

Un péndulo son tres números. Con una cámara, cada observación son millones, y predecir cada píxel es carísimo y casi todo inútil: da igual cómo se mueva cada hoja del árbol. Hay varias salidas, y a todas se les llama «modelo del mundo», aunque hacen cosas distintas. Las dos primeras nacieron para decidir, la tercera para entender (aunque ya se usa también para planear) y la cuarta para generar:

- **Imaginar en resumen.** Se comprime la imagen a un vector y se predice el siguiente vector. **Dreamer** aprende así, y practica dentro de lo que imagina.
- **Predecir solo lo que sirve para decidir.** **MuZero**, heredero de AlphaZero, no reconstruye el tablero: predice jugadas, premios y quién gana. Es el [cuatro en raya](../../proyectos/cuatro-en-raya/README.md) sin darle las reglas.
- **Predecir el significado, no los píxeles.** Es la propuesta de **JEPA**: rellenar lo que falta de un vídeo en el espacio de los [embeddings](../05-embeddings/README.md).
- **Generar el vídeo entero.** Modelos como [**Genie**](https://arxiv.org/abs/2402.15391) inventan escenarios en los que te puedes mover. Impresionan, y su problema es el de este módulo: cuanto más lejos imaginan, más se desvían.

Los robots actuales suelen ir por otro lado: modelos de **visión, lenguaje y acción**, como [RT-2](https://arxiv.org/abs/2307.15818), que miran, leen la orden y dan el movimiento, sin imaginar nada a propósito. Los dos caminos se están mezclando.

## En el código

```bash
python modulos/33-modelos-del-mundo/mundo.py
```

[`mundo.py`](mundo.py) tarda unos 25 segundos. El premio va de 0 (colgando) a 1 (arriba y quieto):

| Qué sabe del mundo | Premio |
|---|---|
| Nada: actúa al azar | 0,05 |
| Lo aprendido en 1 partida | 0,54 |
| En 3 partidas | 0,73 |
| En 5 partidas | 0,99 |
| Las leyes de la física exactas | 0,97 |

Lo aprendido iguala a la física exacta (las dos centésimas son azar del planificador). Y es una red de 4.700 números que nunca ha oído hablar de la gravedad.

La primera partida es al azar y casi no sale de abajo. En las siguientes ya intenta subir, y al fallar visita sitios nuevos, que son justo los que le faltaban. **Sus errores le traen los datos que necesita.** Con cinco partidas jugadas al azar, el premio se queda alrededor de 0,5.

## Dónde falla

**Imaginar se desvía.** Cada predicción parte de la anterior, con su error dentro:

| Pasos imaginados | 1 | 5 | 10 | 20 | 40 |
|---|---|---|---|---|---|
| Diferencia con la realidad | 1° | 3° | 6° | 8° | 23° |

**Imaginar poco tampoco vale.** Para subir, primero hay que alejarse hacia el otro lado, y eso solo compensa si ves el final:

| Imagina | Vuelve a pensar | Premio |
|---|---|---|
| 3 pasos | siempre | 0,01 |
| 10 pasos | siempre | 0,12 |
| 20 pasos | siempre | 0,99 |
| 20 pasos | cada 5 | 0,99 |
| 20 pasos | cada 20 | 0,47 |

La última fila es la más útil: con el mismo modelo, fiarse del plan entero reduce el premio a la mitad. Y no es culpa del modelo: con las leyes exactas pasa lo mismo, 0,51. El plan es aproximado, y arriba cualquier descuido se paga si no vuelves a mirar.

**El planificador busca los agujeros del modelo.** Si en un rincón donde nunca ha estado el modelo cree, por error, que hay premio, irá allí. Es [optimizar la medida en vez del objetivo](../19-refuerzo/README.md), pero dentro de la propia cabeza. Se combate entrenando varios modelos y desconfiando de donde no se ponen de acuerdo.

**Un mundo que se ve bien no es un mundo que se entiende.** Un generador de vídeo puede dibujar un vaso que cae perfecto y olvidar que existe cuando sale de plano. En un [experimento con bolas simuladas](https://arxiv.org/abs/2411.02385), los generadores acertaban en casos parecidos a los vistos y fallaban fuera de ellos: copiaban el ejemplo más cercano. Que parezca real no demuestra que haya aprendido las leyes.

**Un robot con un 95 % tampoco entiende la tarea.** Al [cambiar los objetos, las posiciones o la orden](https://arxiv.org/abs/2510.03827), modelos que pasaban del 90 % en el examen bajan hasta el 0 %.

## Ejercicios

1. Cambia el péndulo a mitad de partida: que el motor empuje al revés. ¿Cuántas partidas tarda en adaptarse?

   <details><summary>Pista</summary>

   Cambia el 3 de `mover` por -3. El modelo viejo ya no acierta nada, y si entrenas con todo lo que recuerda tampoco mejora en varias partidas: los recuerdos viejos ahora mienten. Prueba a entrenar solo con los últimos: en unas cuatro partidas vuelve a ir bien.

   </details>

2. Entrena tres modelos con semillas distintas y resta al premio imaginado su desacuerdo. ¿Mejora la segunda partida?

   <details><summary>Pista</summary>

   Imagina el mismo plan con los tres y mide la desviación del ángulo en cada paso.

   </details>

3. Pon ruido en lo que ve el agente. ¿Qué ayuda más, imaginar más planes o repensar más a menudo?

   <details><summary>Pista</summary>

   Suma ruido a `s` solo al llamar a `planear`, no en `mover`. El mundo sigue igual; lo que falla son sus ojos.

   </details>

## Para saber más

- [World Models](https://arxiv.org/abs/1803.10122) (Ha y Schmidhuber, 2018). Un agente que practica dentro de su propio sueño, con demostración interactiva.
- [Deep Reinforcement Learning in a Handful of Trials](https://arxiv.org/abs/1805.12114) (Chua y otros, 2018). La receta de este módulo, con varios modelos a la vez.
- [Mastering Atari, Go, Chess and Shogi by Planning with a Learned Model](https://arxiv.org/abs/1911.08265) (Schrittwieser y otros, 2019). MuZero.
- [Mastering Diverse Domains through World Models](https://arxiv.org/abs/2301.04104) (Hafner y otros, 2023). DreamerV3, con los mismos ajustes en más de 150 tareas.
- [V-JEPA 2](https://arxiv.org/abs/2506.09985) (Assran y otros, 2025). Predecir vídeo en el espacio de los significados, y planear con un robot.
