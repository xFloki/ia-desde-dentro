# 05 · Embeddings

¿Cómo se convierte el significado en coordenadas? Mirando con quién se junta cada palabra. Si dos palabras aparecen en frases parecidas, acaban en sitios cercanos.

Conviene haber leído antes [Tokenización](../04-tokenizacion/README.md).

## La idea

Lee esta frase: «subió sobre su ___ y salió al camino». No sabes qué palabra falta, pero sabes de qué tipo es: caballo, mula, asno, Rocinante. Todas encajan en el mismo hueco, así que algo tienen en común.

Un **embedding** aprovecha justo eso. Es una lista de números que sitúa cada palabra en un espacio donde estar cerca significa usarse de forma parecida. A partir de ahí, comparar significados es medir distancias.

<!-- pregunta: apuesta -->
**Un programa cuenta qué palabras van juntas en el Quijote, sin diccionario ni reglas. ¿Qué pondrá más cerca de «lanza»?**

- **A.** «lanzar», porque se escriben casi igual
- **B.** «adarga», el escudo de don Quijote
- **C.** «guerra», porque es el tema

<details><summary>Respuesta</summary>

**B.** «Adarga» sale con una similitud de 0,79 y «espada» con 0,64. El programa no mira cómo se escriben las palabras, solo con quién se juntan. Y lanza y adarga van juntas desde la primera página.

</details>
<!-- /pregunta -->

## Cómo funciona

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/05-de-texto-a-vectores-oscuro.svg">
  <img alt="Un corpus se convierte en una tabla de coocurrencias, se pondera con PPMI, se comprime con SVD y se obtiene un vector por palabra que se compara con la similitud coseno." src="../../docs/diagramas/05-de-texto-a-vectores-claro.svg" width="640">
</picture>

Aquí se hacen contando, que es la versión más transparente:

1. **Coocurrencias.** Una tabla con cuántas veces aparece cada palabra a cuatro posiciones o menos de cada otra. Las más próximas cuentan más.
2. **PPMI.** «De» va con todo, así que ir con «de» no dice nada. Se compara lo observado con lo que tocaría por azar y se descarta lo negativo:

$$\text{PPMI}(a, b) = \max\left(0,\; \log \frac{P(a, b)}{P(a)\,P(b)}\right)$$

3. **SVD.** La tabla tiene 1.500 columnas. La descomposición en valores singulares la resume en 60: busca las direcciones en las que más se diferencian las palabras y tira el resto, como quien fotografía un objeto desde el ángulo en que mejor se reconoce.

Aquí $P(a,b)$ es la frecuencia con la que las dos palabras van juntas, y $P(a)$ y $P(b)$ la de cada una por su lado.

El célebre **word2vec** llega a un resultado muy parecido por otro camino: entrena una red pequeña para adivinar las palabras vecinas y se queda con sus pesos.

### Medir el parecido

La medida habitual es el **coseno** del ángulo entre los dos vectores. Vale 1 si apuntan en la misma dirección, 0 si son perpendiculares y −1 si apuntan en sentidos opuestos. No depende de la longitud, que suele reflejar solo lo frecuente que es la palabra.

$$\cos(a, b) = \frac{a \cdot b}{\lVert a\rVert\,\lVert b\rVert}$$

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/05-similitud-coseno-oscuro.svg">
  <img alt="Vectores en dos dimensiones. Gato y perro forman un ángulo pequeño y su coseno es alto; gato y tren forman un ángulo grande y su coseno es bajo. Es un ejemplo ilustrativo." src="../../docs/diagramas/05-similitud-coseno-claro.svg" width="640">
</picture>

<!-- animacion: embeddings -->
<img alt="Nueve palabras empiezan en puntos al azar de un plano. Al entrenar, las que aparecen en las mismas frases acaban juntas, y el ángulo entre dos vectores mide cuánto se parecen." src="../../docs/animaciones/gif/embeddings.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/05-embeddings.html#animacion)
<!-- /animacion -->

<!-- laboratorio: embeddings -->
**Laboratorio.** [Explora el mapa de palabras](https://xfloki.github.io/ia-desde-dentro/modulos/05-embeddings.html#laboratorio)
<!-- /laboratorio -->

### De palabras a frases

En estos embeddings cada palabra tiene un único vector, así que «banco» de sentarse y «banco» de dinero comparten sitio. Los modelos actuales son **transformers** que leen la frase entera y dan un vector que depende del contexto. Se entrenan con parejas: una pregunta y su respuesta deben quedar cerca, y lejos de las respuestas a otras preguntas. Son los que usan los módulos [12](../12-busqueda-vectorial/README.md), [13](../13-rag/README.md) y [14](../14-rag-avanzado/README.md).

## En el código

```bash
python modulos/05-embeddings/embeddings.py
```

Toda la receta está en el constructor de [`embeddings.py`](embeddings.py). Estos son los vecinos que encuentra con 600 KB de texto:

| Palabra | Vecinos más cercanos |
|---|---|
| rocinante | subió 0,72 · caballo 0,71 · sobre 0,71 · asno 0,67 |
| lanza | adarga 0,79 · puesta 0,71 · mano 0,66 · espada 0,64 |
| ojos | deseos 0,63 · pensamientos 0,62 · lágrimas 0,62 |
| dos | tres 0,68 · los 0,65 · estos 0,59 · cuatro 0,57 |
| castillo | gigante 0,56 · moro 0,53 · encantado 0,53 |

Y tres parejas: lanza y espada, 0,64. Padre y madre, 0,38. Lanza y madre, 0,08.

En la práctica se usa un modelo ya entrenado. El laboratorio de arriba funciona con MiniLM multilingüe, y los módulos de búsqueda con E5 pequeño multilingüe. Los dos son abiertos y se ejecutan en un portátil.

## Dónde falla

**Cercano no es sinónimo.** «Subió» es la vecina más próxima de «Rocinante» porque van en la misma frase, no porque signifiquen lo mismo. Los antónimos también salen cerca: se usan en los mismos contextos.

**Hereda los prejuicios del texto.** Las vecinas de «padre» son «esposa», «amo» y «criado». Es lo que cuenta un libro de 1605. Un corpus de internet trae los suyos.

**Las negaciones se pierden.** «El hotel tiene piscina» y «el hotel no tiene piscina» suelen quedar muy cerca, y para un buscador es un problema serio.

**No se pueden mezclar modelos.** Los vectores de dos modelos distintos viven en espacios distintos. Si cambias de modelo, hay que recalcularlo todo.

## Ejercicios

1. Prueba con ventanas de 1 y de 10 palabras en lugar de 4. ¿Cómo cambian los vecinos?

   <details><summary>Pista</summary>

   La ventana corta capta qué palabras se pueden sustituir entre sí. La larga capta el tema del que se habla.

   </details>

2. Reduce la dimensión de 60 a 10 y a 2. ¿Cuándo dejan de tener sentido los vecinos?

   <details><summary>Pista</summary>

   La SVD ordena las dimensiones de más a menos importante, así que puedes truncar los vectores ya calculados y volver a normalizarlos. Los modelos «Matryoshka» se entrenan para permitir justo eso.

   </details>

3. Prueba la famosa analogía: el vector de «rey» menos «hombre» más «mujer». ¿Sale «reina»?

   <details><summary>Pista</summary>

   Con un corpus tan pequeño es fácil que no. Excluye de los resultados las tres palabras de la pregunta: si no lo haces, casi siempre gana una de ellas, y muchas demostraciones no lo cuentan.

   </details>

## Para saber más

- [Efficient Estimation of Word Representations in Vector Space](https://arxiv.org/abs/1301.3781) (Mikolov y otros, 2013). El artículo de word2vec.
- [Improving Distributional Similarity with Lessons Learned from Word Embeddings](https://aclanthology.org/Q15-1016/) (Levy, Goldberg y Dagan, 2015). Por qué contar bien, con los ajustes adecuados, puede igualar a las redes. La receta de este módulo sigue sus consejos.
- [Sentence-BERT](https://arxiv.org/abs/1908.10084) (Reimers y Gurevych, 2019). El paso de palabras a frases enteras.
