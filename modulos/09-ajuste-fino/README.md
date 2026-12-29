# 09 · Ajuste fino

¿Cómo se especializa un modelo sin entrenarlo desde cero? Se parte de lo que ya sabe y se le enseña un poco más, tocando lo mínimo.

Conviene haber leído antes [Generación de texto](../08-generacion/README.md).

## La idea

Tenemos un modelo que solo ha leído el Quijote. Si le pides que siga «Corta », escribe «la boca, y así como a lo más de aquello que había merced…». Le enseñamos nueve recetas de cocina en menos de un minuto y ahora escribe:

> Corta el calabacín, la berenjena, el pimiento y la cebolla en dados. Sofríe la cebolla en aceite de oliva.

Con nueve recetas nadie aprende castellano. Lo aprendió leyendo a Cervantes, y el ajuste solo cambió el tema. Eso es el **ajuste fino**: aprovechar un entrenamiento caro para muchos usos baratos.

<!-- pregunta: apuesta -->
**Después de aprender cocina, ¿cómo se le da el Quijote?**

- **A.** Igual que antes, porque lo nuevo se suma a lo viejo
- **B.** Peor
- **C.** Mejor, porque ha leído más

<details><summary>Respuesta</summary>

**B.** Su pérdida con el Quijote pasa de 1,40 a 3,25. Los pesos son los mismos para todo: al moverlos hacia la cocina se alejan de Cervantes. Se llama **olvido catastrófico**.

</details>
<!-- /pregunta -->

## Cómo funciona

### LoRA: añadir en lugar de cambiar

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/09-lora-oscuro.svg">
  <img alt="La entrada x pasa por la matriz congelada W y, en paralelo, por dos matrices pequeñas A y B entrenables de rango r. Las dos salidas se suman. Con d igual a 4096 y r igual a 8, W tiene 16,8 millones de números y A más B 65.536." src="../../docs/diagramas/09-lora-claro.svg" width="640">
</picture>

En vez de tocar la matriz $W$, se congela y se le suma una corrección hecha con dos matrices estrechas:

$$y = x\,W + s\;x\,A\,B$$

Si $W$ mide $d \times d$, entonces $A$ mide $d \times r$ y $B$ mide $r \times d$, con $r$ muy pequeño. El número $s$ regula cuánto pesa la corrección. $B$ empieza a cero, así que al principio el modelo se comporta exactamente igual.

La ventaja es práctica. La corrección ocupa muy poco, se entrena con mucha menos memoria y puedes tener veinte especialidades sobre un único modelo base. Y si solo usas una, sumas $s\,A\,B$ a $W$ y no cuesta nada al generar.

<!-- animacion: lora -->
<img alt="Una matriz grande de pesos queda congelada. A su lado, dos matrices estrechas se multiplican para formar una corrección del mismo tamaño que se suma a la original." src="../../docs/animaciones/gif/lora.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/09-ajuste-fino.html#animacion)
<!-- /animacion -->

### Aprender de preferencias

Para muchas cosas no hay una respuesta correcta que copiar, pero sí es fácil decir cuál de dos gusta más. Con eso trabaja **DPO**:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/09-dpo-oscuro.svg">
  <img alt="Cada ejemplo tiene una pregunta, una respuesta preferida y otra rechazada. El modelo que se entrena y una copia congelada de referencia puntúan ambas, y la pérdida DPO actualiza solo el modelo entrenado." src="../../docs/diagramas/09-dpo-claro.svg" width="640">
</picture>

$$L = -\log\,\sigma\Big(\beta\,\big[\Delta(\text{preferida}) - \Delta(\text{rechazada})\big]\Big)$$

Aquí $\Delta$ es cuánto ha subido la probabilidad (en logaritmo) de una respuesta respecto al modelo original, $\sigma$ es la función sigmoide y $\beta$ dice cuánto cuesta alejarse de ese original. Para convertir un modelo que continúa textos en un asistente se le enseñan primero ejemplos de buenas respuestas, y después se afina con preferencias como estas.

### ¿Ajustar, pedir o buscar?

| Necesitas… | Prueba primero |
|---|---|
| Que siga unas instrucciones o un formato | Un buen [prompt](../11-prompting/README.md) |
| Que conozca tus documentos, que cambian | [RAG](../13-rag/README.md) |
| Un tono o una tarea muy repetida, con cientos de ejemplos | Ajuste fino |
| Un modelo pequeño que imite a uno grande en una tarea | Destilación: ajuste fino con respuestas del grande, si su licencia lo permite |

## En el código

```bash
python modulos/09-ajuste-fino/lora.py
python modulos/09-ajuste-fino/dpo.py
```

LoRA es una capa que envuelve a otra ([`lora.py`](lora.py)):

```python
def __call__(self, x):
    return self.base(x) + x @ self.A @ self.B * self.escala
```

150 pasos con nueve recetas. La pérdida se mide con recetas que no ha visto:

| Modelo | Parámetros que se entrenan | Pérdida en recetas | Pérdida en el Quijote |
|---|---|---|---|
| Original | 0 | 2,64 | 1,40 |
| Ajuste completo | 356.256 (100 %) | 1,85 | 3,25 |
| LoRA, rango 4 | 18.432 (5 %) | 1,59 | 3,09 |

LoRA generaliza mejor aquí, probablemente porque tiene menos margen para memorizar nueve recetas. En su texto se nota que ha memorizado menos: «Corta el calabaza y córtala en deja reposar…». El ajuste completo, en cambio, recita frases enteras de las recetas.

<!-- laboratorio: lora -->
**Laboratorio.** [El mismo GPT, con y sin el adaptador de recetas, escribiendo a la vez](https://xfloki.github.io/ia-desde-dentro/modulos/09-ajuste-fino.html#laboratorio)
<!-- /laboratorio -->

El adaptador del laboratorio se entrena igual: rango 4 y 150 pasos con las nueve primeras recetas. Lo hace `herramientas/exportar_modelos.py lora`, en unos veinte segundos.

[`dpo.py`](dpo.py) parte de un modelo que imita a internet y usa 2.000 comparaciones entre parejas de respuestas:

| Tipo de respuesta | Antes | β = 2 | β = 0,5 |
|---|---|---|---|
| Correcta y breve | 15 % | 34 % | 80 % |
| Correcta pero interminable | 30 % | 38 % | 17 % |
| «No lo sé» cuando no lo sabe | 3 % | 4 % | 3 % |
| Invención dicha con seguridad | 40 % | 21 % | 1 % |
| Grosera | 12 % | 4 % | 0 % |

Para modelos reales se usan bibliotecas como PEFT y TRL, de Hugging Face, y una GPU.

## Dónde falla

**No sirve para meter datos.** Enseñarle hechos nuevos con ajuste fino funciona mal y [puede aumentar las invenciones](https://arxiv.org/abs/2405.05904). Para eso está la búsqueda.

**Aprende lo que premias, no lo que quieres.** Fíjate en la tabla de DPO: con β = 0,5 el «no lo sé» baja del 3 % al 2,5 %, aunque es una respuesta valorada. La probabilidad que gana la mejor sale de todas las demás. Si a la gente le gustan las respuestas largas y seguras, tendrás un modelo largo y seguro.

**LoRA también olvida.** En la literatura olvida menos que el ajuste completo, y a cambio aprende menos. Aquí la diferencia es pequeña, 3,09 frente a 3,25.

**Se envejece dos veces.** Cuando sale un modelo base mejor, tu ajuste no se traslada. Guarda los datos y la evaluación, que es lo que se reutiliza.

## Ejercicios

1. Prueba rangos de 1, 2, 8 y 32. ¿A partir de cuál LoRA empieza a recitar las recetas?

   <details><summary>Pista</summary>

   Compara la pérdida en las recetas de entrenamiento con la de las recetas de prueba. Cuando se separan, está memorizando.

   </details>

2. Reduce el olvido mezclando en cada lote mitad recetas y mitad Quijote. ¿Cuánto aprende y cuánto olvida ahora?

   <details><summary>Pista</summary>

   Se llama repaso. Tienes que concatenar dos llamadas a `lote`, una con cada texto.

   </details>

3. En DPO, invierte el 20 % de las comparaciones, como si la gente se equivocara. ¿Qué β resiste mejor?

   <details><summary>Pista</summary>

   Con etiquetas ruidosas conviene no alejarse mucho del punto de partida.

   </details>

## Para saber más

- [LoRA: Low-Rank Adaptation of Large Language Models](https://arxiv.org/abs/2106.09685) (Hu y otros, 2021). El método de este módulo.
- [Training language models to follow instructions with human feedback](https://arxiv.org/abs/2203.02155) (Ouyang y otros, 2022). Cómo se pasó de GPT-3 a un asistente.
- [Direct Preference Optimization](https://arxiv.org/abs/2305.18290) (Rafailov y otros, 2023). Preferencias sin modelo de recompensa aparte.
- [LoRA Learns Less and Forgets Less](https://arxiv.org/abs/2405.09673) (Biderman y otros, 2024). La comparación cuidadosa entre ambos.
