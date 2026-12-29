# 07 · Transformer

¿Qué hace falta para que un GPT funcione de principio a fin? Las piezas de los módulos anteriores, dos trucos para poder apilarlas y mucho texto.

Conviene haber leído antes [Atención](../06-atencion/README.md).

## La idea

Este módulo entrena un GPT de verdad. Es diminuto, con 356.256 parámetros, y solo ha leído el Quijote, pero su arquitectura es la misma familia que la de los grandes modelos. Al empezar escribe letras al azar. Un cuarto de hora después escribe esto:

> En un lugar de la Mancha, a quien salar pendencia y menester que fuese la señora de la ley mejor y determinación que sus vistasentes sobre lo que yo hubiera mejor…

No dice nada, y a la vez ha aprendido muchísimo. Nadie le explicó qué es una palabra, una coma ni un verbo. Solo se le pidió, millones de veces, que adivinara la letra siguiente.

<!-- pregunta: apuesta -->
**¿Qué parte del transformer combina la información de unas posiciones con otras?**

- **A.** Todas un poco
- **B.** Solo la atención
- **C.** La red densa que hay en cada bloque

<details><summary>Respuesta</summary>

**B.** La atención es el único sitio donde las posiciones se comunican. La red densa trabaja con cada posición por separado, como si las demás no existieran. Un bloque es eso: primero hablar, luego pensar.

</details>
<!-- /pregunta -->

## Cómo funciona

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/07-transformer-oscuro.svg">
  <img alt="De abajo arriba: tokens, embedding con posición, N bloques con normalización, atención con máscara causal, suma residual, normalización, red densa y suma residual; al final, normalización, capa lineal y softmax que dan la probabilidad del siguiente token." src="../../docs/diagramas/07-transformer-claro.svg" width="640">
</picture>

De abajo arriba:

1. **Embedding.** Cada letra se cambia por su vector, y se le suma otro que indica la posición, porque la atención no sabe de orden.
2. **Bloque**, repetido tres veces aquí y decenas de veces en un modelo grande:
   - La **atención** con máscara causal trae información de las posiciones anteriores.
   - La **red densa** transforma cada posición por su cuenta. Ahí está la mayoría de los parámetros.
3. **Salida.** Una capa lineal da una puntuación a cada letra del vocabulario y el softmax la convierte en probabilidad.

En una fórmula, cada bloque hace

$$x \leftarrow x + \text{Atención}(\text{norma}(x)) \qquad x \leftarrow x + \text{MLP}(\text{norma}(x))$$

<!-- animacion: transformer -->
<img alt="Cuatro palabras bajan en columnas por un bloque de transformer: se convierten en vectores, se mezclan en la atención, pasan por la red neuronal y cada una predice la palabra siguiente." src="../../docs/animaciones/gif/transformer.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/07-transformer.html#animacion)
<!-- /animacion -->

### Los dos trucos que permiten apilar

**La suma residual** es el $x +$ de la fórmula. Cada pieza no sustituye lo que había, le añade una corrección. Así el gradiente tiene un camino directo desde la salida hasta la primera capa.

**La normalización** reescala cada vector a un tamaño parecido antes de entrar en cada pieza. Sin ella, los números crecen o se apagan al pasar por muchas capas. Aquí se usa RMSNorm, la variante sencilla que llevan muchos modelos actuales.

### Un ejemplo vale por muchos

Con una ventana de 96 letras no se aprende una predicción, sino 96: la segunda letra a partir de la primera, la tercera a partir de las dos primeras, y así hasta el final. La máscara causal garantiza que ninguna hace trampa.

<!-- laboratorio: gpt -->
**Laboratorio.** [Mira dentro del GPT del Quijote](https://xfloki.github.io/ia-desde-dentro/modulos/07-transformer.html#laboratorio)
<!-- /laboratorio -->

## En el código

```bash
python modulos/07-transformer/transformer.py
```

La versión corta tarda un par de minutos y solo da para chapurrear: la pérdida se queda en 1,95 y casi ninguna palabra existe. Para llegar al modelo del curso hacen falta unos 16 minutos con `--pasos 5000 --d 96 --capas 3 --contexto 96`. Los pesos ya entrenados están en `datos/gpt-quijote.npz`, y los usan los módulos 8, 9, 11, 21 y 24, el laboratorio de arriba y la portada de la web.

Un bloque entero es esto ([`transformer.py`](transformer.py)):

```python
def __call__(self, x: Tensor) -> Tensor:
    x = x + self.atencion(self.norma1(x))
    return x + self.baja(self.sube(self.norma2(x)).relu())
```

La pérdida mide la sorpresa: cuánto le extraña la letra que de verdad venía. Así baja en texto que no ha visto:

| Momento | Pérdida | Equivale a dudar entre |
|---|---|---|
| Sin entrenar | 4,33 | 76 letras, todas |
| Versión corta (600 pasos, 2 capas) | 1,95 | unas 7 letras |
| Final (5.000 pasos, 16 minutos de CPU) | 1,40 | unas 4 letras |

La última columna es $e^{\text{pérdida}}$ y se llama **perplejidad**. En producción se usa PyTorch o JAX, con GPU, pero las piezas son estas mismas.

## Dónde falla

**Suena bien y no dice nada.** Con 600 KB de texto y 96 letras de memoria aprende ortografía y ritmo, no argumento. Un modelo grande difiere en escala, y la escala cambia mucho lo que sabe hacer. Lo mide el [módulo 26](../26-preentrenamiento-y-escala/README.md).

**Tiene la memoria que tiene.** Lo que quede a más de 96 letras no existe para él. En los modelos grandes el límite es mucho mayor, pero sigue habiendo límite.

**Aprende a continuar, no a responder.** Un modelo recién preentrenado ante una pregunta puede escribir otra pregunta. Para que conteste hay que [ajustarlo](../09-ajuste-fino/README.md).

**Empieza a memorizar.** Al final, la pérdida de entrenamiento está en 1,10 y la de prueba en 1,40. Con más pasos esa distancia crece.

## Ejercicios

1. Quita las sumas residuales del bloque y entrena 600 pasos. Haz lo mismo quitando la normalización. ¿Cuál se nota más?

   <details><summary>Pista</summary>

   Sin sumas residuales, ni dos capas aprenden: la pérdida se queda en 2,9 en lugar de 1,9 y el texto son letras al azar. Sin normalización apenas cambia con dos capas. Prueba con seis.

   </details>

2. Elimina la máscara causal. La pérdida cae casi a cero. ¿Por qué el texto generado es peor?

   <details><summary>Pista</summary>

   Al entrenar puede copiar la letra que tiene que adivinar. Al generar esa letra no existe todavía.

   </details>

3. Usa la misma matriz para el embedding de entrada y para la capa de salida. ¿Cuántos parámetros ahorras?

   <details><summary>Pista</summary>

   La capa de salida pasaría a ser `x @ self.tokens.transponer(1, 0)`. Con un vocabulario de 76 letras es poco; con uno de 100.000 tokens es una barbaridad.

   </details>

## Para saber más

- [Attention Is All You Need](https://arxiv.org/abs/1706.03762) (Vaswani y otros, 2017). El transformer original, pensado para traducir.
- [Language Models are Few-Shot Learners](https://arxiv.org/abs/2005.14165) (Brown y otros, 2020). GPT-3 y lo que cambia al escalar.
- [Deep Residual Learning for Image Recognition](https://arxiv.org/abs/1512.03385) (He y otros, 2015). El origen de la suma residual.
