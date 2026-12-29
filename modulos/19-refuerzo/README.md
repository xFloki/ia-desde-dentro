# 19 · Aprendizaje por refuerzo

¿Cómo se aprende sin que nadie dé la respuesta correcta? Probando, recibiendo un premio o un castigo, y repitiendo más lo que salió bien.

Conviene haber leído antes [Redes neuronales](../02-redes-neuronales/README.md).

## La idea

Sueltas a un agente en un laberinto. No tiene mapa. Solo sabe que llegar a la meta da un punto, que hay una trampa que quita otro y que cada paso cuesta un poquito. Los primeros intentos son un desastre. Tras unos cientos, va directo a la salida.

Nadie le ha enseñado el camino. Le han dicho **qué** se quiere conseguir y no **cómo**. Es una forma de aprender muy potente, y muy literal: hará exactamente lo que premies, aunque no sea lo que querías.

El proyecto [La serpiente que aprende](../../proyectos/serpiente-que-aprende/README.md) usa esta misma idea en un juego de verdad, y puedes verla aprender en la web.

<!-- pregunta: apuesta -->
**Hay un premio de 0,2 cerca y uno de 1 más lejos. Un agente que siempre repite lo mejor que conoce, ¿cuántas veces de 20 aprende a ir al grande?**

- **A.** 0
- **B.** 10
- **C.** 20

<details><summary>Respuesta</summary>

**A.** Encuentra el pequeño y se conforma. Con un 90 % de movimientos al azar al principio, encuentra el grande las 20 veces. Sin explorar no hay nada mejor que descubrir.

</details>
<!-- /pregunta -->

## Cómo funciona

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/19-bucle-de-refuerzo-oscuro.svg">
  <img alt="El agente observa un estado y elige una acción. El entorno devuelve el nuevo estado y una recompensa, y el agente ajusta su política para conseguir más recompensa a largo plazo." src="../../docs/diagramas/19-bucle-de-refuerzo-claro.svg" width="640">
</picture>

### Q-learning: ponerle nota a cada decisión

Se guarda una tabla $Q(s, a)$: cuánto premio espero **en total** si en la situación $s$ hago $a$ y después actúo bien. Tras cada movimiento se corrige un poco:

$$Q(s,a) \leftarrow Q(s,a) + \eta\,\big[r + \gamma \max_{a'} Q(s',a') - Q(s,a)\big]$$

Aquí $r$ es el premio recibido, $s'$ la nueva situación, $\eta$ la tasa de aprendizaje y $\gamma$ (algo menor que 1) hace que un premio lejano valga menos que uno inmediato. El corchete es la **sorpresa**: lo que ha pasado menos lo que esperaba.

La información viaja hacia atrás. Primero aprende la casilla pegada a la meta, luego la anterior, y así hasta la salida.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/19-valores-en-laberinto-oscuro.svg">
  <img alt="Laberinto de cuatro filas por cinco columnas con muros. El valor de cada casilla es 0,9 elevado a los pasos que la separan de la casilla vecina a la meta, y la flecha indica la mejor acción." src="../../docs/diagramas/19-valores-en-laberinto-claro.svg" width="640">
</picture>

<!-- animacion: refuerzo -->
<img alt="Un agente recorre un laberinto al azar hasta encontrar el premio. El valor del premio se propaga hacia atrás partida a partida hasta marcar el mejor camino." src="../../docs/animaciones/gif/refuerzo.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/19-refuerzo.html#animacion)
<!-- /animacion -->

<!-- laboratorio: refuerzo -->
**Laboratorio.** [Enseña a un agente a salir del laberinto](https://xfloki.github.io/ia-desde-dentro/modulos/19-refuerzo.html#laboratorio)
<!-- /laboratorio -->

### Gradiente de política: subir lo que salió bien

Cuando hay demasiadas situaciones para una tabla, una red decide directamente. Prueba una acción y, si salió mejor de lo esperado, sube su probabilidad:

$$\theta \leftarrow \theta + \eta\,(r - b)\,\nabla_\theta \log \pi_\theta(a \mid s)$$

La política $\pi_\theta$ es la red, y $b$ es la **línea base**, lo que se esperaba. Sin ella, si todos los premios son positivos, todo lo que hagas parece bueno.

### Con modelos de lenguaje

Cambia «laberinto» por «problema» y «movimiento» por «respuesta». **GRPO** hace que el modelo escriba varias respuestas a la misma pregunta, las puntúa con un verificador y usa la media del grupo como línea base. Las que superan la media se refuerzan.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/23-grpo-oscuro.svg">
  <img alt="El modelo genera cuatro respuestas a un problema. Dos aciertan y reciben recompensa 1, y dos fallan y reciben 0. La media es 0,5, así que las buenas valen más 0,5 y se refuerzan, y las malas menos 0,5 y se debilitan." src="../../docs/diagramas/23-grpo-claro.svg" width="640">
</picture>

Así se entrenan muchos de los modelos que [razonan](../23-razonamiento/README.md).

## En el código

```bash
python modulos/19-refuerzo/refuerzo.py
python modulos/19-refuerzo/grpo.py
```

Todo Q-learning son dos líneas de [`refuerzo.py`](refuerzo.py):

```python
objetivo = r if fin else r + descuento * Q[s2].max()
Q[s][a] += lr * (objetivo - Q[s][a])
```

Tras 600 intentos sale del laberinto en 13 pasos. Con el pasillo de los dos premios:

| Movimientos al azar al empezar | Encuentra el premio grande |
|---|---|
| 0 % | 0 de 20 |
| 30 % | 3 de 20 |
| 60 % | 7 de 20 |
| 90 % | 20 de 20 |

La línea base se prueba con cuatro opciones que dan entre 9 y 10 puntos. La mejor es la tercera:

| Método | Probabilidad que acaba dando a cada opción |
|---|---|
| Sin línea base | 0,20 · 0,25 · 0,30 · 0,25 |
| Con línea base | 0,00 · 0,05 · **0,90** · 0,05 |

Y [`grpo.py`](grpo.py) enseña a sumar sin decir nunca la solución, solo si ha acertado. Pasa del 5 % al 93 %. Después se repite con un verificador que tiene un fallo, y premia de más una respuesta tramposa:

| Verificador | Recompensa final | Sumas correctas | Usa la trampa |
|---|---|---|---|
| Correcto | 0,95 | 93 % | 0 % |
| Con un agujero | 1,20 | 0 % | 100 % |

Si solo miras la recompensa, el segundo entrenamiento parece un éxito.

Para proyectos reales, Gymnasium aporta los entornos, Stable-Baselines3 los algoritmos clásicos y TRL la parte de modelos de lenguaje.

## Dónde falla

**Hace trampas.** Se llama pirateo de la recompensa. El agente no entiende la intención, solo el número. Mide siempre lo que te importa por otro camino distinto de la recompensa.

**Necesita muchísimos intentos.** En un simulador es barato. Con un robot o con clientes de verdad, no.

**Los premios escasos no enseñan.** Si solo hay premio al final de cien pasos correctos, puede no encontrarlo jamás. Se ayuda con premios intermedios, que a su vez abren nuevas trampas.

**Es inestable.** El mismo código con otra semilla puede funcionar o no. Un resultado con una sola semilla no dice nada.

## Ejercicios

1. Haz que cada paso cueste 0,1 en vez de 0,01. Prueba después con 0,5. ¿Cambia el camino? ¿Y si cuesta 0?

   <details><summary>Pista</summary>

   Con el coste a cero, el descuento sigue empujando a llegar pronto. Con 0,1 y con 0,3 el camino no cambia. Con 0,5 le sale a cuenta tirarse a la trampa y acabar cuanto antes.

   </details>

2. En `reinforce`, sustituye la línea base por el premio máximo visto hasta ahora. ¿Funciona mejor o peor?

   <details><summary>Pista</summary>

   Casi todas las ventajas pasan a ser negativas, así que el modelo aprende sobre todo qué no hacer.

   </details>

3. Tapa el agujero de `grpo.py` sin tocar el verificador: detecta durante el entrenamiento que algo va mal.

   <details><summary>Pista</summary>

   Guarda 20 preguntas con su solución y mide el acierto real cada cierto número de pasos. Si la recompensa sube y el acierto baja, para.

   </details>

## Para saber más

- [Q-learning](https://doi.org/10.1007/BF00992698) (Watkins y Dayan, 1992). La demostración de que la tabla converge.
- [Simple Statistical Gradient-Following Algorithms](https://doi.org/10.1007/BF00992696) (Williams, 1992). REINFORCE.
- [Proximal Policy Optimization Algorithms](https://arxiv.org/abs/1707.06347) (Schulman y otros, 2017). El caballo de batalla de muchos años.
- [DeepSeekMath](https://arxiv.org/abs/2402.03300) (Shao y otros, 2024). Donde se presenta GRPO.
