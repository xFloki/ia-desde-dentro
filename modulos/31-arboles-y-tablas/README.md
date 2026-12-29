# 31 · Árboles y datos en tablas

¿Qué se usa cuando los datos no son texto ni imágenes, sino una hoja de cálculo? Casi siempre, preguntas de sí o no. Muchas.

Conviene haber leído antes [Aprender de datos](../01-aprender-de-datos/README.md).

## La idea

Un gimnasio quiere saber quién se va a dar de baja. Tiene una tabla: visitas al mes, meses de alta, edad, a qué distancia vive. Quien lleva años en recepción lo haría así: «¿viene más de una vez por semana? Entonces se queda. ¿No? Pues depende de si es nuevo o veterano».

Eso es un **árbol de decisión**. El programa lo encuentra solo:

```text
¿visitas al mes ≤ 4.0?
   sí  ¿meses de alta ≤ 11.4?
          sí  → sigue el 8% (187 personas)
          no  → sigue el 30% (206 personas)
   no  ¿distancia ≤ 5.5?
          sí  → sigue el 87% (465 personas)
          no  → sigue el 61% (142 personas)
```

No hay que escalar las columnas, ni mezclar euros con años, ni explicar qué es un peso. Se lee en voz alta.

El proyecto [Adivina tu animal](../../proyectos/adivina-tu-animal/README.md) elige sus preguntas con este mismo criterio, y en la web puedes jugar contra él.

<!-- pregunta: apuesta -->
**Dejamos que un árbol haga todas las preguntas que quiera, hasta acertar el 100 % de los 1.000 casos de entrenamiento. ¿Qué pasa con 5.000 casos nuevos?**

- **A.** Acierta más que un árbol de tres preguntas
- **B.** Acierta lo mismo
- **C.** Acierta menos que un árbol de tres preguntas

<details><summary>Respuesta</summary>

**C.** El 75,9 %, frente al 80,4 % del pequeño. Para llegar al 100 % ha tenido que aprenderse excepciones, como alguien que se fue por mudanza. Es [sobreajuste](../01-aprender-de-datos/README.md) en estado puro.

</details>
<!-- /pregunta -->

## Cómo funciona

### Elegir la pregunta

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/31-arbol-de-decision-oscuro.svg">
  <img alt="De 200 personas, 120 van cuatro veces al mes o más. De ellas, con seis meses de alta o más siguen 72 de 80, el 90 por ciento; con menos, 26 de 40, el 65. De las 80 que van menos, con doce meses o más siguen 18 de 30, el 60 por ciento; con menos, 10 de 50, el 20, y el árbol predice que se irán. Datos de ejemplo." src="../../docs/diagramas/31-arbol-de-decision-claro.svg" width="640">
</picture>

El dibujo usa 200 personas de ejemplo; el programa, otras mil.

Se prueban todos los cortes de todas las columnas y gana el que deja dos grupos más parecidos por dentro. Si un grupo tiene $n$ casos y sus respuestas suman $S$, lo que mejora el corte es

$$\frac{S_{izq}^2}{n_{izq}} + \frac{S_{der}^2}{n_{der}} - \frac{S^2}{n}$$

Suena a fuerza bruta, y lo es, pero basta ordenar cada columna una vez y llevar la suma acumulada. Después se repite dentro de cada mitad, sin mirar atrás.

<!-- animacion: arbol -->
<img alt="Puntos de dos clases en un plano. Se prueban cortes, se elige el que mejor separa y se repite dentro de cada mitad hasta memorizar un punto raro. La media de muchos árboles suaviza la frontera." src="../../docs/animaciones/gif/arbol.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/31-arboles-y-tablas.html#animacion)
<!-- /animacion -->

<!-- laboratorio: arbol -->
**Laboratorio.** [Pon puntos y mira cómo los separa un árbol](https://xfloki.github.io/ia-desde-dentro/modulos/31-arboles-y-tablas.html#laboratorio)
<!-- /laboratorio -->

### Dos formas de juntar muchos

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/31-bosque-y-potenciacion-oscuro.svg">
  <img alt="A la izquierda, un bosque: cuatro árboles independientes, cada uno con una muestra distinta de los datos, votan sí, no, sí y sí, y gana sí. A la derecha, la potenciación: el valor real es 10; el primer árbol predice 7, el segundo aprende el error, 3, y aporta 2, y el tercero aprende el error que queda, 1, y aporta 0,7. La suma es 9,7." src="../../docs/diagramas/31-bosque-y-potenciacion-claro.svg" width="640">
</picture>

Un árbol solo es nervioso: cambia unos pocos casos y sale otro distinto. Eso se arregla juntando muchos.

**Bosque aleatorio.** Cada árbol crece con una muestra distinta de los casos y solo puede elegir entre unas pocas columnas. Todos son malos a su manera, y al promediar, las manías se cancelan.

**Potenciación de gradiente** (en inglés, *gradient boosting*). Los árboles son pequeños y van en fila. El primero hace lo que puede. El segundo aprende el error que dejó el primero, y así sucesivamente. Es descenso de gradiente, pero cada paso es un árbol en vez de un cambio en los pesos.

## En el código

```bash
python modulos/31-arboles-y-tablas/arboles.py
```

El corazón de la potenciación, en [`arboles.py`](arboles.py), son tres líneas:

```python
p = 1 / (1 + np.exp(-F))
a = Arbol(self.profundo, 10).ajustar(X, y - p)  # lo que falta por explicar es el gradiente
F += 4 * self.ritmo * a.predecir(X)
```

Mil abonados inventados para aprender y otros cinco mil para el examen:

| Modelo | Entrenamiento | Examen | Pérdida |
|---|---|---|---|
| Regresión logística | 76,0 % | 76,7 % | 0,504 |
| Árbol de 3 preguntas por persona | 81,6 % | 80,4 % | 0,432 |
| Árbol sin límite | 100,0 % | 75,9 % | 3,332 |
| Red neuronal de dos capas | 84,8 % | 80,5 % | 0,456 |
| Bosque de 100 árboles | 96,2 % | 83,4 % | 0,397 |
| **Potenciación, 60 árboles** | 86,7 % | **83,9 %** | **0,385** |

La pérdida del árbol sin límite es enorme porque nunca duda: siempre dice 0 % o 100 %, y cuando se equivoca lo paga caro.

La red no es mala, pero aquí no los alcanza: hacerla más pequeña no la mejora, y entrenarla más la empeora. A los árboles les salió a la primera, en un segundo y sin preparar los datos. Estos datos además les favorecen: tienen escalones, como los de verdad, y a una red le cuesta dibujar escalones.

## Dónde falla

**Más árboles acaban sobrando.** En un bosque no pasa nada por añadir. En la potenciación, sí: a partir de cierto punto corrige el ruido.

| Árboles en fila | Entrenamiento | Examen |
|---|---|---|
| 10 | 0,462 | 0,470 |
| 60 | 0,335 | 0,385 |
| 100 | 0,303 | **0,384** |
| 300 | 0,213 | 0,395 |

Lo normal es vigilar un grupo aparte y parar cuando deja de mejorar.

**La importancia de las columnas engaña.** [Favorece a las que tienen muchos valores distintos](https://epub.ub.uni-muenchen.de/1858/1/paper_490.pdf), aunque no informen. En la tabla hay un número de taquilla puesto al azar. El árbol sin límite le atribuye un 7 % del mérito, más que a ir a clases en grupo, que sí influye. Con tantos valores, siempre hay algún corte que cuadra por casualidad. Es más fiable barajar la columna en datos nuevos y ver cuánto empeora: con la taquilla, nada. Tampoco es perfecto: si dos columnas dicen casi lo mismo, las dos parecerán poco importantes.

**No sabe extrapolar.** Un árbol contesta con medias de lo que ha visto. Si todos sus pisos costaban menos de un millón, nunca dirá dos.

**Predecir no es entender la causa.** Que quien va a clases se quede más no significa que obligar a ir retenga a nadie. Para eso hace falta un experimento.

### Con las herramientas de verdad

Fuera de un curso nadie usa este código, sino XGBoost, LightGBM o CatBoost. Hacen lo mismo con años de ingeniería encima: cortes por tramos, huecos en los datos y varios procesadores. Con una tabla nueva es un buen primer intento: barato, rápido en cualquier ordenador y fácil de explicar.

### ¿Siguen ganando los árboles?

Hasta hace poco, en tablas ganaban casi siempre. Ya no es una regla. Los **modelos fundacionales de tablas**, como TabPFN o TabICL, son transformers entrenados con muchísimas tablas inventadas. Leen tus ejemplos y contestan sin ajustar un solo peso, como el [aprendizaje en contexto](../11-prompting/README.md) de un modelo de lenguaje.

En una [comparación de 2026 con 142 conjuntos de datos](https://arxiv.org/abs/2606.30410) compiten muy bien hasta unas 100.000 filas, y por encima se quedan atrás. También pesan otras dos cosas: sin tarjeta gráfica son mucho más lentos, y algunos, como TabPFN-3, no se pueden usar en una empresa sin pagar licencia. Con pocos datos, merece la pena probar los dos.

## Ejercicios

1. Quita el sorteo de columnas del bosque. ¿Mejora o empeora?

   <details><summary>Pista</summary>

   Es `columnas=None`. Si todos los árboles pueden empezar por «visitas al mes», todos empiezan igual, y promediar cosas iguales no sirve.

   </details>

2. Borra al azar un 20 % de las casillas. ¿Cómo haces que el árbol aguante los huecos?

   <details><summary>Pista</summary>

   Prueba a mandar los huecos a la izquierda y luego a la derecha en cada corte, y quédate con lo que más gane. Es lo que hace XGBoost.

   </details>

3. Cambia el objetivo: predice cuántas visitas hará en vez de si sigue, usando «sigue» como una columna más. ¿Qué hay que tocar en la potenciación?

   <details><summary>Pista</summary>

   El árbol ya sabe hacer medias. Sobra la sigmoide, y el gradiente pasa a ser `y - F`. Sin «sigue» como columna no hay nada que aprender: en `gimnasio` las visitas se sortean sin relación con las demás columnas, y el modelo falla más que decir siempre la media.

   </details>

## Para saber más

- [Random Forests](https://doi.org/10.1023/A:1010933404324) (Breiman, 2001). Por qué promediar árboles distintos funciona.
- [Greedy Function Approximation: A Gradient Boosting Machine](https://doi.org/10.1214/aos/1013203451) (Friedman, 2001). La potenciación como descenso de gradiente.
- [XGBoost](https://arxiv.org/abs/1603.02754) (Chen y Guestrin, 2016). La versión que se llevó a la práctica.
- [Why do tree-based models still outperform deep learning on tabular data?](https://arxiv.org/abs/2207.08815) (Grinsztajn y otros, 2022). De dónde sale su ventaja, medido en 45 tablas.
