# El piso de menos siete mil millones

Una IA que pone precio a los pisos aprende tan rápido que se sale del mapa.

<!-- aviso -->

**Rocío, inmobiliaria:** La hemos entrenado con sesenta pisos y le pedí el precio de uno de ochenta metros. Me contesta que nos tienen que pagar siete mil millones de euros por quedárnoslo. Cuanto más la entreno, más dinero nos deben.

<!-- arreglo -->

En cada vuelta, la IA mira hacia dónde baja el error y da un paso. El tamaño de ese paso lo decide `elegir_paso`. Ahora es tan grande que salta por encima del fondo y cae al otro lado, cada vez más arriba.

Busca un paso con el que llegue abajo.

<!-- explicacion -->

La dirección era buena y el paso, no. Con 1,15 cada salto pasaba de largo y acababa más lejos del fondo que antes, así que el siguiente salto era mayor todavía. El **ritmo de aprendizaje** era demasiado alto y el entrenamiento explotó.

Lo delata la curva del error: si sube en vez de bajar, lo primero que se mira es el paso. Si baja muy despacio, también, porque será demasiado pequeño.

**En la vida real** es el primer número que se ajusta al entrenar cualquier red. En las grandes empieza bajo, sube un poco y va bajando hasta el final, y un paso mal elegido puede echar a perder días de máquina.

<!-- /explicacion -->
