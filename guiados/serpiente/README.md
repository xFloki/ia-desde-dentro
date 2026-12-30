# Una serpiente que aprende sola

Empieza sin saber moverse. En seis pasos le das cuerpo, ojos y memoria, y la dejas jugar hasta que aprende. Nadie le explica las reglas: solo recibe un premio al comer y un castigo al chocar.

<!-- pasos -->

## 1. Que se mueva

<!-- paso: avanzar -->

El tablero es una cuadrícula y la cabeza está en una casilla `(x, y)`. La `x` crece hacia la derecha y la `y`, hacia abajo. El rumbo es un número: 0 arriba, 1 derecha, 2 abajo y 3 izquierda.

La lista `RUMBOS` dice cuánto cambian `x` e `y` con cada rumbo. Completa `avanzar` para que devuelva la casilla siguiente.

<!-- juega -->

**Ahora juega tú.** Pulsa «Jugar» y llévala con las flechas. Prueba a salirte del tablero: no pasa nada, porque todavía no sabe qué es una pared.

## 2. Que choque

<!-- paso: chocar -->

Sin peligro no hay nada que aprender. `choca` tiene que decir si una casilla mata: porque está fuera del tablero o porque ahí está el cuerpo.

Hay un detalle: la última casilla del cuerpo no cuenta. Cuando la cabeza llega, la cola ya se ha apartado.

<!-- juega -->

**Ahora juega tú.** ¿Cuánto aguantas? Apunta tu mejor partida. Dentro de tres pasos la vas a comparar con la suya.

## 3. Que vea

<!-- paso: mirar -->

La serpiente no va a ver el tablero entero. Le basta con cinco datos: si hay peligro delante, a la izquierda y a la derecha, y hacia dónde queda la comida.

Con tan poco, todas las situaciones posibles son 72. Así puede aprender de memoria qué hacer en cada una, sin necesitar una red neuronal. Elegir bien qué ve un programa suele ahorrar mucho trabajo después.

La comida ya te la da `donde`. Tú rellena los tres peligros.

<!-- juega -->

**Ahora juega tú.** Las casillas marcadas son lo que está mirando: aspa si hay peligro y círculo si está libre. Métela en un pasillo de su propio cuerpo. ¿Puede saber que no tiene salida?

## 4. Que decida

<!-- paso: elegir -->

Para cada situación, la serpiente guarda tres notas: seguir recto, girar a la izquierda o girar a la derecha. Lo normal es elegir la más alta.

Pero si siempre hace lo que ya cree mejor, nunca descubre nada nuevo. Por eso, de vez en cuando, prueba al azar. Ese reparto entre aprovechar y explorar aparece en casi todo lo que aprende por ensayo y error.

<!-- juega -->

**Ahora mira.** Juega ella sola, con todas las notas a cero. Con 0 % de azar va siempre recta hasta la pared. Sube el azar: dura más, pero no va a ninguna parte.

## 5. Que aprenda

<!-- paso: aprender -->

Este es el paso importante. Después de cada movimiento sabe tres cosas: qué hizo, qué premio recibió y en qué situación ha quedado. Con eso corrige su nota.

La nota nueva apunta al premio de ahora más una parte de lo mejor que espera después. Esa parte es la `PACIENCIA`: gracias a ella, girar hacia la comida sube de nota aunque el premio llegue cinco pasos más tarde. Y no se cree cada experiencia del todo: solo se acerca un poco, lo que diga `RITMO`.

Este método se llama Q-learning. Tienes la explicación completa en [Aprendizaje por refuerzo](../../modulos/19-refuerzo/README.md).

<!-- juega -->

**Ahora entrénala.** Pulsa «Entrenar» cinco o seis veces y mira cómo cambia su forma de jugar. Después bórralo todo, baja la paciencia a 0 y vuelve a entrenar: solo le importa lo que tiene al lado. ¿Cuánto menos come?

## 6. Edúcala tú

<!-- paso: premios -->

Hasta ahora los premios eran +10 por comer y −10 por morir. Ahora los decides tú, y no hay una única respuesta.

Lo que premias no siempre es lo que quieres. Si solo castigas la muerte, aprende a dar vueltas sin comer. Si acercarse a la comida vale más que comérsela, le sale a cuenta no llegar nunca. A esto se enfrenta cualquiera que entrena un sistema con recompensas.

<!-- juega -->

**Ahora experimenta.** El escenario la entrena 200 partidas con tus premios y la compara con la del paso anterior. Pulsa «Entrenarla otra vez» antes de cantar victoria: con otro azar, el resultado cambia.

<!-- /pasos -->

## Ya es tuya

Has escrito un agente que aprende por refuerzo, entero. El programa descargado se ejecuta con `python mi_serpiente.py` y no necesita instalar nada más.

**Para seguir por tu cuenta:**

- Cambia `LADO` a 20 y mira si lo aprendido en un tablero pequeño le sirve en uno grande.
- Haz que `mirar` vea dos casillas en vez de una. ¿Cuántas situaciones hay ahora?
- Dale un segundo premio, por ejemplo por pasar por el centro.

La versión terminada, con su examen y sus cifras, está en [La serpiente que aprende](../../proyectos/serpiente-que-aprende/README.md).
