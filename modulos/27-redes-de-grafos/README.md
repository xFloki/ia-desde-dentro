# 27 · Redes de grafos

¿Cómo aprende una red de algo que no es una fila ni una rejilla, como una red de amigos o una molécula? Dejando que cada punto pregunte a sus vecinos.

Conviene haber leído antes [Arquitecturas clásicas](../03-arquitecturas-clasicas/README.md) y [Atención](../06-atencion/README.md).

## La idea

Tienes 300 artículos científicos y quieres saber de qué tema es cada uno. Solo 15 llevan la etiqueta puesta, y el texto da pistas muy flojas. Pero hay algo más: sabes quién cita a quién. Un artículo citado por cinco de biología probablemente sea de biología.

Eso es un **grafo**: puntos, que se llaman nodos, unidos por líneas, que se llaman aristas. Una **red de grafos** usa las dos cosas a la vez, lo que dice cada nodo y con quién se junta.

El proyecto [La página más importante](../../proyectos/pagina-mas-importante/README.md) usa un grafo así, el de los enlaces de una web, para encontrar sus páginas clave.

<!-- pregunta: apuesta -->
**Leyendo solo las palabras se acierta el 43 % de los temas. ¿Cuánto acierta quien ignora las palabras y solo mira los enlaces?**

- **A.** Menos: sin leer no se puede saber de qué va algo
- **B.** Más o menos lo mismo
- **C.** Alrededor del doble

<details><summary>Respuesta</summary>

**C.** El 92 %, sin leer una sola palabra. En estos datos cada artículo cita sobre todo a los de su tema, y eso es más informativo que un texto ambiguo. La red de grafos, que usa las dos cosas, llega al 93 %.

</details>
<!-- /pregunta -->

## Cómo funciona

### Paso de mensajes

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/27-paso-de-mensajes-oscuro.svg">
  <img alt="El nodo A tiene tres vecinos, B, C y D, con vectores 0,9 y 0,1; 0,6 y 0,4; 0,3 y 0,7. Su media es 0,6 y 0,4. Se mezcla a partes iguales con el vector de A, 0,2 y 0,8, y el nuevo vector de A es 0,4 y 0,6." src="../../docs/diagramas/27-paso-de-mensajes-claro.svg" width="640">
</picture>

Cada nodo empieza con un vector, por ejemplo sus palabras. En cada vuelta hace tres cosas: recibe los vectores de sus vecinos, los resume y actualiza el suyo. La versión más conocida, la GCN, lo resume casi todo en una media (la original pondera un poco distinto, según cuántos vecinos tiene cada extremo):

$$H' = \text{relu}(\hat{A}\,H\,W)$$

$H$ tiene una fila por nodo. $\hat{A}$ es la tabla de enlaces, con cada nodo contado como vecino de sí mismo, y dividida para que cada fila sume 1. Multiplicar por ella es hacer la media de los vecinos. $W$ son los pesos que se aprenden, los mismos para todos los nodos.

Con una vuelta, cada nodo sabe de sus vecinos. Con dos, de los vecinos de sus vecinos.

<!-- animacion: mensajes-grafo -->
<img alt="Los nodos de un grafo reúnen lo que saben sus vecinos, lo mezclan con lo suyo y lo repiten. Tras muchas vueltas todos acaban casi iguales." src="../../docs/animaciones/gif/mensajes-grafo.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/27-redes-de-grafos.html#animacion)
<!-- /animacion -->

<!-- laboratorio: grafo -->
**Laboratorio.** [Etiqueta dos nodos y mira cómo se contagia](https://xfloki.github.io/ia-desde-dentro/modulos/27-redes-de-grafos.html#laboratorio)
<!-- /laboratorio -->

### Lo que ya conocías era un grafo

Una convolución es paso de mensajes en una rejilla, donde los vecinos de un píxel son los que tiene alrededor y cada posición tiene su propio peso. La atención lo es en un grafo donde todos están unidos con todos, y donde además se aprende a quién hacer caso. Lo que cambia entre arquitecturas es quién habla con quién.

### Tres preguntas distintas

- **Sobre un nodo.** ¿De qué tema es este artículo? ¿Es falsa esta cuenta?
- **Sobre un enlace.** ¿Se conocerán estas dos personas? ¿Le gustará esta película? El [módulo siguiente](../28-recomendacion/README.md) va de eso.
- **Sobre el grafo entero.** ¿Es tóxica esta molécula? Se juntan los vectores de todos los nodos en uno.

## En el código

```bash
python modulos/27-redes-de-grafos/grafos.py
```

En [`grafos.py`](grafos.py) la vuelta entera son dos multiplicaciones:

```python
h = Tensor(normalizar(A)) @ h  # preguntar a los vecinos
h = capa(h)                    # y sacar algo en claro
```

Se compara en dos mundos. En uno los artículos citan a los de su tema. En el otro, casi siempre a los de otros temas.

| Acierto con 15 etiquetas | Cita a los suyos | Cita a los otros |
|---|---|---|
| Solo las palabras | 43 % | 43 % |
| Solo los enlaces, sin red | 92 % | 31 % |
| Red de grafos (media) | **93 %** | 39 % |
| Red de grafos, con lo propio aparte | 69 % | **53 %** |

La última fila guarda lo propio y lo de los vecinos en sitios separados, en vez de hacer una sola media. Así puede aprender que tener vecinos de un tema es señal de *no* ser de ese tema. A cambio tiene el doble de pesos y, con 15 ejemplos, en el caso fácil le va peor.

Fíjate también en la segunda fila: contagiar etiquetas por los enlaces, sin entrenar nada, casi empata con la red. Pruébalo siempre antes.

## Dónde falla

**Más vueltas no es mejor.** Hacer medias de medias acaba igualando a todo el mundo:

| Vueltas | Distancia entre dos artículos | Acierto de la red |
|---|---|---|
| 1 | 1,46 | 78 % |
| 2 | 0,85 | 93 % |
| 4 | 0,43 | **96 %** |
| 8 | 0,18 | 86 % |

Se llama sobresuavizado. Hay otro problema parecido que no es el mismo: lo que llega de miles de nodos lejanos tiene que caber en un vector de tamaño fijo, y se pierde.

**Hay grafos que no distingue.** Si los nodos empiezan todos iguales, un anillo de seis y dos anillos de tres le parecen idénticos: en los dos casos cada nodo ve dos vecinos iguales a él. El programa lo comprueba y salen los mismos números hasta el último decimal. En química eso importa, porque son moléculas distintas.

**El examen se contamina con facilidad.** Los nodos no son independientes. Si una cuenta del examen está unida a otra del entrenamiento, el modelo recibe una pista. Eso solo vale si al usarlo de verdad también tendrá esos enlaces.

**No siempre hace falta el modelo de moda.** Los transformers de grafos unen todos los nodos con todos y añaden pistas sobre la posición. Pero cuando a las redes clásicas de este módulo se les ajustan bien los detalles, igualan o ganan en [17 de 18 conjuntos de nodos](https://arxiv.org/abs/2406.08993).

## Ejercicios

1. Baja las etiquetas de 5 a 1 por tema. ¿Quién aguanta mejor, la red o el contagio de etiquetas?

   <details><summary>Pista</summary>

   Es el argumento `por_tema` de `repartir`. La red gana por poco: 74 % contra 71 % con una, y 85 % contra 81 % con dos. Mira además las palabras de cada artículo, y el contagio solo los enlaces. Prueba varias semillas, porque con un ejemplo por tema importa mucho cuál toca.

   </details>

2. Cambia la media por una suma en `normalizar`. ¿Qué pasa con los nodos que tienen muchos vecinos?

   <details><summary>Pista</summary>

   La suma distingue «tres vecinos» de «seis vecinos», y la media no. Pero los números crecen en cada vuelta.

   </details>

3. Consigue que la red distinga el anillo de seis de los dos de tres.

   <details><summary>Pista</summary>

   El fallo viene de que todos los nodos empiezan iguales. Dales algo distinto al empezar, por ejemplo en cuántos triángulos participa cada uno: la diagonal de `A @ A @ A`.

   </details>

## Para saber más

- [Semi-Supervised Classification with Graph Convolutional Networks](https://arxiv.org/abs/1609.02907) (Kipf y Welling, 2016). La GCN, la que se programa aquí.
- [Neural Message Passing for Quantum Chemistry](https://arxiv.org/abs/1704.01212) (Gilmer y otros, 2017). Le puso nombre al paso de mensajes.
- [How Powerful are Graph Neural Networks?](https://arxiv.org/abs/1810.00826) (Xu y otros, 2018). Qué grafos no se pueden distinguir, y por qué.
- [On the Bottleneck of Graph Neural Networks](https://arxiv.org/abs/2006.05205) (Alon y Yahav, 2020). El embudo de la información lejana.
- [Classic GNNs are Strong Baselines](https://arxiv.org/abs/2406.08993) (Luo y otros, 2024). Lo clásico, bien ajustado, aguanta.
