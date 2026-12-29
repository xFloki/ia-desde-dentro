# 21 · Inferencia eficiente

¿Dónde se va el tiempo al generar, y cómo se recupera? Casi todo se va en repetir trabajo y en mover memoria. Las dos cosas tienen arreglo.

Conviene haber leído antes [Transformer](../07-transformer/README.md) y [Generación de texto](../08-generacion/README.md).

## La idea

Para escribir la letra número 100, el modelo mira las 99 anteriores. Para la 101, mira 100, de las que 99 son las mismas de antes. Si no guarda nada, está releyendo el texto entero en cada letra.

Entrenar un modelo se hace una vez. Usarlo, millones. Por eso buena parte del ingenio de los últimos años está aquí: conseguir **el mismo texto**, letra por letra, en una fracción del tiempo.

<!-- pregunta: apuesta -->
**Un modelo pequeño escribe un borrador y el grande lo corrige. ¿Cómo queda el texto respecto al del grande solo?**

- **A.** Peor, a cambio de velocidad
- **B.** Idéntico
- **C.** Mejor, porque son dos

<details><summary>Respuesta</summary>

**B.** Idéntico, si se elige siempre la letra más probable. El grande comprueba cada letra y descarta la primera que él no habría elegido. Si además hay sorteo, el texto puede ser otro, pero las probabilidades son exactamente las del grande. En la prueba de abajo hacen falta 22 pasadas en vez de 76 para el mismo texto exacto.

</details>
<!-- /pregunta -->

## Cómo funciona

Una respuesta tiene dos fases. Primero el modelo lee todo el prompt de golpe (*prefill*), lo que determina cuánto tarda en salir la primera palabra. Después genera de una en una (*decodificación*), lo que marca el ritmo. Cada truco mejora una de las dos.

### Caché KV

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/21-cache-kv-oscuro.svg">
  <img alt="Al generar cuatro tokens sin caché se recalculan todos los anteriores en cada paso, diez cálculos. Con caché solo se calcula el nuevo, cuatro cálculos, y el resto se lee de memoria." src="../../docs/diagramas/21-cache-kv-claro.svg" width="640">
</picture>

Las claves y los valores de la atención no cambian para lo ya leído. Se guardan, y en cada paso solo se calcula lo nuevo. A cambio ocupa memoria, y con contextos largos puede ocupar más que el propio modelo.

<!-- animacion: cache-kv -->
<img alt="Una escalera de casillas muestra el trabajo de generar cada token. Sin caché se recalcula todo en cada paso; con caché solo se calcula la casilla nueva." src="../../docs/animaciones/gif/cache-kv.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/21-inferencia.html#animacion)
<!-- /animacion -->

### Reutilizar el principio

Si dos peticiones empiezan igual, la caché de esa parte sirve para ambas. Es lo que venden los proveedores como *prompt caching*. La condición es estricta: el principio tiene que ser **idéntico**. Por eso conviene poner primero las instrucciones y los documentos, y la fecha o el nombre del usuario al final.

### Cuantizar

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/21-cuantizacion-oscuro.svg">
  <img alt="Cuatro pesos reales entre menos uno y uno se redondean a la rejilla de siete niveles de 3 bits simétrica. Cada uno se guarda como un entero, y el error es la distancia al escalón." src="../../docs/diagramas/21-cuantizacion-claro.svg" width="640">
</picture>

Un peso suele guardarse en 16 bits. Redondeándolo a 8 o a 4 ocupa la mitad o la cuarta parte, y además va más rápido, porque el cuello de botella suele ser leer la memoria y no calcular.

<!-- laboratorio: memoria -->
**Laboratorio.** [Calcula si un modelo cabe en tu equipo](https://xfloki.github.io/ia-desde-dentro/modulos/21-inferencia.html#laboratorio)
<!-- /laboratorio -->

### Decodificación especulativa

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/21-decodificacion-especulativa-oscuro.svg">
  <img alt="El modelo pequeño propone cuatro tokens: se, sentó, en, un. El grande los verifica en una sola pasada, acepta los tres primeros, rechaza el cuarto y lo sustituye por la. Se avanzan cuatro tokens con una pasada del grande." src="../../docs/diagramas/21-decodificacion-especulativa-claro.svg" width="640">
</picture>

Un modelo pequeño propone varias letras. El grande las comprueba **todas en una sola pasada**, que le cuesta casi lo mismo que una. Se aceptan hasta el primer fallo.

Cuando además hay sorteo, comprobar no es tan simple. Se acepta la propuesta $x$ con probabilidad

$$\min\left(1, \frac{p(x)}{q(x)}\right)$$

donde $p$ es la probabilidad que le da el modelo grande y $q$ la del pequeño. Si se rechaza, se sortea entre lo que falta, $\max(p - q, 0)$, reescalado para que sume 1, y se descarta el resto del borrador. Así el resultado sigue exactamente la distribución del grande.

### Muchas peticiones a la vez

Un servidor atiende a mucha gente. Agrupar las peticiones aprovecha la GPU, y el **batching continuo** no espera a que acabe el grupo: en cuanto termina una respuesta, entra otra en su hueco.

## En el código

```bash
python modulos/21-inferencia/inferencia.py
```

Todo con el GPT del Quijote ([`inferencia.py`](inferencia.py)). El núcleo de la caché son dos concatenaciones:

```python
if self.K[i] is not None:
    k = np.concatenate([self.K[i], k], 1)
    v = np.concatenate([self.V[i], v], 1)
```

| Versión | Tiempo por letra | Texto |
|---|---|---|
| Sin caché | 1,48 ms | …no se le había de descar en el cura… |
| Con caché | 0,46 ms | el mismo |

Los tiempos cambian según el equipo. La proporción crece con la longitud del texto.

| Bits por peso | Tamaño | Pérdida en texto nuevo |
|---|---|---|
| 32 | 1.392 KB | 1,406 |
| 8 | 348 KB | 1,406 |
| 4 | 174 KB | 1,528 |
| 3 | 130 KB | 2,221 |
| 2 | 87 KB | 5,849 |

Con 8 bits no se nota. Con 4 se nota un poco, y por debajo se rompe. Los métodos buenos de verdad, como GPTQ o AWQ, aguantan mejor los 4 bits que este redondeo simple.

Para generar 76 letras con un borrador que solo mira las cuatro últimas:

| Letras propuestas | Pasadas del grande | ¿Mismo texto? |
|---|---|---|
| 0 | 76 | referencia |
| 2 | 30 | sí |
| 4 | 22 | sí |
| 6 | 20 | sí |

Y la comprobación del sorteo. El modelo grande quiere las proporciones 0,50 · 0,30 · 0,15 · 0,05. Si se acepta siempre el borrador salen 0,29 · 0,30 · 0,10 · 0,30, que son las del pequeño. Con la regla exacta salen 0,51 · 0,30 · 0,15 · 0,05.

Para servir modelos se usan vLLM o SGLang en GPU, y llama.cpp u Ollama en un ordenador normal.

## Dónde falla

**La memoria manda.** El límite de usuarios simultáneos no suele ser el cálculo, sino cuántas cachés caben.

**El principio que cambia un poco.** Una fecha con segundos en la primera línea invalida toda la caché de prefijo. Es un fallo muy común, y muy caro.

**El borrador malo estorba.** Si el pequeño casi nunca acierta, pagas sus propuestas para nada. La ganancia depende de lo previsible que sea el texto.

**Media frente a cola.** Que la respuesta media tarde un segundo no consuela a quien espera diez. Mide también el percentil 95.

## Ejercicios

1. Cuantiza por tensor (una sola escala por matriz) en vez de por columna. ¿Cuánto empeora con 4 bits?

   <details><summary>Pista</summary>

   En `cuantizar`, cambia `np.abs(W).max(0, keepdims=True)` por `np.abs(W).max()`. Un solo valor extremo estropea la escala de todos.

   </details>

2. Mide el tiempo por letra con textos de 10, 40 y 90 letras, con y sin caché. ¿Qué forma tiene cada curva?

   <details><summary>Pista</summary>

   Sin caché, el trabajo de cada letra crece con la longitud. Con caché crece mucho menos.

   </details>

3. Usa un borrador de dos letras y otro de seis. ¿Cuál da más letras por pasada?

   <details><summary>Pista</summary>

   Con más contexto acierta más cuando conoce la secuencia, pero hay muchas que no ha visto nunca. Una mezcla de ambos funciona mejor que cualquiera de los dos.

   </details>

## Para saber más

- [Efficient Memory Management for LLM Serving with PagedAttention](https://arxiv.org/abs/2309.06180) (Kwon y otros, 2023). La idea detrás de vLLM.
- [Fast Inference from Transformers via Speculative Decoding](https://arxiv.org/abs/2211.17192) (Leviathan y otros, 2022). Con la demostración de que el resultado es exacto.
- [GPTQ](https://arxiv.org/abs/2210.17323) (Frantar y otros, 2022) y [AWQ](https://arxiv.org/abs/2306.00978) (Lin y otros, 2023). Cuantizar a 4 bits sin destrozar el modelo.
