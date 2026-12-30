# La serpiente que aprende

Una serpiente que no sabe jugar. Nadie le dice las reglas: solo recibe un premio cuando come y un castigo cuando muere. Partida a partida, rellena una tabla de 216 números, y con ella acaba jugando tan bien como una regla escrita a mano.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/serpiente-que-aprende.html"><img src="../../docs/readme/proyectos/serpiente-que-aprende.gif" width="640" alt="La serpiente que aprende: Una serpiente aprende a jugar solo con premios."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: serpiente -->
**Laboratorio.** [Mira cómo aprende, partida a partida](https://xfloki.github.io/ia-desde-dentro/proyectos/serpiente-que-aprende.html#laboratorio)
<!-- /laboratorio -->

En tu ordenador no descarga nada y tarda unos segundos:

```bash
python proyectos/serpiente-que-aprende/serpiente.py             # el examen: cuánto come, y contra quién
python proyectos/serpiente-que-aprende/serpiente.py --ver 300   # la entrena 300 partidas y enseña cómo acaba una
```

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | Nuestra, hecha desde cero. No es una red: es una tabla de 216 números. |
| ¿Con qué aprendió? | Jugando sola. Recibe un premio al comer y un castigo al morir, y nada más. |
| ¿Qué sabe hacer? | Elegir entre seguir recto, girar a la izquierda o girar a la derecha. |
| ¿Por qué falla? | Solo ve a un paso de distancia. Se encierra con su propio cuerpo sin darse cuenta. |

## Cómo funciona

Es el aprendizaje por refuerzo del [módulo 19](../../modulos/19-refuerzo/README.md), en su versión más sencilla: Q-learning con una tabla.

**Lo que ve.** No ve el tablero entero. Ve tres cosas: si hay peligro a un paso delante, a la izquierda y a la derecha; si la comida queda delante o detrás; y si queda a su izquierda o a su derecha. Con eso hay 72 situaciones distintas.

**Lo que puede hacer.** Seguir recto, girar a la izquierda o girar a la derecha.

**Lo que aprende.** Para cada situación y cada movimiento, un número: cuánto premio espera conseguir desde ahí si hace eso. Son 72 × 3 = 216 números, todos a cero al principio. Juega siempre el movimiento con el número más alto, salvo a veces, que prueba uno al azar para descubrir cosas.

**Cómo corrige un número.** Tras cada paso mira qué ha pasado: el premio que ha recibido (10 si come, −10 si muere, casi nada si solo avanza) más lo mejor que espera desde la situación nueva, rebajado un poco porque el futuro cuenta menos. Mueve el número un 20 % hacia eso. Así, el premio de comer se va contagiando hacia atrás, a los pasos que llevaron hasta la comida.

**Al principio explora mucho.** La mitad de sus movimientos son al azar. Desde la partida 300 casi no prueba nada nuevo y se limita a aplicar lo que sabe.

## ¿Aprende de verdad?

Así juega, en 200 partidas en un tablero de 12 × 12:

| Quién juega | Comidas de media | Mejor partida | Muere contra la pared | Muere contra sí misma |
|---|---|---|---|---|
| Al azar | 0,1 | 2 | 99 % | 1 % |
| Una regla escrita a mano | 20,7 | 42 | 5 % | 95 % |
| La tabla, tras 10 partidas | 3,2 | 15 | 84 % | 14 % |
| La tabla, tras 50 partidas | 8,9 | 27 | 44 % | 56 % |
| La tabla, tras 200 partidas | 16,4 | 35 | 1 % | 99 % |
| La tabla, tras 1.000 partidas | **21,3** | **47** | 13 % | 87 % |

La regla a mano va hacia la comida y esquiva lo que tiene justo delante. La tabla aprende eso mismo sin que se lo digan, y algo más. Tras mil partidas, que tardan un par de segundos, ya come como la regla o algo más. A partir de ahí oscila: con otra semilla, o tras más partidas, a veces queda un poco por debajo.

**Primero aprende a no chocar.** Tras 10 partidas casi siempre muere contra la pared; tras 200, casi nunca. Lo que la mata entonces es su propia cola, que se hace larga.

**Lo aprendido se puede leer.** Por ejemplo, en la situación «pared delante y comida a la derecha» la tabla dice: seguir, −9,7; izquierda, +3,0; derecha, +12,0. Es decir: gira a la derecha. Nadie escribió esa regla.

## Dónde falla

**Ve muy poco.** Solo mira a un paso. No sabe si al girar se mete en un hueco cerrado por su propio cuerpo, y por eso casi todas sus muertes son contra sí misma. Para verlo haría falta enseñarle más del tablero.

**Una tabla no da para más.** Si le enseñas el tablero entero, las situaciones distintas son tantas que nunca verá la misma dos veces. Ahí la tabla se cambia por una red neuronal que se parece entre situaciones parecidas: es lo que hizo DeepMind en 2015 con los juegos de Atari.

**El premio lo es todo.** Aprende exactamente lo que el premio pide. Si das premio por seguir viva y nada por comer, aprende a no chocar y come solo de paso. Como no ve el hambre, casi siempre acaba muriendo de ella. En el laboratorio puedes probarlo. Es el pirateo de la recompensa, que también les pasa a los modelos grandes ([módulo 19](../../modulos/19-refuerzo/README.md)).

## Para seguir

- **Sin programar.** En el laboratorio, pulsa «Aprender» y mira las barras: son los tres números de la situación en la que está. Al principio son cero; luego deciden por ella.
- Cambia el castigo por morir a −1 y repite el examen. ¿Muere más?
- Pon `gamma` a 0: solo le importa el premio inmediato. ¿Llega a la comida si está lejos?
- Añade a lo que ve si hay peligro a dos pasos (multiplica los estados) y compara.
