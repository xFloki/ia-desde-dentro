# 30 · Series temporales

¿Cuánto pan hay que hornear el sábado que viene? Predecir el futuro a partir del pasado parece el problema más natural del aprendizaje automático, y es donde más fácil resulta engañarse.

Conviene haber leído antes [Aprender de datos](../01-aprender-de-datos/README.md) y [Evaluación](../20-evaluacion/README.md).

## La idea

Una panadería apunta lo que vende cada día. Hay un dibujo que se repite: el sábado se vende más que el martes. Hay otro más lento, porque en verano sube, y una tendencia de fondo. Y encima, ruido.

La forma más simple de predecir el sábado que viene es mirar el sábado pasado. No aprende nada y no cuesta nada. Todo lo demás tiene que ganarle a eso.

<!-- pregunta: apuesta -->
**Probamos tres modelos en diez panaderías. ¿Cuál predice mejor las dos semanas siguientes?**

- **A.** Una red neuronal que mira los últimos 28 días
- **B.** Una regresión lineal sobre esos mismos 28 días
- **C.** Un suavizado exponencial, un método de 1960 que cabe en cinco líneas

<details><summary>Respuesta</summary>

**C.** El suavizado comete un 13 % menos de error que repetir la semana pasada; la regresión, un 6 % menos, y la red, un 3 % menos. Con una serie de tres años hay solo unos mil datos, y muy parecidos entre sí. Un método que ya sabe que existen las semanas parte con ventaja, y más aquí, porque los datos se inventaron con esa misma forma.

</details>
<!-- /pregunta -->

## Cómo funciona

### El rival mínimo

Un error de 12 panes no dice nada por sí solo. Se compara con el del **pronóstico ingenuo**, el de repetir la última semana:

$$\text{error relativo} = \frac{\text{error del modelo}}{\text{error de repetir la semana pasada}}$$

Por debajo de 1, el modelo aporta algo. Por encima, sobra. En los artículos verás el **MASE**, que es la misma idea con el error ingenuo medido en el pasado.

### Suavizar

El suavizado exponencial lleva dos cuentas: el nivel de ventas y cuánto pesa cada día de la semana. Cada dato nuevo las corrige un poco:

$$\text{nivel} \leftarrow \text{nivel} + \alpha\left(\frac{y}{\text{peso del día}} - \text{nivel}\right)$$

$\alpha$ decide cuánta memoria hay. Cerca de 1 persigue cada susto. Cerca de 0 tarda en enterarse de que algo ha cambiado.

<!-- laboratorio: series -->
**Laboratorio.** [Predice la semana que viene y provoca un cambio](https://xfloki.github.io/ia-desde-dentro/modulos/30-series-temporales.html#laboratorio)
<!-- /laboratorio -->

### Examinar sin mirar el futuro

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/30-validacion-temporal-oscuro.svg">
  <img alt="Doce meses en tres cortes. En cada corte la ventana de entrenamiento crece: cinco, siete y nueve meses. Le sigue un mes de hueco y dos de prueba. Debajo, tachado, un reparto al azar que mezcla meses de prueba entre los de entrenamiento." src="../../docs/diagramas/30-validacion-temporal-claro.svg" width="640">
</picture>

En los demás módulos los datos se barajan antes de separar el examen. Aquí eso es hacer trampa: si el martes está en el examen y el lunes y el miércoles en el entrenamiento, la respuesta ya se ha visto. Se entrena con todo lo anterior a una fecha, se examina con lo que viene después, se mueve la fecha y se repite.

<!-- animacion: prueba-temporal -->
<img alt="Una serie en el tiempo. La ventana de entrenamiento avanza, se predice el tramo siguiente, se mide el error y se vuelve a avanzar. Barajar los días deja que el modelo vea el futuro." src="../../docs/animaciones/gif/prueba-temporal.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/30-series-temporales.html#animacion)
<!-- /animacion -->

### Decir cuánto te puedes equivocar

Quien hornea no necesita solo un número, sino saber si puede ser el doble. La forma más sencilla de dar una banda es mirar cuánto falló el modelo antes, y ensancharla lo justo para haber acertado el 80 % de las veces. Se llama **predicción conforme** y sirve para cualquier modelo, siempre que el futuro se parezca al pasado con el que se midió.

## En el código

```bash
python modulos/30-series-temporales/series.py
```

Todo está en [`series.py`](series.py). Diez panaderías inventadas, tres años y doce exámenes en cada una:

| Modelo | Error relativo |
|---|---|
| Lo mismo que ayer | 2,26 |
| Lo mismo que la semana pasada | 1,00 |
| Media de las últimas cuatro semanas | 0,98 |
| Red neuronal sobre 28 días | 0,97 |
| Regresión lineal sobre 28 días | 0,94 |
| **Suavizado exponencial** | **0,87** |

Probemos otro más, que predice cada día con la media de los cuatro días conocidos más cercanos, corregida por el día de la semana. Examinado de dos maneras, parece dos modelos distintos:

| Reparto | Error relativo |
|---|---|
| Barajando los días | 0,64 |
| Por fechas | 0,86 |

La primera cifra lo haría el mejor de todos, con mucha diferencia. Es la que verías en tu ordenador. Al barajar, casi siempre conoce el día de antes y el de después, así que no predice: rellena huecos. En la panadería el día de después no existe, y se queda empatado con el suavizado.

Las bandas se comprueban igual que todo lo demás. Con el suavizado bastó un ±10,3 % de la venta media para prometer un 80 %, y acertó el 77 % de los días. Se queda corta por poco: el futuro no era exactamente como el pasado con el que se calculó.

## Dónde falla

**Nadie ve venir lo que no ha pasado nunca.** Abren otra panadería enfrente y las ventas caen un 35 %:

| Error al predecir | El mismo día | Una semana después | Cuatro semanas después |
|---|---|---|---|
| Repetir la semana pasada | 58 % | **10 %** | 10 % |
| Suavizado exponencial | **57 %** | 19 % | **6 %** |
| Regresión lineal | 59 % | 31 % | 7 % |

Al principio fallan todos. Después gana el más olvidadizo, y el que mira más días atrás tarda más en enterarse. Si tu mundo cambia a menudo, vigila el error cada día ([módulo 20](../20-evaluacion/README.md)).

**Menos error no siempre es más útil.** Un modelo puede acertar de media y pedir 12,7 barras, o dar cantidades por tienda que no suman el total. En un [estudio de diciembre de 2026](https://arxiv.org/abs/2612.07139), los modelos fundacionales tenían la mitad de error que repetir la temporada y, aun así, daban un resultado utilizable en el 15 a 21 % de los casos, frente al 21 % de repetirla. Redondear y cuadrar los totales al final lo dobló.

**El error en porcentaje se rompe con los ceros.** Si un producto no se vende todos los días, dividir entre las ventas del día da infinito. Usa el error relativo.

### ¿Y los modelos gigantes?

Existen modelos fundacionales de series, entrenados con millones de ellas, que predicen la tuya sin volver a entrenar: Chronos, TimesFM, TiRex. De media ganan a repetir la temporada. Contra un método clásico bueno, depende: en unas [ventas semanales de comercio](https://arxiv.org/abs/2612.08361), los mejores de los dos tipos quedaron empatados. Lo que cambia es la comodidad, porque con miles de series no hay que ajustar cada una.

Aquí no se prueba ninguno: hay que descargarlos, y ocupan de unas decenas a cientos de megas. Los números son de esos estudios, no nuestros.

## Ejercicios

1. Cambia `a` y `c` en `suavizado` y dibuja el error relativo de cada valor. ¿El mejor es el mismo cuando hay un cambio brusco?

   <details><summary>Pista</summary>

   Con el mundo tranquilo compensa tener memoria larga. Prueba 0,05 y 0,5 en la tabla del cambio.

   </details>

2. Haz la media del suavizado y de la regresión lineal. ¿Le gana a los dos?

   <details><summary>Pista</summary>

   Mezclar ayuda cuando los modelos se equivocan de forma distinta y aciertan parecido. Aquí sale 0,89: mejora a la regresión, pero no al suavizado.

   </details>

3. Dale a la regresión un dato que sí se conoce de antemano: qué día de la semana es cada uno de los que predice.

   <details><summary>Pista</summary>

   Siete columnas con ceros y un uno. El error baja a 0,86 y alcanza al suavizado. El calendario, los festivos y las ofertas son el futuro que sí se sabe.

   </details>

## Para saber más

- [Forecasting: Principles and Practice](https://otexts.com/fpp3/) (Hyndman y Athanasopoulos, 3.ª edición). Libro abierto, y el mejor sitio para empezar.
- [Are Transformers Effective for Time Series Forecasting?](https://arxiv.org/abs/2205.13504) (Zeng y otros, 2022). Una capa lineal gana a los transformers de su época.
- [A Time Series is Worth 64 Words](https://arxiv.org/abs/2211.14730) (Nie y otros, 2022). Trocear la serie en parches, como una imagen.
- [Chronos-2](https://arxiv.org/abs/2510.15821) (Ansari y otros, 2025). Un modelo que predice series que no ha visto.
- [It's TIME](https://arxiv.org/abs/2602.12147) (Qiao y otros, 2026). Un examen con datos nuevos, para que nadie se lo sepa de memoria.
