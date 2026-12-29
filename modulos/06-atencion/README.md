# 06 · Atención

¿Cómo decide una palabra a cuáles de las demás mirar? Hace una pregunta, compara con lo que ofrece cada una y mezcla las respuestas en proporción al parecido.

Conviene haber leído antes [Embeddings](../05-embeddings/README.md).

## La idea

«El caballero dejó la lanza junto al árbol porque **pesaba** mucho.» ¿Qué pesaba? Para entender «pesaba» hay que mirar atrás, a «lanza». No a la palabra de al lado, ni a todas por igual: a esa.

La **atención** es un buscador dentro de la red. Cada palabra lanza una consulta, cada palabra ofrece una clave, y donde consulta y clave se parecen, se recoge el valor. Es como un diccionario de Python, con una diferencia: si la clave no coincide del todo, devuelve una mezcla de las que más se acercan.

<!-- pregunta: apuesta -->
**Tarea: lees «c4 a7 f1 b2 e0» y te preguntan por la «a». Un modelo sin atención, que solo puede hacer la media de lo que ha leído, ¿cuánto acierta? Al azar sería un 12,5 %.**

- **A.** Lo mismo que al azar
- **B.** Un 36 %
- **C.** Casi siempre

<details><summary>Respuesta</summary>

**B.** Con la media sabe qué números han salido, y eso ya descarta varios, pero no sabe cuál iba con la «a». Al añadir una sola capa de atención pasa al 100 %.

</details>
<!-- /pregunta -->

## Cómo funciona

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/06-atencion-qkv-oscuro.svg">
  <img alt="Los tokens X se proyectan en consultas Q, claves K y valores V. Q por K traspuesta se divide entre la raíz de d, se aplica la máscara causal y softmax para obtener los pesos, que multiplican a V y dan la salida." src="../../docs/diagramas/06-atencion-qkv-claro.svg" width="640">
</picture>

A partir de cada vector se calculan otros tres, con tres matrices que se aprenden:

- La **consulta** $Q$: lo que esta posición está buscando.
- La **clave** $K$: cómo se anuncia cada posición.
- El **valor** $V$: lo que entrega si la eligen.

Y todo junto cabe en una línea:

$$\text{Atención}(Q, K, V) = \text{softmax}\left(\frac{Q\,K^\top}{\sqrt{d}}\right) V$$

De dentro hacia fuera: $Q K^\top$ mide el parecido de cada consulta con cada clave. Se divide entre $\sqrt{d}$, donde $d$ es el tamaño de las claves. El **softmax** convierte cada fila en porcentajes que suman 1. Y con ellos se hace una media ponderada de los valores.

<!-- animacion: atencion -->
<img alt="La consulta de una palabra se compara con la clave de las anteriores, las puntuaciones se convierten en porcentajes y con ellos se mezclan los valores. Al final se ve la matriz de atención completa." src="../../docs/animaciones/gif/atencion.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/06-atencion.html#animacion)
<!-- /animacion -->

<!-- laboratorio: atencion -->
**Laboratorio.** [Arrastra la consulta y mira cómo cambian los pesos](https://xfloki.github.io/ia-desde-dentro/modulos/06-atencion.html#laboratorio)
<!-- /laboratorio -->

### Por qué se divide entre √d

Al multiplicar vectores largos salen números grandes, y un softmax con números grandes pone casi todo el peso en una sola opción. Entonces el gradiente desaparece y deja de aprender. Con la división, el peso máximo apenas depende del tamaño. Con vectores al azar:

| Dimensión | Peso máximo sin dividir | Dividiendo |
|---|---|---|
| 4 | 0,49 | 0,31 |
| 64 | 0,86 | 0,32 |
| 1.024 | 0,96 | 0,32 |

### No mirar al futuro

Un modelo que aprende a predecir la palabra siguiente no puede verla. La **máscara causal** tapa todo lo que queda a la derecha poniendo $-\infty$ antes del softmax.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/06-mascara-causal-oscuro.svg">
  <img alt="Matriz de pesos de atención para el gato negro duerme. Las celdas por encima de la diagonal están tapadas. Cada fila suma uno. Los pesos son un ejemplo." src="../../docs/diagramas/06-mascara-causal-claro.svg" width="640">
</picture>

### Varias cabezas

En lugar de una atención grande se hacen varias pequeñas en paralelo. Cada **cabeza** puede fijarse en algo distinto: una en la letra anterior, otra en el sujeto, otra en la última coma. En el [módulo 24](../24-interpretabilidad/README.md) se apagan una a una para ver qué hacía cada cual.

## En el código

```bash
python modulos/06-atencion/atencion.py
```

La función completa, sin entrenamiento, son seis líneas de NumPy ([`atencion.py`](atencion.py)):

```python
def atencion(Q, K, V, mascara=None):
    afinidad = Q @ K.swapaxes(-1, -2) / np.sqrt(Q.shape[-1])
    if mascara is not None:
        afinidad = np.where(mascara, afinidad, -np.inf)
    pesos = softmax(afinidad)
    return pesos @ V, pesos
```

El diccionario blando se ve en un ejemplo. Las claves son animal (10), comida (20) y lugar (30). Al consultar «animal» devuelve 10. Al consultar «mitad comida, mitad lugar» devuelve 25.

Después el programa entrena un modelo para la tarea de los pares:

| Modelo | Acierto | Mira la posición correcta |
|---|---|---|
| Media simple | 36 % | no puede elegir |
| Una capa de atención | 100 % | 100 % |

Nadie le dijo dónde mirar. Lo descubrió porque era la única forma de bajar la pérdida.

## Dónde falla

**El coste crece con el cuadrado.** Cada palabra se compara con todas: el doble de texto, cuatro veces más comparaciones. En [Arquitecturas modernas](../10-arquitecturas-modernas/README.md) y en [Inferencia](../21-inferencia/README.md) se ven los trucos para llevarlo mejor.

**No sabe de orden.** Si barajas las palabras, la atención sin máscara da las mismas salidas, barajadas. Hay que añadir la posición aparte.

**Los pesos no son una explicación.** Que una palabra reciba mucho peso no prueba que haya causado la respuesta. Para eso hay que intervenir: quitarla y ver qué cambia.

**Siempre elige algo.** El softmax reparte el 100 % aunque ninguna clave encaje. No existe el «no he encontrado nada», salvo que el modelo aprenda a mandar el peso sobrante a una posición que no aporta nada. Muchos modelos lo hacen con el primer token.

## Ejercicios

1. Haz que la tarea de los pares tenga letras repetidas y que la respuesta correcta sea la última aparición. ¿Le basta con una capa?

   <details><summary>Pista</summary>

   Las claves no llevan ninguna información de posición. Suma un vector de posición a cada una y vuelve a probar.

   </details>

2. Quita la división entre √d en `Buscador` y sube `d` a 256. Compara cuántos pasos tarda en aprender.

   <details><summary>Pista</summary>

   Es la línea `* d**-0.5`. Imprime la pérdida cada 50 pasos: el efecto se nota sobre todo al principio.

   </details>

3. Convierte la función `atencion` en una de varias cabezas sin usar bucles.

   <details><summary>Pista</summary>

   Cambia la forma de `(T, d)` a `(T, h, d/h)`, lleva el eje de las cabezas delante y la multiplicación de matrices hará las `h` atenciones a la vez. Así lo hace el [módulo 07](../07-transformer/README.md).

   </details>

## Para saber más

- [Neural Machine Translation by Jointly Learning to Align and Translate](https://arxiv.org/abs/1409.0473) (Bahdanau y otros, 2014). La atención nació para traducir.
- [Attention Is All You Need](https://arxiv.org/abs/1706.03762) (Vaswani y otros, 2017). La versión de este módulo, y el transformer entero.
- [Attention is not Explanation](https://arxiv.org/abs/1902.10186) (Jain y Wallace, 2019). Por qué hay que tener cuidado con los mapas de atención.
