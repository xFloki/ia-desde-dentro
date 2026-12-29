# 5 · Que se fije en los detalles

Una media lo mezcla todo. Y hay palabras, como un código de error, que no admiten mezcla.

<!-- escena -->
> **Sansón Carrasco:** Son las tres de la mañana y Clavileño da un error E-417. Le he preguntado qué hago.
>
> **Sancho Panza:** ¿Y qué ha dicho?
>
> **Sansón Carrasco:** Que no copie los datos de clientes en una inteligencia artificial.
>
> **Sancho Panza:** Es un buen consejo.
<!-- /escena -->

## La idea

Hasta ahora comparabas una flecha con otra: la media de la pregunta con la media del párrafo. «E-417» ni siquiera tiene flecha, porque no se parece a ninguna otra palabra, así que desaparecía sin avisar.

Cambia la manera de comparar. **Cada palabra de la pregunta busca a su pareja** en el párrafo:

- Si está la misma palabra, vale 1. Así «E-417» encuentra a «E-417».
- Si no está, vale lo que se parezca a la más cercana. «Cenar» se conforma con «comida».

El párrafo suma lo que ha conseguido cada palabra, y las raras cuentan más. Elevar al cuadrado castiga los parecidos flojos: un 1 sigue siendo un 1, y un 0,3 se queda en 0,09.

## Tu pieza

`cubre` busca la pareja de una palabra. `afinar` ordena los trozos con ella y sustituye a `buscar`.

<!-- pieza -->
Completa [`inicial.py`](inicial.py). Si te atascas, hay una [pista](pista.md) y una [solución](solucion.py). En la web se escribe y se corrige ahí mismo.
<!-- /pieza -->

## Habla con él

<!-- charla: ¿Qué hago con el error E-417? | He tenido un bebé, ¿cuánto tiempo puedo estar en casa? | ¿Cuánto puedo gastar en cenar durante un viaje? -->
<!-- /charla -->

## Qué acaba de pasar

La nota sube de <!-- nota: 4 -->3 de 20<!-- /nota --> a <!-- nota: 5 -->7 de 20<!-- /nota -->. El error, el bebé y la cena de Sansón ya tienen respuesta.

A cambio cuesta más: hay que comparar cada palabra de la pregunta con cada palabra de cada trozo. Por eso los buscadores grandes lo hacen en dos fases. Primero una búsqueda rápida con una flecha por trozo, y después esta, solo con los mejores.

Emparejar palabra a palabra se llama **interacción tardía**, y está en el [módulo 14](../../modulos/14-rag-avanzado/README.md) junto a otras formas de afinar. La de juntar varias listas en una, en el [módulo 13](../../modulos/13-rag/README.md).
