# 04 · Tokenización

¿En qué trozos lee un modelo de lenguaje, y por qué el español suele costarle más? No lee letras ni palabras: lee **tokens**, trozos frecuentes que se aprenden contando.

## La idea

Un modelo solo maneja números, así que hay que convertir el texto en una lista de ellos. Si usas letras, la lista es larguísima. Si usas palabras, el vocabulario es infinito y el primer apellido raro te deja sin código.

El punto medio es usar trozos. «Mancha» sale tanto en el Quijote que merece un trozo propio. «Hidalgo» se parte en `hi`, `d`, `al` y `go`. Y cualquier cosa, por rara que sea, se puede escribir con los 256 bytes básicos.

<!-- pregunta: apuesta -->
**Un tokenizador aprende con el Quijote. ¿Cuál de estas dos frases le cuesta más tokens? «El caballero llegó a la venta» o «The knight arrived at the inn»**

- **A.** Más o menos lo mismo, porque miden casi igual
- **B.** La inglesa, por mucho
- **C.** La española, porque tiene tildes

<details><summary>Respuesta</summary>

**B.** Son 7 tokens frente a 19. El tokenizador ahorra en lo que ha visto mucho. Los modelos comerciales se entrenan sobre todo con texto en inglés, así que a nosotros suele tocarnos la parte cara.

</details>
<!-- /pregunta -->

## Cómo funciona

El método más usado se llama **BPE** (*byte pair encoding*) y se cuenta en una frase: busca la pareja de trozos vecinos más frecuente, conviértela en un trozo nuevo y repite.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/04-fusiones-bpe-oscuro.svg">
  <img alt="Ejemplo con el texto casa cama capa. Primero se une c con a, que aparece tres veces, y sale ca. Después se une a con el espacio, que aparece dos veces. El vocabulario crece con cada fusión." src="../../docs/diagramas/04-fusiones-bpe-claro.svg" width="640">
</picture>

<!-- animacion: tokenizacion -->
<img alt="Seis palabras separadas en letras. En cada vuelta se unen las dos fichas vecinas que más se repiten, y con las reglas aprendidas se parte una palabra nueva." src="../../docs/animaciones/gif/tokenizacion.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/04-tokenizacion.html#animacion)
<!-- /animacion -->

1. Se empieza con los 256 bytes como vocabulario.
2. Se cuentan todas las parejas de trozos vecinos en el corpus.
3. La ganadora se convierte en un token nuevo.
4. Se vuelve al paso 2 hasta tener el tamaño de vocabulario deseado.

Para tokenizar un texto nuevo se aplican las mismas fusiones **en el mismo orden** en que se aprendieron. Deshacerlo es trivial: cada token sabe qué bytes representa.

Partir de bytes, y no de letras, garantiza que ningún texto se quede fuera. A cambio, los caracteres que no son ASCII ocupan varios: la «í» suele ocupar dos bytes, y la mayoría de los emojis, cuatro o más.

<!-- laboratorio: tokenizador -->
**Laboratorio.** [Trocea cualquier frase](https://xfloki.github.io/ia-desde-dentro/modulos/04-tokenizacion.html#laboratorio)
<!-- /laboratorio -->

## En el código

```bash
python modulos/04-tokenizacion/bpe.py
```

El corazón de [`bpe.py`](bpe.py) es el bucle que codifica una palabra:

```python
while len(ids) > 1:
    # aplicar siempre la fusión que se aprendió antes
    par = min(zip(ids, ids[1:]), key=lambda q: self.fusiones.get(q, 1 << 30))
    if par not in self.fusiones:
        break
    ids = fusionar(ids, par, self.fusiones[par])
```

Con más fusiones, menos tokens para el mismo texto:

| Fusiones | Tokens para 20.000 letras | Bytes por token | «…de la Mancha vivía un hidalgo» |
|---|---|---|---|
| 0 | 20.454 | 1,00 | byte a byte |
| 50 | 12.917 | 1,58 | `de` `la` `M` `an` `c` `h` `a` `v` `i` `v` `í` `a`… |
| 200 | 9.516 | 2,15 | `de` `la` `M` `an` `ch` `a` `vi` `v` `ía`… |
| 800 | 6.923 | 2,95 | `de` `la` `Mancha` `vi` `v` `ía` `un` `hi` `d` `al` `go` |

Las primeras fusiones que aprende son `d` con espacio delante, `ue`, `e` con espacio delante… y pronto aparece `que`. Con el tokenizador de 800 fusiones, estas frases cuestan:

| Texto | Tokens |
|---|---|
| El caballero llegó a la venta | 7 |
| The knight arrived at the inn | 19 |
| 騎士は宿屋に着いた | 27 |
| `def f(x): return x**2` | 16 |

Para trabajar de verdad se usa el tokenizador que trae cada modelo (con `tokenizers` de Hugging Face o el recuento de tokens de cada API). Nunca se mezclan: el token 1.234 de un modelo no significa nada en otro.

## Dónde falla

**El modelo no ve letras.** Preguntarle cuántas erres hay en «ferrocarril» es preguntarle por algo que recibió troceado. Puede haberlo aprendido, pero no lo está mirando.

**Los números se parten mal.** Según el tokenizador, 1234 puede ser `12` y `34`, o `1` y `234`. Por eso algunos modelos trocean las cifras de una en una o de tres en tres.

**El precio depende del idioma.** Las API cobran por token y el contexto se mide en tokens. El mismo contenido ocupa más en los idiomas con poca presencia en el corpus.

**Un vocabulario congelado envejece.** Las palabras nuevas se pueden escribir, pero en trozos cada vez más pequeños.

## Ejercicios

1. Entrena el tokenizador con un texto en inglés y repite la tabla de idiomas. ¿Se da la vuelta?

   <details><summary>Pista</summary>

   Cualquier libro del Proyecto Gutenberg sirve. Mantén las mismas 800 fusiones para que la comparación sea justa.

   </details>

2. Escribe una función que cuente cuántos tokens distintos se usan de verdad al codificar el Quijote entero.

   <details><summary>Pista</summary>

   Muchos tokens intermedios quedan huérfanos: `Manch` solo existió para llegar a `Mancha`.

   </details>

3. El modelo de este curso usa letras sueltas en vez de BPE. ¿Qué gana y qué pierde?

   <details><summary>Pista</summary>

   Con 76 letras el vocabulario es minúsculo y la última capa también. Pero cada paso avanza una sola letra, y en 96 posiciones de contexto caben muchas menos palabras.

   </details>

## Para saber más

- [Neural Machine Translation of Rare Words with Subword Units](https://arxiv.org/abs/1508.07909) (Sennrich y otros, 2015). El artículo que llevó BPE al procesamiento del lenguaje, para traducir. Los modelos de lenguaje lo adoptaron después.
- [SentencePiece](https://arxiv.org/abs/1808.06226) (Kudo y Richardson, 2018). Tokenizar sin suponer que los espacios separan palabras.
- [Byte Latent Transformer](https://arxiv.org/abs/2412.09871) (Pagnoni y otros, 2024). Cómo podría ser un modelo sin tokenizador.
