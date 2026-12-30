# La red que nace dormida

Una red con siete capas acierta lo mismo que una moneda. Entrenarla más no cambia nada.

<!-- aviso -->

**Teo, laboratorio:** Quería que la red separase dos espirales, y le puse siete capas para ir sobrado. Acierta la mitad, igual que si contestara a cara o cruz. La he dejado entrenando el triple de tiempo y no se ha movido ni un punto. Con una red de juguete me salía.

<!-- arreglo -->

Los pesos con los que nace cada capa los pone `iniciar`. Son tan pequeños que cada capa deja pasar un poco menos de señal que la anterior. A la séptima no llega casi nada, y las correcciones se apagan igual al volver.

Cámbialo para que de cada capa salga más o menos tanta señal como entra.

<!-- explicacion -->

Cada capa multiplicaba la señal por un número muy pequeño. Siete veces seguidas, eso es casi cero. Sin señal no hay correcciones, y sin correcciones no se aprende. Se llama **gradiente que se desvanece**, y aquí la culpa era de los **pesos iniciales**.

Lo delata medir lo que sale de cada capa antes de entrenar. Es una prueba de un segundo y te ahorra horas de espera.

Los pesos demasiado grandes tampoco valen: la señal crece en cada capa hasta reventar. El tamaño justo depende de cuántas entradas tiene cada neurona.

**En la vida real** esto frenó a las redes profundas durante años. [Un trabajo de 2010](https://proceedings.mlr.press/v9/glorot10a.html) midió la señal capa a capa y propuso unos pesos iniciales que aún se usan, con variantes como la de tu arreglo.

<!-- /explicacion -->
