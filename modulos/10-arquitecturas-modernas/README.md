# 10 · Arquitecturas modernas

¿Qué ha cambiado desde el primer transformer? El esqueleto, casi nada. Las piezas, casi todas, y casi siempre por el mismo motivo: que quepa más texto y cueste menos.

Conviene haber leído antes [Transformer](../07-transformer/README.md).

## La idea

Un modelo con 32 cabezas de atención conversa sobre un documento de 100.000 tokens. Solo para recordar lo que ha leído, sin contar sus pesos, necesita 52 GB de memoria (32 capas, 32 cabezas de 128 números y 16 bits por número). No cabe en una tarjeta gráfica normal, y es una sola conversación.

De problemas así salen las mejoras de los últimos años. Ninguna cambia la idea de fondo: cada una ataca un coste concreto.

<!-- pregunta: apuesta -->
**Un modelo tiene cuatro veces más parámetros que otro. ¿Puede costar casi lo mismo ejecutarlo?**

- **A.** No, el coste depende de los parámetros
- **B.** Sí, si solo usa una parte en cada token
- **C.** Sí, pero entonces no es mejor

<details><summary>Respuesta</summary>

**B.** Es la mezcla de expertos. En el ejemplo de abajo, 156 parámetros de los que solo se usan 45 reducen el error más de cinco veces respecto a una red de 37.

</details>
<!-- /pregunta -->

## Cómo funciona

### RoPE: la posición es un giro

El GPT del módulo 7 suma un vector distinto por posición, y si el texto es más largo de lo previsto, no hay vector para él. **RoPE** gira las consultas y las claves un ángulo proporcional a su posición. Al compararlas, lo que cuenta es la diferencia de ángulos, es decir, la distancia:

$$\langle R_i\,q,\; R_j\,k\rangle = \langle q,\; R_{j-i}\,k\rangle$$

Aquí $R_i$ es el giro que toca a la posición $i$, $q$ una consulta y $k$ una clave. Dos palabras separadas por cuatro posiciones se relacionan igual al principio que en la página cien. Eso no basta para leer textos mucho más largos que los del entrenamiento: suele hacer falta ajustar los giros.

### GQA: compartir la memoria

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/10-atencion-agrupada-oscuro.svg">
  <img alt="Comparación con ocho cabezas de consulta. En la atención multicabeza hay ocho pares K y V; en la agrupada, GQA, dos; en la de una sola consulta, MQA, uno. La caché ocupa 8, 2 y 1 partes respectivamente." src="../../docs/diagramas/10-atencion-agrupada-claro.svg" width="640">
</picture>

Al generar se guardan las claves y los valores de todo lo leído. La **atención agrupada** hace que varias cabezas de consulta compartan claves y valores. Con 8 grupos en lugar de 32 cabezas se necesita cuatro veces menos memoria, con muy poca pérdida de calidad.

### MoE: muchos expertos, pocos trabajando

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/10-mezcla-de-expertos-oscuro.svg">
  <img alt="Un token entra en un enrutador que elige dos de cuatro expertos, con pesos 0,7 y 0,3. La salida es la suma ponderada de los dos; el resto no se calcula." src="../../docs/diagramas/10-mezcla-de-expertos-claro.svg" width="640">
</picture>

La red densa de cada bloque se sustituye por varias, y un **enrutador** decide cuáles trabajan con cada token. El modelo sabe más sin calcular más. A cambio hay que tener todos los expertos en memoria y vigilar que el enrutador no se los mande todos al mismo.

<!-- animacion: mezcla-expertos -->
<img alt="Cinco tokens llegan a un repartidor que puntúa cuatro redes expertas. Cada token se envía solo a las mejores y sus respuestas se combinan." src="../../docs/animaciones/gif/mezcla-expertos.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/10-arquitecturas-modernas.html#animacion)
<!-- /animacion -->

### SSM: memoria de tamaño fijo

Los **modelos de espacio de estados**, como Mamba, vuelven a la recurrencia del [módulo 3](../03-arquitecturas-clasicas/README.md), pero lineal:

$$h_t = a\,h_{t-1} + b\,x_t \qquad y_t = c\,h_t$$

Que sea lineal permite calcularla de dos formas: paso a paso al generar, con memoria constante, o de golpe como una convolución al entrenar. El programa comprueba que ambas dan lo mismo. Mamba añade que $b$, $c$ y el ritmo de olvido dependan de lo que se lee.

### Lo que se lleva ahora

Muchos modelos recientes son **híbridos**: varias capas baratas, lineales, por cada capa de atención completa. Las capas baratas leen mucho y las completas buscan con precisión. También se ve atención con ventana deslizante, atención dispersa y transformers que repiten las mismas capas en bucle.

## En el código

```bash
python modulos/10-arquitecturas-modernas/modernas.py
```

Todo RoPE cabe en una función de [`modernas.py`](modernas.py):

```python
angulo = pos[..., None] * base ** (-np.arange(0, d, 2) / d)
c, s = np.cos(angulo), np.sin(angulo)
a, b = x[..., 0::2], x[..., 1::2]
y[..., 0::2], y[..., 1::2] = a * c - b * s, a * s + b * c
```

La afinidad entre las posiciones 3 y 7 es +1,618. Entre la 103 y la 107, también. Entre la 3 y la 57 es otra.

| Memoria para 100.000 tokens (32 capas) | GB |
|---|---|
| Una clave y un valor por cabeza (32) | 52,4 |
| Agrupada (8) | 13,1 |
| Una sola para todas | 1,6 |

<!-- laboratorio: memoria-kv -->
**Laboratorio.** [Llena una GPU de 80 GB y cuenta cuántas conversaciones caben](https://xfloki.github.io/ia-desde-dentro/modulos/10-arquitecturas-modernas.html#laboratorio)
<!-- /laboratorio -->

El laboratorio usa la misma cuenta con la forma publicada de Llama 3: 32 capas, 32 cabezas y 8 grupos de clave y valor en el modelo de 8.000 millones de parámetros, y 80 capas, 64 cabezas y 8 grupos en el de 70.000 millones. No cuenta la memoria de trabajo de cada paso, así que en la práctica caben algunas menos.

| Función con cuatro comportamientos | Parámetros | Activos | Error |
|---|---|---|---|
| Red densa | 37 | 37 | 0,171 |
| Mezcla de cuatro expertos | 156 | 45 | 0,032 |

Mira qué experto se elige a lo largo del eje: `2222222222222222 1111111111111111 1 0000…`. Se han repartido el terreno solos, y uno de los cuatro se ha quedado sin trabajo. Ocurre también a gran escala.

## Dónde falla

**La ventana larga no es atención larga.** Que quepan 100.000 tokens no significa que los use bien. En muchos modelos, lo que está en medio se recuerda peor que lo del principio y lo del final.

**El MoE ahorra cálculo, no memoria.** Los expertos parados también tienen que estar cargados.

**La memoria fija olvida.** Un estado de tamaño constante no puede contener un texto de longitud arbitraria. Por eso los modelos puramente recurrentes sufren cuando hay que copiar un dato exacto de muy atrás, y triunfan los híbridos.

**Las comparaciones engañan.** Un modelo nuevo suele cambiar a la vez arquitectura, datos y receta. Es difícil saber cuál de las tres lo hizo mejor.

## Ejercicios

1. Sustituye las posiciones aprendidas del [módulo 7](../07-transformer/README.md) por RoPE. ¿Cuántos parámetros ahorras?

   <details><summary>Pista</summary>

   Se gira `q` y `k` dentro de `AutoAtencion`, no el embedding. Con el motor `minia` tendrás que escribir el giro con operaciones de `Tensor`.

   </details>

2. Quita el término de reparto del MoE (`+ reparto.mean() * 0.05`). ¿Cuántos expertos sobreviven?

   <details><summary>Pista</summary>

   Prueba varias semillas. Cuando un experto se adelanta un poco recibe más ejemplos, mejora más y recibe todavía más.

   </details>

3. ¿Cuánto tiempo recuerda un SSM? Pon `a = 0.9` y mira cuánto queda de una entrada tras 50 pasos. ¿Y con 0,99?

   <details><summary>Pista</summary>

   Queda `a ** 50`. El valor de `a` decide la duración de la memoria, y por eso se usan muchos distintos a la vez.

   </details>

## Para saber más

- [RoFormer: Enhanced Transformer with Rotary Position Embedding](https://arxiv.org/abs/2104.09864) (Su y otros, 2021). RoPE.
- [GQA](https://arxiv.org/abs/2305.13245) (Ainslie y otros, 2023). La atención agrupada.
- [Outrageously Large Neural Networks](https://arxiv.org/abs/1701.06538) (Shazeer y otros, 2017). La mezcla de expertos moderna.
- [Mamba](https://arxiv.org/abs/2312.00752) (Gu y Dao, 2023). El modelo de espacio de estados que devolvió la recurrencia al debate.
