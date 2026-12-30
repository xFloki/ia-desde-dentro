# El juez que premia la paja

Una IA puntúa respuestas. Gana siempre la más larga, aunque no conteste.

<!-- aviso -->

**Pilar, biblioteca municipal:** Tenemos una IA que contesta a los vecinos y otra que le pone nota, para elegir la mejor respuesta. Alguien preguntó a qué hora abrimos. Una decía «a las nueve» y la otra echaba un discurso sobre la cultura sin decir la hora. Ganó el discurso.

<!-- arreglo -->

El juez aprendió de 300 pares de respuestas en los que una persona eligió la mejor. Casi siempre la mejor era también la más larga, y el juez no puede saber cuál de las dos cosas le gustó a esa persona.

`pares_para_aprender` elige con qué pares aprende. Quédate con los que le permitan separar las dos cosas.

<!-- explicacion -->

En los ejemplos, contestar bien y contestar largo iban juntos. El juez se quedó con las dos ideas, y con textos muy largos la segunda pesaba más. Es un **sesgo hacia lo largo**.

Lo delata cambiar una sola cosa. La misma respuesta con relleno no contesta mejor, y la nota subía.

Con los pares de largo parecido, la longitud ya no explica quién ganó. Quedan menos ejemplos, pero enseñan lo que importa.

**En la vida real** las comparaciones entre chats se hacen a menudo con otro modelo de juez, y también prefieren lo largo. En una de las más usadas, AlpacaEval, [corregir la nota según la longitud](https://arxiv.org/abs/2404.04475) la acercó más a lo que opinaban las personas.

<!-- /explicacion -->
