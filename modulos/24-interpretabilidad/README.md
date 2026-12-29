# 24 · Interpretabilidad

¿Qué está pasando ahí dentro? No hay que adivinarlo. Tenemos todos los números, y se puede abrir el modelo, apagar piezas y mirar qué se rompe.

Conviene haber leído antes [Transformer](../07-transformer/README.md).

## La idea

Un programa normal se entiende leyendo su código. En una red el código son miles de millones de números que nadie escribió. Pero tenemos una ventaja que no tiene quien estudia un cerebro: podemos leer cualquier parte en cualquier momento, cambiarla y repetir el experimento.

Aquí abrimos el GPT del Quijote. Le damos «el caballero de la Triste Figura» y miramos qué letra propondría si lo parásemos después de cada bloque.

<!-- pregunta: apuesta -->
**El modelo tiene 12 cabezas de atención, 4 por bloque. Las apagas de una en una. ¿Cuáles hacen más daño al faltar?**

- **A.** Las del último bloque, que están junto a la salida
- **B.** Las del primero
- **C.** Todas por igual

<details><summary>Respuesta</summary>

**B.** Apagar una del primer bloque empeora la pérdida entre 0,6 y 1,5. Las de los otros dos bloques, menos de 0,06. Todo lo demás se construye sobre lo que hace el primero.

</details>
<!-- /pregunta -->

## Cómo funciona

### La lente de logits

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/24-lente-de-logits-oscuro.svg">
  <img alt="El texto el caballero andan pasa por cuatro capas. Tras cada una se aplica la misma capa de salida y se lee la letra más probable: espacio, d, t y t. La probabilidad de t sube del 4 al 81 por ciento. Valores de ejemplo." src="../../docs/diagramas/24-lente-de-logits-claro.svg" width="640">
</picture>

Entre bloque y bloque circula un vector al que cada pieza va sumando. Si lo pasas por la capa de salida antes de tiempo, ves lo que el modelo diría **ya**. Es como mirar los borradores.

### Ablación: apagar y medir

Que una cabeza mire mucho a un sitio no prueba que importe. Para saberlo se apaga y se mide cuánto empeora. Es un experimento, no una impresión.

<!-- laboratorio: cabezas -->
**Laboratorio.** [Apaga cabezas de un GPT y mira qué se rompe](https://xfloki.github.io/ia-desde-dentro/modulos/24-interpretabilidad.html#laboratorio)
<!-- /laboratorio -->

### Cabezas de inducción

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/24-cabeza-de-induccion-oscuro.svg">
  <img alt="Secuencia K, 7, M, 2, K. En la segunda K, la cabeza busca dónde apareció antes K, mira al símbolo que la siguió, el 7, y lo propone como siguiente." src="../../docs/diagramas/24-cabeza-de-induccion-claro.svg" width="640">
</picture>

<!-- animacion: induccion -->
<img alt="En una secuencia de símbolos, una primera capa anota junto a cada uno cuál lo precedía. La segunda busca la nota que coincide con el símbolo actual y copia el símbolo que la lleva." src="../../docs/animaciones/gif/induccion.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/24-interpretabilidad.html#animacion)
<!-- /animacion -->

Un modelo puede aprender algo de la propia conversación, sin entrenarse. El mecanismo más sencillo que lo permite son dos piezas encadenadas: la primera anota junto a cada letra cuál la precedía, y la segunda busca dónde apareció antes la letra actual y copia la que vino después. Con una sola capa no se puede montar este mecanismo, aunque sí aprovechar pistas parciales.

### Superposición: más ideas que neuronas

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/24-superposicion-oscuro.svg">
  <img alt="Dos planos con dos neuronas como ejes. Con rasgos frecuentes solo caben dos, en ángulo recto y sin mezclarse. Con rasgos raros caben cinco, repartidos en un pentágono, a cambio de algo de interferencia." src="../../docs/diagramas/24-superposicion-claro.svg" width="640">
</picture>

Lo cómodo sería que cada neurona significara una cosa. Casi nunca pasa. Si hay 20 conceptos que rara vez coinciden y solo 5 números para guardarlos, compensa apretarlos en direcciones que se estorban un poco. Por eso una neurona se activa con cosas que no tienen nada que ver.

Para deshacer la mezcla se entrena un **autoencoder disperso**: una capa mucho más ancha, obligada a usar pocas casillas a la vez. Muchas casillas corresponden a algo reconocible, y otras no.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/24-autoencoder-disperso-oscuro.svg">
  <img alt="Seis activaciones mezcladas de un modelo pasan por un codificador a una capa más ancha de dieciséis casillas, de las que solo dos se encienden, y un decodificador las reconstruye. Cada casilla encendida se puede estudiar como un rasgo." src="../../docs/diagramas/24-autoencoder-disperso-claro.svg" width="640">
</picture>

## En el código

```bash
python modulos/24-interpretabilidad/por_dentro.py
python modulos/24-interpretabilidad/induccion.py      # algo menos de un minuto
python modulos/24-interpretabilidad/superposicion.py
```

La lente de [`por_dentro.py`](por_dentro.py) reutiliza la salida del propio modelo:

```python
for bloque in modelo.bloques:
    x = bloque(x)
    capas.append(modelo.cabeza(modelo.norma(x)).softmax().datos)
```

Las letras que ya acierta en cada punto (el guion bajo es un espacio y el punto, un fallo):

```text
siguiente letra   l _ c a b a l l e r o _ d e _ l a _ T r i s t e _ F i g u r a
solo embeddings   · · · · b · · · · · · · · · · · · · · · i · · · · · · g · · ·
tras el bloque 1  · _ c · b · · l e r · · d e _ · · · · r · · · · · · i · · · a
tras el bloque 2  · _ c · · · l l e r o _ · e _ l a · · r i s t · · · i g · · a
tras el bloque 3  · _ c a b · l l e r o _ · e _ l a _ T r i s t e _ F i g u r a
```

En texto que no ha visto, el acierto va subiendo: 5 %, 29 %, 40 % y 56 %.

Al apagar cabezas, la más importante es la tercera del primer bloque. Dedica el 79 % de su atención a la letra inmediatamente anterior, y sin ella la pérdida sube 1,5. Con cada bloque se mira más lejos: 2 letras de media en el primero y más de 6 en el último.

[`induccion.py`](induccion.py) entrena con secuencias al azar que se repiten. Acierto en la parte repetida, a lo largo del entrenamiento:

| Capas | Empieza | | | | | Acaba |
|---|---|---|---|---|---|---|
| 1 | 4 % | 23 % | 29 % | 32 % | 35 % | 39 % |
| 2 | 5 % | 82 % | 81 % | 100 % | 100 % | 99 % |

[`superposicion.py`](superposicion.py) mete 20 rasgos en 5 dimensiones:

| Cada rasgo falta el… | Rasgos que guarda | Interferencia |
|---|---|---|
| 0 % de las veces | 5 | 0,01 |
| 90 % | 12 | 0,09 |
| 99 % | 19 | 0,40 |

Para modelos reales se usan TransformerLens, nnsight o SAELens.

## Dónde falla

**Es fácil contarse un cuento.** Ves una casilla que se activa con nombres de ciudades y la llamas «ciudades». Quizá se activa con mayúsculas. Busca siempre el ejemplo que te desmienta.

**La lente engaña en las primeras capas.** Supone que el vector intermedio ya habla el idioma de la salida, y al principio no tiene por qué.

**Apagar no es lo mismo que no haber estado.** Las demás piezas esperaban a la que falta. Parte del daño es de la sorpresa, no de la función perdida.

**Lo que se entiende es poco.** En un modelo grande se han descrito circuitos concretos, no el conjunto. Y para dirigir su comportamiento, a veces un simple prompt gana a las técnicas internas.

## Ejercicios

1. Apaga dos cabezas del tercer bloque a la vez. ¿El daño es la suma de los dos?

   <details><summary>Pista</summary>

   Si es mayor que la suma, se estaban cubriendo la una a la otra. Puedes anidar dos `with Apagada(...)`.

   </details>

2. Pasa la lente por una frase que no sea del Quijote. ¿En qué bloque se decide ahora cada letra?

   <details><summary>Pista</summary>

   Usa solo letras que estén en su vocabulario: `codificar` se salta las que no conoce.

   </details>

3. En `induccion.py`, fija la longitud de la secuencia repetida a 8. ¿Le basta ahora con una capa?

   <details><summary>Pista</summary>

   Si la copia está siempre a la misma distancia, no hace falta buscar por contenido. Basta con mirar ocho posiciones atrás.

   </details>

## Para saber más

- [In-context Learning and Induction Heads](https://arxiv.org/abs/2209.11895) (Olsson y otros, 2022). El mecanismo de copia, de lo pequeño a lo grande.
- [Toy Models of Superposition](https://arxiv.org/abs/2209.10652) (Elhage y otros, 2022). El experimento de `superposicion.py`.
- [Sparse Autoencoders Find Highly Interpretable Features](https://arxiv.org/abs/2309.08600) (Cunningham y otros, 2023). Cómo deshacer la mezcla.
- [AxBench](https://arxiv.org/abs/2501.17148) (Wu y otros, 2025). Una comparación que baja los humos.
