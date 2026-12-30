# 01 · Aprender de datos

¿Qué significa que una máquina aprenda? Que ajusta unos números hasta que sus predicciones fallan poco, incluso con datos que no ha visto.

¿Es lo primero que lees sobre IA? Pasa antes por [Empieza aquí](../../guias/empieza-aqui.md), sin fórmulas ni código.

## La idea

Quieres estimar el precio de un piso a partir de sus metros. Podrías escribir la regla a mano: «40.000 € fijos más 3.000 € por metro». O puedes enseñarle 80 pisos ya vendidos a un programa y dejar que encuentre él esos dos números.

Lo segundo es aprender. Hacen falta tres piezas: un **modelo** con números ajustables, una **pérdida** que mida cuánto falla y una forma de **corregir** los números para que falle menos. Con esas tres piezas se entrena la recta de este módulo y también un modelo de lenguaje con miles de millones de parámetros.

<!-- pregunta: apuesta -->
**Un modelo acierta casi perfecto en los datos con los que aprendió. ¿Qué sabes de él?**

- **A.** Que ha entendido el problema
- **B.** Que recuerda esos datos, y poco más
- **C.** Que está listo para usarse

<details><summary>Respuesta</summary>

**B.** Memorizar también da un error casi nulo. Para saber si ha aprendido hay que probarlo con datos que no ha visto. Más abajo hay un modelo con un error de 0,003 en lo que vio y de nueve millones en lo que no.

</details>
<!-- /pregunta -->

## Cómo funciona

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/01-bucle-de-aprendizaje-oscuro.svg">
  <img alt="Los datos entran en el modelo, que predice. La pérdida compara la predicción con el valor real, el gradiente indica cómo corregir y la actualización cambia los pesos del modelo. El ciclo se repite." src="../../docs/diagramas/01-bucle-de-aprendizaje-claro.svg" width="640">
</picture>

El modelo es una recta: $\hat{y} = w\,x + b$. Los números que se ajustan son $w$ (la pendiente) y $b$ (la altura). La pérdida es la media de los errores al cuadrado:

$$L(w, b) = \frac{1}{n}\sum_{i=1}^{n} (w\,x_i + b - y_i)^2$$

Aquí $n$ es el número de ejemplos, $x_i$ los metros de cada piso e $y_i$ su precio real. Elevar al cuadrado evita que un error de más compense a uno de menos, y castiga mucho los fallos grandes.

El **gradiente** dice hacia dónde crece la pérdida si mueves cada número. Para bajar, se camina en sentido contrario:

$$w \leftarrow w - \eta\,\frac{\partial L}{\partial w} \qquad b \leftarrow b - \eta\,\frac{\partial L}{\partial b}$$

La letra $\eta$ es la **tasa de aprendizaje**, el tamaño del paso. Es el ajuste que más estropea entrenamientos: demasiado pequeña y no llegas, demasiado grande y cada paso te deja más lejos que el anterior. Un truco para no atascarse en los baches es la **inercia**: conservar parte del movimiento del paso anterior, como una bola que rueda.

<!-- animacion: descenso-gradiente -->
<img alt="Una bola baja por la curva del error dando pasos proporcionales a la pendiente, y al lado se dibuja el error de cada paso." src="../../docs/animaciones/gif/descenso-gradiente.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/01-aprender-de-datos.html#animacion)
<!-- /animacion -->

<!-- laboratorio: gradiente -->
**Laboratorio.** [Baja la montaña eligiendo la tasa de aprendizaje](https://xfloki.github.io/ia-desde-dentro/modulos/01-aprender-de-datos.html#laboratorio)
<!-- /laboratorio -->

### Que acierte con lo nuevo

El objetivo nunca es acertar en los datos de entrenamiento. Es **generalizar**. Un modelo demasiado simple no capta el patrón (subajuste) y uno demasiado flexible aprende también el ruido (sobreajuste).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/01-sobreajuste-oscuro.svg">
  <img alt="Curvas esquemáticas de error según la complejidad del modelo. El error de entrenamiento baja siempre; el de validación baja y luego vuelve a subir. El punto más bajo de validación es el mejor equilibrio." src="../../docs/diagramas/01-sobreajuste-claro.svg" width="640">
</picture>

Por eso se apartan datos que el modelo no ve. Con los de **validación** se eligen los ajustes. Los de **prueba** se miran una vez, al final: si los usas para decidir, dejan de ser una prueba.

### No todo es descenso de gradiente

Para datos en tabla, como los de una hoja de cálculo, lo primero que conviene probar es el **boosting**: muchos árboles de decisión pequeños, en fila, donde cada uno aprende el error que dejaron los anteriores.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/01-boosting-oscuro.svg">
  <img alt="Para predecir el valor 10, el primer árbol aporta 7 y faltan 3; el segundo aporta 2 y falta 1; el tercero aporta 0,7 y falta 0,3. La predicción es la suma: 9,7." src="../../docs/diagramas/01-boosting-claro.svg" width="640">
</picture>

Y cuando no hay respuestas correctas que enseñar, el aprendizaje **sin supervisión** busca estructura: k-medias agrupa lo parecido y PCA encuentra las pocas direcciones en las que los datos varían de verdad.

## En el código

```bash
python modulos/01-aprender-de-datos/regresion.py
python modulos/01-aprender-de-datos/clasico.py
```

El entrenamiento entero cabe en cuatro líneas ([`regresion.py`](regresion.py)):

```python
for _ in range(pasos):
    historia.append(error_cuadratico(w, b, x, y))
    dw, db = gradiente(w, b, x, y)
    w, b = w - lr * dw, b - lr * db
```

Los datos se fabricaron con la regla 40 + 3·m² más ruido. El programa no la conoce y encuentra 46,9 + 2,92·m². Este es el error después de 200 pasos, según la tasa de aprendizaje:

| Tasa | Error inicial | Error final |
|---|---|---|
| 0,001 | 110.148 | 49.950 (se queda a medias) |
| 0,1 | 110.148 | 542 |
| 1,05 | 110.148 | 3·10²¹ (se dispara) |

El sobreajuste se ve al ajustar polinomios a 15 puntos. El de grado 12 clava los datos y es inútil fuera de ellos:

| Grado | Error en entrenamiento | Error en prueba |
|---|---|---|
| 1 | 0,068 | 0,238 |
| 3 | 0,026 | 0,081 |
| 5 | 0,026 | 0,057 |
| 12 | 0,003 | 9.000.000 |

En [`clasico.py`](clasico.py) se predicen alquileres. El mejor error posible es de unos 48 €, porque ese es el ruido que llevan los datos. La red neuronal no gana, y además se estropea cuando se añaden columnas que no significan nada:

| Columnas inútiles | Un árbol | Boosting | Red neuronal |
|---|---|---|---|
| 0 | 72 € | 55 € | 61 € |
| 10 | 79 € | 58 € | 99 € |
| 40 | 80 € | 64 € | 140 € |

En producción no se escribe esto a mano: scikit-learn trae todo lo de este módulo, y XGBoost o LightGBM son las versiones rápidas del boosting.

## Dónde falla

**Los datos mienten.** El modelo aprende lo que hay en los ejemplos, con sus sesgos y sus huecos. Si solo ha visto pisos del centro, dará precios del centro para un pueblo. La guía de [impacto y regulación](../../guias/impacto-y-regulacion.md) tiene un ejemplo medido.

**La fuga de datos.** Si una columna contiene la respuesta disfrazada, o si normalizas usando también los datos de prueba, el resultado sale magnífico y luego se hunde en la realidad.

**El mundo cambia.** Un modelo entrenado con precios de hace tres años no sabe nada de la subida posterior. Hay que vigilarlo después de publicarlo.

**Correlación no es causa.** El modelo predice, pero no te dice qué pasaría si cambiaras algo.

## Ejercicios

1. En `regresion.py`, quita la normalización de los metros (`x = metros`) y busca una tasa que funcione. ¿Por qué cuesta tanto?

   <details><summary>Pista</summary>

   Los metros van de 30 a 150 y el sesgo se multiplica por 1. La pérdida queda como un valle muy estrecho en una dirección y casi plano en la otra. La tasa que no rebota en la primera apenas avanza en la segunda.

   </details>

2. Ajusta el polinomio de grado 12 con 15, 50 y 500 puntos. ¿A partir de cuándo deja de ser peligroso?

   <details><summary>Pista</summary>

   Más datos es el remedio más fiable contra el sobreajuste. Mira cómo se acercan el error de entrenamiento y el de prueba.

   </details>

3. En el `Boosting`, sube el número de árboles a 1.000 con tasa 0,1 y guarda el error de prueba cada 50 árboles. ¿Sigue bajando siempre?

   <details><summary>Pista</summary>

   Reserva un trozo de los datos como validación y quédate con el número de árboles que mejor va ahí. Se llama parada temprana.

   </details>

## Para saber más

- [Why do tree-based models still outperform deep learning on tabular data?](https://arxiv.org/abs/2207.08815) (Grinsztajn y otros, 2022). De aquí sale el experimento de las columnas inútiles.
- [XGBoost: A Scalable Tree Boosting System](https://arxiv.org/abs/1603.02754) (Chen y Guestrin, 2016). El boosting convertido en herramienta.
- [Deep Double Descent](https://arxiv.org/abs/1912.02292) (Nakkiran y otros, 2019). Lo que pasa cuando el modelo es tan grande que la curva de sobreajuste vuelve a bajar.
