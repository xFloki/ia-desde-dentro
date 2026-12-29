# 17 · Difusión y modelos generativos

¿Cómo sale una imagen del ruido? Enseñando a una red a limpiar un poquito, y dejándola limpiar muchas veces seguidas.

Conviene haber leído antes [Redes neuronales](../02-redes-neuronales/README.md).

## La idea

Coge una foto y añádele un poco de ruido. Se sigue viendo. Añade más, y más, hasta que solo quede nieve de televisor. Estropear es fácil y no hay que aprender nada.

Lo contrario parece imposible, pero dar **un solo** paso atrás no lo es: con la foto apenas sucia, una red puede adivinar qué ruido sobra. Si aprende a hacerlo para cualquier nivel de suciedad, puedes darle nieve pura, pedirle que limpie un poco, y otro poco, y otro. Al final aparece una imagen que nunca existió.

<!-- pregunta: apuesta -->
**¿Qué predice la red en cada paso?**

- **A.** La imagen final
- **B.** El ruido que hay que quitar
- **C.** Si la imagen es real o falsa

<details><summary>Respuesta</summary>

**B.** En la versión clásica predice el ruido añadido. Decidir si algo es real o falso es lo que hace una GAN, la técnica que dominaba antes.

</details>
<!-- /pregunta -->

## Cómo funciona

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/17-difusion-oscuro.svg">
  <img alt="Cuatro paneles de puntos: una espiral nítida que se va cubriendo de ruido hasta ser una nube sin forma. Hacia la derecha se añade ruido; hacia la izquierda el modelo lo quita paso a paso para crear datos nuevos." src="../../docs/diagramas/17-difusion-claro.svg" width="640">
</picture>

**Ensuciar** se hace de golpe para cualquier paso $t$:

$$x_t = \sqrt{\bar\alpha_t}\;x_0 + \sqrt{1-\bar\alpha_t}\;\varepsilon$$

Aquí $x_0$ es el dato limpio, $\varepsilon$ ruido al azar y $\bar\alpha_t$ dice cuánta señal queda: casi 1 al principio, casi 0 al final.

**Entrenar** es pedir a la red que adivine ese ruido. La pérdida que se usa en la práctica es esta:

$$L = \lVert \varepsilon - \text{red}(x_t, t) \rVert^2$$

**Generar** es empezar en ruido puro y repetir: predecir el ruido, quitar una parte y reponer un poco de azar. Sin ese azar, cada paso iría hacia la media de lo que podría ser y todo acabaría encogido en el centro.

<!-- animacion: difusion -->
<img alt="Una nube de puntos con forma se deshace en ruido. Después, puntos nuevos que parten del ruido se ordenan poco a poco hasta recuperar la forma." src="../../docs/animaciones/gif/difusion.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/17-difusion.html#animacion)
<!-- /animacion -->

<!-- laboratorio: difusion -->
**Laboratorio.** [Saca formas del ruido](https://xfloki.github.io/ia-desde-dentro/modulos/17-difusion.html#laboratorio)
<!-- /laboratorio -->

### Flow matching: el camino recto

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/17-flow-matching-oscuro.svg">
  <img alt="A la izquierda, puntos de ruido; a la derecha, puntos de datos en un círculo. Cada pareja se une con una recta y el modelo aprende la velocidad en cada punto del camino. Para generar se sigue esa velocidad en unos pocos pasos." src="../../docs/diagramas/17-flow-matching-claro.svg" width="640">
</picture>

Muchos modelos recientes usan una versión más directa. Se une cada punto de ruido con un dato mediante una recta, y la red aprende la **velocidad** en cada punto del camino:

$$x_t = (1-t)\,\varepsilon + t\,x_0 \qquad \text{objetivo} = x_0 - \varepsilon$$

Generar es dejarse llevar por la corriente. Como los caminos son bastante rectos, suelen hacer falta menos pasos. No son rectas perfectas: donde se cruzan muchas parejas, la red aprende la velocidad media y el camino se curva.

### Guiar con un texto

Para pedir «un gato», la red recibe también la descripción. A veces, al entrenar, se le oculta. Así aprende las dos cosas, con y sin condición, y al generar se exagera la diferencia:

$$v = v_{\text{libre}} + g\,(v_{\text{con texto}} - v_{\text{libre}})$$

El número $g$ es la **guía**. Es el ajuste que en muchos generadores se llama *CFG*.

### Antes, y alrededor

Dos familias anteriores siguen vivas. Un **VAE** comprime la imagen en un código del que se puede sortear. Hoy muchos generadores de imágenes trabajan dentro de un código así, que es mucho más pequeño que los píxeles: se llama difusión latente.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/17-vae-oscuro.svg">
  <img alt="La imagen pasa por el codificador, que da una media y una desviación. Se sortea un código z con ruido, y el decodificador reconstruye. La pérdida suma el error de reconstrucción y la divergencia KL." src="../../docs/diagramas/17-vae-claro.svg" width="640">
</picture>

Una **GAN** enfrenta a un falsificador y a un detective. Es rapidísima al generar, y difícil de entrenar.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/17-gan-oscuro.svg">
  <img alt="El generador convierte ruido en muestras falsas. El discriminador recibe muestras reales y falsas y decide cuál es cuál. Su señal corrige a los dos: al discriminador para acertar y al generador para engañarlo." src="../../docs/diagramas/17-gan-claro.svg" width="640">
</picture>

## En el código

```bash
python modulos/17-difusion/difusion.py
python modulos/17-difusion/flujo.py
```

En vez de imágenes se generan puntos en el plano con forma de dos medias lunas. Las cuentas son las mismas y se ve todo. El entrenamiento de [`difusion.py`](difusion.py) es una línea:

```python
perdida = ((red(con_tiempo(ensuciar(x0, t, ruido), t)) - ruido) ** 2).mean()
```

La calidad se mide con la distancia de cada punto generado al dato real más próximo. Cuanto menor, mejor, aunque no lo dice todo: un modelo que repitiera siempre el mismo punto real sacaría un cero.

| Puntos | Distancia |
|---|---|
| Ruido inicial | 0,355 |
| Generados con 50 pasos de difusión | 0,054 |
| Otros datos reales (lo mejor posible) | 0,014 |

[`flujo.py`](flujo.py) mide cuántos pasos hacen falta con flow matching:

| Pasos | 1 | 2 | 4 | 16 | 64 |
|---|---|---|---|---|---|
| Distancia | 0,367 | 0,152 | 0,078 | 0,048 | 0,046 |

A partir de 16 casi no se gana nada. Y esto hace la guía cuando se pide «el lado derecho»:

| Guía | Cumple lo pedido | Variedad |
|---|---|---|
| 0 | 45 % | 0,86 |
| 1 | 99 % | 0,58 |
| 3 | 100 % | 0,38 |

Más obediencia, menos variedad. Por eso con la guía muy alta las imágenes salen todas parecidas.

Para imágenes de verdad, la biblioteca habitual es `diffusers`, de Hugging Face, con una GPU.

## Dónde falla

**Es lenta.** Cada paso es una pasada entera por la red. Se acelera con caminos más rectos y con destilación, que enseña a un modelo a dar en un paso lo que otro daba en veinte.

**Cuenta mal y escribe mal.** Aprende qué aspecto tienen las cosas, no reglas. Los modelos actuales han mejorado mucho en manos y letras, pero el motivo de fondo sigue ahí.

**Reproduce lo que vio.** Si pides «una persona al mando de una empresa», saldrá lo que abundaba en sus datos. Y puede devolver [casi copias](https://arxiv.org/abs/2301.13188) de imágenes repetidas en el entrenamiento, con lo que eso supone para los derechos de autor.

**Medir la calidad es difícil.** En dos dimensiones basta una distancia. Con imágenes, las métricas automáticas no siempre coinciden con lo que ve la gente.

## Ejercicios

1. En `generar` de `difusion.py`, no repongas el ruido (`if t > 0`). ¿Qué les pasa a las muestras?

   <details><summary>Pista</summary>

   Los puntos se encogen hacia el centro y acaban en una mancha entre las dos lunas: la distancia sube de unos 0,05 a unos 0,3 (cambia un poco de una máquina a otra). Cada paso va hacia la media de lo que podría ser, y sin ruido nada los devuelve a un sitio concreto.

   </details>

2. Cambia las lunas por otra forma, por ejemplo un anillo o tu inicial.

   <details><summary>Pista</summary>

   Solo hay que sustituir la función `lunas` por otra que devuelva puntos centrados y de tamaño parecido a 1.

   </details>

3. Prueba guías de 5 y de 10 en `flujo.py`. ¿Siguen cayendo los puntos sobre la forma?

   <details><summary>Pista</summary>

   Sí, y hasta más cerca: la distancia baja de 0,039 a 0,012. Pero mira la variedad, que cae de 0,58 a 0,27. Los puntos se amontonan en lo más típico. Con imágenes pasa igual: con mucha guía salen fieles a la petición y muy parecidas entre sí.

   </details>

## Para saber más

- [Denoising Diffusion Probabilistic Models](https://arxiv.org/abs/2006.11239) (Ho y otros, 2020). La versión de `difusion.py`.
- [Flow Matching for Generative Modeling](https://arxiv.org/abs/2210.02747) (Lipman y otros, 2022). La de `flujo.py`.
- [Classifier-Free Diffusion Guidance](https://arxiv.org/abs/2207.12598) (Ho y Salimans, 2022). La guía.
- [Generative Adversarial Networks](https://arxiv.org/abs/1406.2661) (Goodfellow y otros, 2014) y [Auto-Encoding Variational Bayes](https://arxiv.org/abs/1312.6114) (Kingma y Welling, 2013). Las dos familias anteriores.
