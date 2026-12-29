# 32 · Agrupar y reducir

¿Qué se puede aprender de unos datos si nadie ha dicho qué significan? Se pueden buscar grupos, resumir muchos números en unos pocos y señalar lo que no encaja.

Conviene haber leído antes [Embeddings](../05-embeddings/README.md).

## La idea

Te dan 180 mensajes de clientes y nadie los ha clasificado. ¿Hay temas? Si cada mensaje es un punto en el espacio, como en el [módulo 5](../05-embeddings/README.md), los que hablan de lo mismo deberían caer cerca. Buscar grupos es buscar montones.

El problema es que no hay respuesta correcta con la que comparar. Siempre saldrán grupos, porque se los has pedido. Que signifiquen algo es otra cosa.

<!-- pregunta: apuesta -->
**Un clasificador con etiquetas acierta el tema del 79 % de estos mensajes. Si agrupamos los mismos vectores sin decirle cuáles son los cinco temas, ¿cuánto coincidirán los grupos con ellos?**

- **A.** Cerca del 80 %: los vectores son los mismos
- **B.** Alrededor del 60 %
- **C.** Alrededor del 40 %

<details><summary>Respuesta</summary>

**C.** Entre el 35 % y el 49 % según cómo empiece, y repartiendo al azar saldría un 28 %. La información está en los vectores, y el clasificador lo demuestra. Pero los mensajes también se parecen por el tono, la longitud o las palabras, y nadie le ha dicho que lo que importa es el tema.

</details>
<!-- /pregunta -->

## Cómo funciona

### k-medias: dos pasos que se repiten

Se colocan $k$ centros. Cada punto se apunta al centro más cercano. Cada centro se muda a la media de sus puntos. Se repite hasta que nadie se mueve.

<!-- animacion: k-medias -->
<img alt="Unos centros puestos al azar. Cada punto elige el más cercano, cada centro va a la media de los suyos y se repite hasta que nada cambia. Un mal comienzo se queda atascado." src="../../docs/animaciones/gif/k-medias.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/32-agrupar-y-reducir.html#animacion)
<!-- /animacion -->

<!-- laboratorio: grupos -->
**Laboratorio.** [Coloca los centros y mira dónde acaban](https://xfloki.github.io/ia-desde-dentro/modulos/32-agrupar-y-reducir.html#laboratorio)
<!-- /laboratorio -->

El final depende del principio. Con cuatro nubes clarísimas, empezando al azar las encuentra el 66 % de las veces. La mejora habitual, **k-means++**, pone cada centro nuevo lejos de los que ya hay, y sube al 94 %. Aun así, lo normal es repetir diez veces y quedarse con la mejor.

### PCA: quedarse con lo que más varía

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/32-pca-oscuro.svg">
  <img alt="Una nube de puntos alargada en diagonal. El primer eje sigue la dirección en la que más varía. Cada punto se proyecta sobre ese eje: su posición a lo largo es lo que se guarda, y la distancia hasta el eje, en línea discontinua, lo que se pierde." src="../../docs/diagramas/32-pca-claro.svg" width="640">
</picture>

Si mides la altura y la envergadura de mucha gente, casi te sobra una de las dos, porque van juntas. El **análisis de componentes principales** (PCA) encuentra la dirección en la que los datos más varían, luego la siguiente, y tira las que casi no cambian. Sale directamente de la SVD:

```python
_, s, V = np.linalg.svd(X - self.media, full_matrices=False)
```

Las filas de `V` son los ejes, y los cuadrados de `s` dicen cuánta variación lleva cada uno.

### t-SNE y UMAP: mapas para mirar

PCA solo sabe girar y aplastar. **t-SNE** y **UMAP** hacen otra cosa: colocan los puntos en un papel intentando que cada uno conserve a sus vecinos. Salen mapas muy vistosos. Úsalos para mirar y hacerte preguntas, no para medir: ni el tamaño de los montones ni la distancia entre ellos se pueden leer. Se dice a menudo que UMAP sí conserva la forma general, pero [la diferencia venía de cómo empieza cada uno](https://dkobak.github.io/pdfs/kobak2021initialization.pdf). Empezando al azar, la pierden los dos.

## En el código

```bash
python modulos/32-agrupar-y-reducir/agrupar.py
```

Todo está programado desde cero en [`agrupar.py`](agrupar.py), t-SNE incluido.

**Los mensajes.** Se usan los vectores del [clasificador de mensajes](../../proyectos/clasificador-de-mensajes/README.md). Algunos grupos tienen sentido: en uno, 24 de 36 son devoluciones, y en otro, 20 de 35 son de cuenta. Otros son un revoltijo.

**Cuántos números hacen falta.** Los vectores tienen 384. Con 100 se conserva el 92 % de la variación y con 30, el 60 %. Pero ojo, eso es en los mismos mensajes con los que se calcularon los ejes. Calculándolos con 120 y mirando los otros 60, con 100 queda solo el 57 %. Para resumir bien hacen falta muchos más ejemplos que ejes. Entonces sí sirve para que las búsquedas vayan más rápido. Lo que se tira no es siempre lo que sobra: PCA conserva lo que más varía, que puede no ser lo que te interesa.

**Encontrar lo raro.** Entre 2.000 pagos hay 20 extraños. Cada una de sus medidas es normal por separado, pero juntas no casan, como una compra pequeña con el horario y el lugar de una grande:

| Qué se mira | Raros entre los 20 más sospechosos |
|---|---|
| El valor más extremo | 0 |
| La distancia a la media | 0 |
| **Lo que PCA no sabe reconstruir** | **15** |

PCA aprende cómo suelen ir juntas las medidas. Al comprimir y descomprimir un pago raro, no sale lo mismo que entró. No es la única forma: la distancia de Mahalanobis, que también mira cómo van juntas, acierta aquí un poco más. Y el resultado cambia mucho con los datos, de 2 a 20 aciertos en veinte repeticiones. Es la idea del [autoencoder](../03-arquitecturas-clasicas/README.md). Otra muy usada, el **bosque de aislamiento**, corta los datos al azar con [árboles](../31-arboles-y-tablas/README.md): lo raro se queda solo en pocos cortes.

No hay un método que gane siempre. En una [comparación con 57 conjuntos de datos](https://arxiv.org/abs/2206.09426), ninguno sin etiquetas destacó, y con un 1 % de casos raros ya señalados, la mayoría de los que mezclan esas pocas etiquetas con los datos sin etiquetar los superaba. Etiquetar unos pocos compensa más que cambiar de algoritmo.

## Dónde falla

**Hay que decirle cuántos grupos.** La **silueta** ayuda a elegir: mide si cada punto está más cerca de los suyos que del grupo de al lado, de −1 a 1. Aquí no pasa de 0,045 con ningún número de grupos, así que no ayuda a elegir. Cuidado con leer más de la cuenta: con cientos de dimensiones todas las distancias se parecen, y la silueta sale baja aunque haya grupos. Con cinco grupos inventados que k-medias separa sin un fallo, no llega a 0,1.

Quizá te enseñen el **método del codo**: dibujar el error para cada $k$ y elegir donde se dobla la curva. [Mejor no usarlo](https://arxiv.org/abs/2212.12189): la curva se dobla parecido aunque no haya grupos.

**En dos dimensiones, el azar parece tener grupos.** Hemos hecho puntos de puro ruido en 30 dimensiones y hemos buscado ocho grupos:

| Dónde se buscan | Silueta |
|---|---|
| En las 30 dimensiones | 0,03 |
| En el mapa de PCA | 0,34 |
| En el mapa de t-SNE | 0,34 a 0,37 |

En el mapa parecen mucho más reales, y no hay nada. Es cosa de las dos dimensiones: puntos al azar creados directamente en un plano dan 0,33. Agrupa en el espacio original y usa el mapa solo para enseñarlo.

**Busca bolas.** k-medias parte el espacio con líneas rectas. Con dos lunas entrelazadas acierta el 80 %, y un método por densidad, **DBSCAN**, el 100 %. Pero DBSCAN pide un radio, y no perdona: con la mitad ve 10 grupos, y con más del doble, uno solo.

**Los grupos no traen nombre.** Alguien tiene que leer unos cuantos de cada uno y decidir si sirven. Hoy se le pide un primer nombre a un modelo de lenguaje, y se revisa.

## Ejercicios

1. Agrupa los mensajes en 20 grupos y ponles nombre a mano. ¿Tardas menos que etiquetando los 180 uno a uno?

   <details><summary>Pista</summary>

   Imprime los tres mensajes más cercanos a cada centro. Es la forma más barata de conocer unos datos nuevos.

   </details>

2. Multiplica por 100 una de las dos coordenadas de las cuatro nubes y vuelve a agrupar. ¿Qué pasa?

   <details><summary>Pista</summary>

   La distancia solo ve la coordenada grande. Por eso se escalan las columnas antes de agrupar, salvo que tengan ya las mismas unidades.

   </details>

3. En la búsqueda de pagos raros, cambia el número de ejes de PCA de 2 a 1 y a 5.

   <details><summary>Pista</summary>

   Los datos se crearon con dos causas ocultas. Con un eje no puede explicar lo normal; con cinco explica también lo raro.

   </details>

## Para saber más

- [k-means++: The Advantages of Careful Seeding](https://theory.stanford.edu/~sergei/papers/kMeansPP-soda.pdf) (Arthur y Vassilvitskii, 2007). Empezar bien, con garantías.
- [Visualizing Data using t-SNE](https://www.jmlr.org/papers/v9/vandermaaten08a.html) (Van der Maaten y Hinton, 2008). El método, contado por sus autores.
- [How to Use t-SNE Effectively](https://distill.pub/2016/misread-tsne/) (Wattenberg, Viégas y Johnson, 2016). Un artículo interactivo sobre cómo no dejarse engañar.
- [UMAP](https://arxiv.org/abs/1802.03426) (McInnes, Healy y Melville, 2018). La alternativa más usada hoy.
