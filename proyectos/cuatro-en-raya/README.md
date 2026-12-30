# Cuatro en raya

Una red que ha aprendido a jugar sola, sin ver partidas humanas ni consejos de estrategia. Juega contra ella.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/cuatro-en-raya.html"><img src="../../docs/readme/proyectos/cuatro-en-raya.gif" width="640" alt="Cuatro en raya: Juega contra una red que aprendió sola."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: raya -->
**Laboratorio.** [Juega contra la red y mira lo que piensa](https://xfloki.github.io/ia-desde-dentro/proyectos/cuatro-en-raya.html#laboratorio)
<!-- /laboratorio -->

```bash
python proyectos/cuatro-en-raya/jugar.py                     # en la terminal
python proyectos/cuatro-en-raya/jugar.py --torneo            # la pone a prueba contra otros programas
python proyectos/cuatro-en-raya/entrenar.py --minutos 45     # empieza de cero
```

`entrenar.py` sustituye los pesos que vienen con el proyecto. Si quieres conservarlos, copia antes `pesos.npz`.

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | Nuestra, entrenada desde cero con [`minia`](../../minia/README.md). La receta es la de AlphaZero, de DeepMind; el programa y la red, no. |
| ¿Con qué aprendió? | Con unas 200.000 partidas contra sí misma. No ha visto ninguna de personas, y de las tuyas no aprende. |
| ¿Qué sabe hacer? | Decir qué columna le gusta y quién va ganando. Luego imagina jugadas para comprobarlo. |
| ¿Por qué falla? | Imagina unas cuantas jugadas, no todas. Una trampa que quede más allá se le escapa. |

## Cómo funciona

Es la receta de [AlphaZero](https://arxiv.org/abs/1712.01815), el programa que aprendió ajedrez, shogi y go jugando contra sí mismo, reducida a un juego pequeño. Tiene dos piezas que se enseñan la una a la otra.

**La intuición** es una red de 107.000 parámetros. Ve el tablero y contesta dos cosas: qué columnas le gustan y quién cree que va ganando. Antes de pensar, mira con los mismos filtros cada una de las 69 líneas de cuatro que caben en el tablero. Es la idea de la convolución, adaptada a lo que importa aquí. También es una ayuda que le damos: sabe de entrada qué casillas forman línea, y la red de AlphaZero no tenía una pista así.

**La búsqueda** comprueba esa intuición. Imagina jugadas, respuestas y respuestas a las respuestas, y dedica más tiempo a lo que promete. Cada simulación elige la jugada con mejor

$$\text{media} + c \cdot \text{intuición} \cdot \frac{\sqrt{N}}{1 + n}$$

La media es cómo ha ido hasta ahora por ese camino, $N$ las visitas a la posición, $n$ las visitas a esa jugada y $c$ cuánto se explora. Lo poco visitado recibe un empujón, y ese empujón se apaga al visitarlo.

Hay una sola regla puesta a mano: si puede ganar en ese turno, gana. Sin ella a veces lo dejaba para más tarde, porque ganar luego le parecía igual de bueno.

El aprendizaje es un círculo ([`entrenar.py`](entrenar.py)):

1. Juega cientos de partidas contra sí misma, usando la búsqueda en cada jugada.
2. Entrena la red para que su intuición se parezca a lo que decidió la búsqueda, y su pronóstico, a quién ganó al final.
3. Con mejor intuición, la búsqueda llega más lejos. Vuelta al paso 1.

Nadie le dice que el centro es bueno o que hay que tapar tres en raya. Lo único que recibe es el resultado de cada partida ([módulo 19](../../modulos/19-refuerzo/README.md)).

## Qué tal lo hace

La que viene con el proyecto jugó unas 200.000 partidas contra sí misma, en algo menos de una hora y con dos núcleos. Cien partidas contra cada rival, la mitad empezando ella:

| Rival | Solo intuición | Mirando 200 posiciones |
|---|---|---|
| Juega al azar | gana 98, empata 1 | gana 100 |
| Calcula 2 jugadas | gana 81, empata 7 | gana 95, empata 3 |
| Calcula 4 jugadas | gana 71, empata 7 | gana 92, empata 2 |
| Calcula 6 jugadas | gana 72, empata 6 | **gana 91, empata 3** |

La columna de la izquierda es lo llamativo: sin calcular nada, solo mirando el tablero, gana siete de cada diez partidas a un programa que examina todas las jugadas hasta seis más adelante. Buscar le da el resto.

Con cien partidas por casilla, tres o cuatro arriba o abajo no significan nada. Y estos rivales calculan, pero no entienden: más allá de lo que ven, todas las posiciones les parecen iguales.

## Dónde falla

**Sin buscar, se despista.** Elige «Nada: solo intuición» y prepárale una amenaza doble. La red ve patrones, no calcula.

**No es perfecta.** El cuatro en raya de 7×6 está resuelto desde 1988: quien empieza por el centro gana si no falla nunca. Esta red puede fallar, y un programa que calcule hasta el final le gana siempre que empiece él.

**Solo sabe esto.** Cambia el tablero a 8×8 y no sirve de nada: hay que entrenarla otra vez.

## Para seguir

- **Sin programar.** En la página, gánale dos veces seguidas sin que piense. Después déjale pensar y repite las mismas jugadas.
- Entrena con `--simulaciones 16` y con `256` durante el mismo tiempo. ¿Es mejor jugar más partidas o pensarlas más?
- Quita el espejo de `estudiar`. ¿Cuánto tarda de más en aprender?
- Cambia las reglas en `juego.py`: por ejemplo, que pierda quien haga cuatro. El resto del código no se toca.
