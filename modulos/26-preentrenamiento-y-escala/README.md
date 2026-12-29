# 26 · Preentrenamiento y escala

¿De dónde sale un modelo grande? De limpiar una cantidad enorme de texto, repartir bien un presupuesto y poner a trabajar juntas miles de máquinas.

Conviene haber leído antes [Transformer](../07-transformer/README.md).

## La idea

El GPT de este curso aprendió con un libro, en un cuarto de hora y en un procesador corriente. Un modelo grande hace lo mismo con billones de palabras y miles de GPU durante semanas. El código que aprende es casi igual. Lo que cambia es que una decisión equivocada cuesta millones y no se puede repetir.

De ahí la obsesión de este campo: **predecir** en pequeño lo que pasará en grande. Y resulta que se puede, porque el error baja con el tamaño siguiendo curvas muy regulares.

<!-- pregunta: apuesta -->
**Tienes un presupuesto fijo de cómputo. ¿En qué lo gastas?**

- **A.** En el modelo más grande que quepa
- **B.** En el máximo de datos, con un modelo pequeño
- **C.** En hacer crecer los dos a la vez

<details><summary>Respuesta</summary>

**C.** Un modelo enorme con pocos datos sale peor que uno mediano bien alimentado. En el experimento de abajo, gastar todo en tamaño deja un error de dos a cuatro veces mayor que el del mejor reparto.

</details>
<!-- /pregunta -->

## Cómo funciona

### Los datos primero

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/26-preparar-los-datos-oscuro.svg">
  <img alt="Las páginas web pasan por extracción de texto, filtros de calidad e idioma, eliminación de duplicados y tokenización antes de llegar al preentrenamiento." src="../../docs/diagramas/26-preparar-los-datos-claro.svg" width="640">
</picture>

La web está llena de menús, publicidad y copias. Antes de entrenar se filtra lo que no parece texto de verdad, se separan los idiomas y se quitan los **duplicados**. Esto último importa más de lo que parece: lo repetido se memoriza, desperdicia cómputo y contamina los exámenes.

Comparar cada documento con todos los demás es imposible. **MinHash** resume cada uno en unos cientos de números, elegidos para que la fracción que coincide estime el parecido. Después solo se comparan los que ya comparten algún grupo.

### Repartir el cómputo

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/26-repartir-el-computo-oscuro.svg">
  <img alt="Curva esquemática del error según el tamaño del modelo con un presupuesto de cómputo fijo. Con pocos parámetros el modelo se queda corto; con demasiados, no hay cómputo para suficientes datos. El mínimo está entre los dos extremos." src="../../docs/diagramas/26-repartir-el-computo-claro.svg" width="640">
</picture>

<!-- animacion: escala -->
<img alt="Una barra de longitud fija se reparte entre parámetros y datos. La curva de error es alta en los dos extremos y tiene el mínimo en medio. Con más presupuesto, el mínimo baja y se desplaza hacia modelos mayores." src="../../docs/animaciones/gif/escala.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/26-preentrenamiento-y-escala.html#animacion)
<!-- /animacion -->

Las **leyes de escala** dicen que la pérdida baja como una potencia del cómputo $C$:

$$L(C) \approx L_\infty + a\,C^{-b}$$

Aquí $L_\infty$ es lo que no se puede bajar, porque el propio lenguaje es en parte impredecible, y $a$ y $b$ se ajustan con modelos pequeños. El trabajo conocido como *Chinchilla* concluyó en 2022 que modelo y datos deben crecer a la par, con unos 20 tokens por parámetro. Hoy muchos modelos se entrenan con bastantes más, porque uno pequeño y muy entrenado sale más barato de **usar**.

### Repartir el trabajo

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/26-paralelismo-oscuro.svg">
  <img alt="Paralelismo de datos: cada GPU tiene el modelo entero y ve datos distintos. De tubería: cada GPU tiene unas capas y pasa el resultado a la siguiente. De tensores: cada capa se parte entre las GPU." src="../../docs/diagramas/26-paralelismo-claro.svg" width="640">
</picture>

Ningún modelo grande cabe en una GPU, y entrenarlo en una llevaría décadas o siglos. Se combinan tres repartos: por datos, por capas y por trozos de cada capa. Buena parte de la ingeniería consiste en que las máquinas no pasen el tiempo esperándose.

## En el código

```bash
python modulos/26-preentrenamiento-y-escala/escala.py
python modulos/26-preentrenamiento-y-escala/limpiar_datos.py
```

[`limpiar_datos.py`](limpiar_datos.py) esconde 40 copias retocadas y algo de basura entre 300 párrafos del Quijote. Hay 57.630 parejas posibles. Compara 40 y encuentra las 40. La firma de cada documento es una línea:

```python
return ((self.a * x + self.b) % PRIMO).min(1)
```

[`escala.py`](escala.py) reparte un presupuesto entre número de parámetros y número de datos en un problema sencillo:

| Presupuesto | Mejor número de parámetros | Datos | Error | Error gastándolo todo en tamaño |
|---|---|---|---|---|
| 10.000 | 31 | 322 | 0,36 | 0,96 |
| 30.000 | 46 | 652 | 0,27 | 0,72 |
| 100.000 | 133 | 751 | 0,20 | 0,70 |
| 300.000 | 148 | 2.027 | 0,14 | 0,58 |

El tamaño ideal crece más o menos con la raíz del presupuesto: parámetros y datos, a la par.

También se ha entrenado el GPT del Quijote en cinco tamaños, 1.500 pasos cada uno ([`entrenar_escala.py`](entrenar_escala.py), unos siete minutos):

| Parámetros | Pérdida en prueba |
|---|---|
| 6.576 | 2,01 |
| 19.296 | 1,80 |
| 31.648 | 1,75 |
| 112.448 | 1,60 |
| 353.184 | 1,57 |

Fíjate en el último salto. Con el triple de parámetros casi no mejora. Lo más probable es que le falten pasos: el modelo ha crecido y el entrenamiento no. Son cinco puntos muy pequeños, así que ilustran la idea y no demuestran nada.

Y unas cuentas gruesas con la regla de los 20 tokens, suponiendo 1.000 GPU a buen rendimiento:

| Modelo | Tokens de texto | Tiempo |
|---|---|---|
| 1.000 millones de parámetros | 20.000 millones | unos minutos |
| 8.000 millones | 160.000 millones | unas 5 horas |
| 70.000 millones | 1,4 billones | unos 17 días |

En la práctica se tarda más, por los fallos, las esperas y porque se entrena con muchos más tokens.

<!-- laboratorio: escala -->
**Laboratorio.** [Entrena un modelo grande con tu presupuesto](https://xfloki.github.io/ia-desde-dentro/modulos/26-preentrenamiento-y-escala.html#laboratorio)
<!-- /laboratorio -->

El laboratorio usa las constantes de Besiroglu y otros. El precio y el consumo son suposiciones redondas: 2,50 € por GPU y hora, y 1.000 vatios por GPU contando el resto de la máquina.

## Dónde falla

**Las curvas no predicen habilidades.** Sabes cuánto bajará la pérdida, no si aprenderá a sumar o a programar.

**Extrapolar es apostar.** Una recta ajustada con cinco puntos pequeños puede torcerse al multiplicar por mil. Mira la tabla de arriba.

**Los datos se acaban, y son de alguien.** El texto bueno es limitado, y entrenar con obras protegidas está en los tribunales de medio mundo. El texto generado por otros modelos ayuda si se filtra bien y empobrece si se usa a ciegas.

**La energía.** Entrenar consume mucho, y usar el modelo durante años puede consumir más. Los datos están en la guía de [impacto y regulación](../../guias/impacto-y-regulacion.md).

## Ejercicios

1. En `escala.py`, haz que el coste crezca con el cuadrado de los parámetros: `d = int(30 * presupuesto / n**2)`. ¿Hacia dónde se mueve el reparto ideal?

   <details><summary>Pista</summary>

   Los modelos grandes se quedan con muchos menos datos, así que el óptimo se desplaza hacia modelos más pequeños con más datos por parámetro. Salta los tamaños en los que `d` sea menor que `n`.

   </details>

2. Baja el número de bandas de MinHash de 32 a 8. ¿Cuántos duplicados se escapan?

   <details><summary>Pista</summary>

   Con pocas bandas, cada una es más larga y es más difícil que coincida entera. Mira qué parecido mínimo hace falta para ser candidato.

   </details>

3. Entrena el modelo de 353.184 parámetros durante 4.500 pasos. ¿Vuelve a la curva?

   <details><summary>Pista</summary>

   Tarda unos diez minutos. Compáralo con el 1,40 del modelo de la web, que tuvo 5.000 pasos y más contexto.

   </details>

## Para saber más

- [Scaling Laws for Neural Language Models](https://arxiv.org/abs/2001.08361) (Kaplan y otros, 2020). Las primeras curvas.
- [Training Compute-Optimal Large Language Models](https://arxiv.org/abs/2203.15556) (Hoffmann y otros, 2022). Chinchilla.
- [Chinchilla Scaling: A Replication Attempt](https://arxiv.org/abs/2404.10102) (Besiroglu y otros, 2024). Rehace las cuentas del anterior y corrige sus constantes. La animación usa estas.
- [The FineWeb Datasets](https://arxiv.org/abs/2406.17557) (Penedo y otros, 2024). Cómo se limpia la web, con cada decisión medida.
- [Deduplicating Training Data Makes Language Models Better](https://arxiv.org/abs/2107.06499) (Lee y otros, 2021). Por qué importan las copias.
