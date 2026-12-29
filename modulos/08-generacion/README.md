# 08 · Generación de texto

¿Cómo se pasa de probabilidades a una frase? Sorteando una letra tras otra, con un sorteo que se puede trucar.

Conviene haber leído antes [Transformer](../07-transformer/README.md).

## La idea

El modelo no escribe. Lo único que hace es mirar un texto y repartir probabilidades entre las letras que podrían venir. Después de «don Quijot» no tiene dudas: «e», al 100 %. Después de «don » apuesta un 92 % a la «Q», pero deja algo para la «F» y la «B», porque también hay otros dones en el libro.

El texto lo escribe quien elige a partir de esas probabilidades. Con el mismo modelo, una forma de elegir da bucles, otra da prosa y otra da ruido.

Esas probabilidades también sirven para lo contrario: juzgar si un texto suena a español. El proyecto [Descifra el mensaje](../../proyectos/descifra-el-mensaje/README.md) rompe un cifrado así, con un modelo que solo sabe qué letra suele ir detrás de cuál.

<!-- pregunta: apuesta -->
**Si eligiéramos siempre la letra más probable, ¿qué saldría?**

- **A.** El mejor texto posible
- **B.** Un texto que se queda dando vueltas
- **C.** El Quijote, copiado letra a letra

<details><summary>Respuesta</summary>

**B.** Sale «…de la mano a la cabeza de la mano a la mano a la cabeza de la mano…». Lo más probable en cada paso lleva una y otra vez al mismo sitio, y de ahí no se sale sin azar.

</details>
<!-- /pregunta -->

## Cómo funciona

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/08-bucle-autorregresivo-oscuro.svg">
  <img alt="El contexto entra en el modelo, que da probabilidades. Se elige un token, se añade al contexto y se repite hasta que sale el token de fin o se alcanza el límite." src="../../docs/diagramas/08-bucle-autorregresivo-claro.svg" width="640">
</picture>

Generar es un bucle: dar el texto al modelo, elegir un token, añadirlo al final y volver a empezar.

<!-- animacion: generacion -->
<img alt="Un modelo puntúa siete continuaciones para una frase. Las puntuaciones pasan a probabilidades según la temperatura, se descarta la cola, un sorteo elige una palabra y el proceso se repite." src="../../docs/animaciones/gif/generacion.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/08-generacion.html#animacion)
<!-- /animacion -->

### La temperatura

El modelo da a cada opción una puntuación sin límites, su **logit** $z_i$. Para volverla probabilidad se divide entre la temperatura $T$ y se aplica softmax:

$$p_i = \frac{e^{z_i/T}}{\sum_j e^{z_j/T}}$$

Con $T$ menor que 1, las diferencias se agrandan y gana casi siempre la favorita. Con $T$ mayor que 1 se encogen, y las opciones raras empiezan a salir. El orden no cambia nunca.

### Recortar la cola

Hay muchas letras muy improbables, y sumadas pesan. De vez en cuando sale una, y a partir de ahí el texto descarrila. Para evitarlo se quitan opciones antes del sorteo:

- **Top-k** conserva las $k$ más probables, siempre el mismo número.
- **Top-p** conserva las primeras que juntas suman $p$. Si el modelo está seguro deja una o dos; si duda, deja muchas.
- **Min-p** conserva las que llegan al menos a una fracción de la favorita.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/08-muestreo-oscuro.svg">
  <img alt="Tres pasos: las probabilidades del modelo; con temperatura 0,7 se concentran en las opciones altas; con top-k igual a 3 se descartan las demás y se reparte de nuevo la probabilidad. Al final se sortea una palabra." src="../../docs/diagramas/08-muestreo-claro.svg" width="640">
</picture>

<!-- laboratorio: generacion -->
**Laboratorio.** [Cambia la temperatura y los recortes](https://xfloki.github.io/ia-desde-dentro/modulos/08-generacion.html#laboratorio)
<!-- /laboratorio -->

## En el código

```bash
python modulos/08-generacion/muestreo.py
```

Todos los ajustes caben en la función `filtrar` de [`muestreo.py`](muestreo.py). El recorte por top-p son dos líneas:

```python
antes = np.cumsum(p[orden]) - p[orden]
vale[orden[antes >= top_p]] = False
```

La misma semilla, el mismo comienzo («Respondió Sancho») y distintos ajustes:

| Ajuste | Trozos repetidos | Lo que escribe |
|---|---|---|
| T = 0 | 45 % | …de la mano a la cabeza de la mano a la mano a la cabeza… |
| T = 0,7 | 2 % | …que se lo haré de ser otra mucho que había de hacer estado… |
| T = 1 | 0 % | …tan nos de contañía pienso y escogido aguardamente canar… |
| T = 1,6 | 0 % | …Muyos yo tan signacio. —, si así nombre, hubiese —dijo… |
| T = 1,6 y top-p 0,8 | 1 % | …tan nos en coronísimo con más lanza? / — Yo también pago… |

El recorte rescata en parte a la temperatura alta: vuelven a salir palabras reales.

Ojo al usarlo con modelos comerciales: algunos ya no aceptan estos ajustes y gestionan el muestreo por su cuenta. Mira la documentación del tuyo.

## Dónde falla

**Temperatura 0 no garantiza la misma respuesta.** En un servidor real, el orden en que se agrupan las peticiones cambia los redondeos y, de vez en cuando, la letra ganadora.

**La temperatura baja no vuelve veraz al modelo.** Lo vuelve más repetible. Si lo más probable es falso, lo dirá casi siempre.

**Un paso no se puede deshacer.** Si sale una letra desafortunada, el modelo tiene que seguir desde ahí. No hay borrador.

**Lo improbable no es lo creativo.** Subir la temperatura da sorpresa, y la mayoría de las sorpresas son ruido.

## Ejercicios

1. Añade una penalización por repetición: resta algo al logit de las letras que ya han salido en las últimas 20. ¿Desaparecen los bucles con T = 0?

   <details><summary>Pista</summary>

   Con letras sueltas penalizas también las vocales, que tienen que repetirse. Prueba a penalizar secuencias de cinco letras en vez de letras.

   </details>

2. Dibuja la entropía de cada paso al generar, es decir, cuánto duda en bits: 0 si está seguro, 1 si duda entre dos opciones iguales y 2 si duda entre cuatro. ¿En qué puntos duda más el modelo?

   <details><summary>Pista</summary>

   La función `entropia` ya está escrita. Mira lo que pasa al principio de cada palabra y compáralo con el final.

   </details>

3. Escribe una búsqueda en haz: conserva los cuatro textos con mayor probabilidad total en cada paso. ¿Es mejor el resultado?

   <details><summary>Pista</summary>

   Suma logaritmos en vez de multiplicar probabilidades. Verás que encuentra textos más probables y también más repetitivos.

   </details>

## Compruébalo

<!-- pregunta: final -->
**Con top-p = 0,8, ¿cuántas letras quedan en juego?**

- **A.** Siempre el 80 % del vocabulario
- **B.** Siempre 8
- **C.** Depende de lo seguro que esté el modelo

<details><summary>Respuesta</summary>

**C.** Se conservan las más probables hasta sumar 0,8. Después de «don Quijot» queda una. Al empezar una palabra pueden quedar diez.

</details>
<!-- /pregunta -->

## Para saber más

- [The Curious Case of Neural Text Degeneration](https://arxiv.org/abs/1904.09751) (Holtzman y otros, 2019). Presenta top-p y explica por qué lo más probable aburre.
- [Turning Up the Heat: Min-p Sampling](https://arxiv.org/abs/2407.01082) (Nguyen y otros, 2024). Un recorte pensado para temperaturas altas.
- [Why Language Models Hallucinate](https://arxiv.org/abs/2509.04664) (Kalai y otros, 2025). Por qué un modelo prefiere inventar a decir que no lo sabe.
