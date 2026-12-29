# 20 · Evaluación

¿Cómo sabes si un cambio ha mejorado algo? Midiendo con casos fijos, calculando cuánto baila la medida y desconfiando de quien pone las notas.

Conviene haber leído antes [Aprender de datos](../01-aprender-de-datos/README.md).

## La idea

Cambias el prompt de tu asistente, pruebas tres preguntas, salen mejor y lo publicas. Al día siguiente hay quejas: mejoró en esas tres y empeoró en otras cuarenta que no miraste.

Evaluar es tener preparada una lista de casos con su respuesta esperada y pasarla entera en cada cambio. Parece poco. Es, casi siempre, lo que separa un prototipo de un producto.

<!-- pregunta: apuesta -->
**El sistema A acierta el 71 % y el B el 76 %, los dos con las mismas 200 preguntas. ¿Es mejor el B?**

- **A.** Sí, por cinco puntos
- **B.** Con esos datos no se puede afirmar
- **C.** No, son iguales

<details><summary>Respuesta</summary>

**B.** La diferencia real podría estar entre −1,5 y +12 puntos. Hay que decir «no lo sé» y conseguir más casos. Con 2.000, el intervalo es de +2,4 a +6,4 y ya se puede afirmar.

</details>
<!-- /pregunta -->

## Cómo funciona

### Elegir qué se mide

Un detector de fraude que diga siempre «no hay fraude» acierta el 99 % si solo hay un 1 % de casos. La **exactitud** engaña cuando una clase es rara. Hay que mirar dos cosas:

$$\text{precisión} = \frac{\text{fraudes detectados}}{\text{alarmas}} \qquad \text{cobertura} = \frac{\text{fraudes detectados}}{\text{fraudes que había}}$$

Casi nunca puedes tener las dos al máximo. Cuál importa más depende de lo que cueste cada error.

### Cuánto baila el número

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/20-intervalos-oscuro.svg">
  <img alt="Intervalos de confianza del 95 por ciento (Wilson) para una tasa de acierto del 80 por ciento con 20, 100 y 1000 ejemplos. Cuantos más ejemplos, más estrecho es el intervalo." src="../../docs/diagramas/20-intervalos-claro.svg" width="640">
</picture>

Con otras 100 preguntas del mismo tipo, el resultado habría sido otro. El **bootstrap** lo estima sin fórmulas: vuelve a sortear tus casos miles de veces, con repetición, y mira entre qué valores se mueve la media.

<!-- animacion: evaluacion -->
<img alt="Dos modelos responden al mismo examen. Se repite el examen con preguntas sorteadas y la diferencia de notas forma un histograma que dice si la ventaja es real." src="../../docs/animaciones/gif/evaluacion.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/20-evaluacion.html#animacion)
<!-- /animacion -->

<!-- laboratorio: evaluacion -->
**Laboratorio.** [Averigua si una mejora es real o ha sido suerte](https://xfloki.github.io/ia-desde-dentro/modulos/20-evaluacion.html#laboratorio)
<!-- /laboratorio -->

### Comparar con las mismas preguntas

Si haces a los dos sistemas las **mismas** preguntas y restas caso a caso, desaparece el ruido de que unas preguntas sean más difíciles que otras. Es gratis y, si los dos suelen fallar en las mismas preguntas, equivale a tener muchos más datos.

### Un modelo como juez

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/20-juez-llm-oscuro.svg">
  <img alt="Dos respuestas A y B se presentan al juez en los dos órdenes. Si gana la misma en ambos, el veredicto vale; si cambia, se cuenta como empate." src="../../docs/diagramas/20-juez-llm-claro.svg" width="640">
</picture>

Para textos libres no hay respuesta exacta, y a menudo se pide a otro modelo que ponga nota. Funciona, con dos cautelas: los jueces automáticos tienden a preferir la respuesta que leen primero y la más larga. Hay que preguntar en los dos órdenes y comprobar contra personas.

Para eso último, el porcentaje de acuerdo engaña. Si el 85 % de las respuestas son buenas, un juez que aprueba todo coincide el 85 % de las veces. La **kappa** de Cohen descuenta el acuerdo que saldría por azar:

$$\kappa = \frac{p_{\text{observado}} - p_{\text{azar}}}{1 - p_{\text{azar}}}$$

Vale 1 si coincide siempre, 0 si coincide lo mismo que por azar, y es negativa si coincide menos.

## En el código

```bash
python modulos/20-evaluacion/evaluacion.py
```

El bootstrap entero son cuatro líneas ([`evaluacion.py`](evaluacion.py)):

```python
medias = valores[rng.integers(0, len(valores), (n, len(valores)))].mean(1)
cola = (1 - confianza) / 2
return tuple(float(q) for q in np.quantile(medias, [cola, 1 - cola]))
```

**La exactitud engaña.** Con un 1 % de fraude:

| Detector | Exactitud | Precisión | Cobertura |
|---|---|---|---|
| Decir siempre «no» | 99,0 % | 0 % | 0 % |
| Uno que funciona | 97,8 % | 27 % | 73 % |

**Emparejar multiplica los datos.** Frecuencia con la que se detecta una mejora real del 76 % al 80 %:

| Preguntas | Las mismas para ambos | Distintas para cada uno |
|---|---|---|
| 200 | 42 % | 14 % |
| 500 | 83 % | 35 % |
| 1.000 | 99 % | 55 % |

**El juez tiene manías.** Dos sistemas de calidad idéntica, uno de ellos más hablador. Lo justo sería el 50 %:

| Cómo se pregunta | Gana A |
|---|---|
| A siempre primero | 60 % |
| Alternando el orden | 44 % |
| Alternando y con la misma longitud | 49 % |

**El juez que aprueba todo** coincide con las personas el 84 % de las veces, con kappa 0. Uno cuidadoso coincide el 95 %, con kappa 0,84.

**El examen filtrado.** Un modelo que se sabe de memoria parte de las preguntas saca un 67 %. Con las mismas preguntas reformuladas, un 50 %.

Estos experimentos usan sistemas y jueces simulados, para poder conocer la verdad. Herramientas como promptfoo, Inspect o Ragas ayudan a organizar evaluaciones reales, pero empezar con un archivo JSON y un bucle es perfectamente digno.

## Dónde falla

**Los exámenes públicos caducan.** En cuanto una prueba se hace famosa, sus respuestas acaban en los datos de entrenamiento. OpenAI dejó de publicar resultados de SWE-bench Verified en 2026 por eso y porque muchos de los problemas que auditó tenían fallos.

**Lo que se mide se optimiza.** Si premias respuestas cortas, serán cortas. Lleva siempre alguna medida que tire en sentido contrario.

**La media esconde.** Un 90 % global puede ser un 98 % en español y un 40 % en catalán. Separa los resultados por grupos.

**En un agente, acertar una vez no basta.** Si resuelve la tarea en tres de cada cuatro intentos, la probabilidad de que lo haga ocho veces seguidas es del 10 %.

## Ejercicios

1. ¿Cuántas preguntas necesitas para detectar una mejora de un solo punto, del 80 % al 81 %?

   <details><summary>Pista</summary>

   Adapta `detectar_mejora`. Los casos necesarios crecen con el cuadrado: para una diferencia cuatro veces menor hacen falta unas dieciséis veces más.

   </details>

2. Escribe 20 casos para algo que uses de verdad. Incluye cinco en los que la respuesta correcta sea «no lo sé».

   <details><summary>Pista</summary>

   Los mejores casos salen de fallos reales. Apúntalos en el momento en que ocurren.

   </details>

3. Añade al juez un tercer sesgo: prefiere las respuestas que se parecen a las suyas. ¿Lo arregla alternar el orden?

   <details><summary>Pista</summary>

   Alternar solo cancela los sesgos de posición. Para este necesitas un juez de otra familia, o personas.

   </details>

## Para saber más

- [Judging LLM-as-a-judge](https://arxiv.org/abs/2306.05685) (Zheng y otros, 2023). Mide los sesgos de los jueces automáticos.
- [Adding Error Bars to Evals](https://arxiv.org/abs/2411.00640) (Miller, 2024). La estadística de este módulo, aplicada a modelos de lenguaje.
- [Who Validates the Validators?](https://arxiv.org/abs/2404.12272) (Shankar y otros, 2024). Cómo alinear al juez con las personas.
- [τ-bench](https://arxiv.org/abs/2406.12045) (Yao y otros, 2024). Agentes que tienen que acertar siempre, no alguna vez.
