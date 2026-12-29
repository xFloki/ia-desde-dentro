# 18 · Modelos multimodales

¿Cómo comparten espacio una foto y su descripción? Entrenando dos redes para que lo que va junto caiga en el mismo sitio.

Conviene haber leído antes [Embeddings](../05-embeddings/README.md) y [Atención](../06-atencion/README.md).

## La idea

Tienes diez mil fotos sin etiquetar y quieres las que muestran «un triángulo amarillo». Un clasificador normal no sirve: solo conoce las categorías con las que lo entrenaron.

Pero si una red convierte imágenes en vectores, otra convierte frases en vectores, y las dos se entrenan para que cada foto quede cerca de su descripción, buscar es medir distancias. Y clasificar también: escribes las categorías como frases y miras cuál queda más cerca. Aunque te las acabes de inventar.

<!-- pregunta: apuesta -->
**El modelo ha visto cruces verdes y círculos rojos, pero ninguna cruz roja. ¿La reconoce?**

- **A.** Sí, porque ya conoce el rojo y las cruces
- **B.** A veces
- **C.** Nunca

<details><summary>Respuesta</summary>

**B.** Con las combinaciones que sí vio acierta el 99 %. Con las nuevas depende de la suerte: al entrenarlo seis veces, cambiando solo el azar inicial, acierta desde menos del 50 % hasta más del 85 %. Reconoce bien por separado el color y la forma, y aun así no siempre los junta en algo nuevo.

</details>
<!-- /pregunta -->

## Cómo funciona

### CLIP: el mismo mapa para imágenes y textos

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/18-clip-oscuro.svg">
  <img alt="Cuatro imágenes y cuatro textos pasan por codificadores separados. Una matriz compara todos con todos: el entrenamiento sube los valores de la diagonal, que son las parejas correctas, y baja el resto." src="../../docs/diagramas/18-clip-claro.svg" width="640">
</picture>

En cada paso entran $N$ parejas de imagen y texto. Se calcula el parecido de todas con todas, que es una tabla de $N \times N$. Las parejas verdaderas están en la diagonal, y la pérdida pide que ganen en su fila y en su columna:

$$L = \tfrac{1}{2}\big[\text{EC}(e^{s}\,I\,T^\top) + \text{EC}(e^{s}\,T\,I^\top)\big]$$

Aquí $I$ y $T$ son las matrices con los vectores de las imágenes y de los textos, EC es la entropía cruzada con la diagonal como respuesta correcta y $s$ una escala que también se aprende. Nadie tiene que etiquetar a mano: internet está llena de fotos con un texto al lado, aunque muchos sean malos y haya que filtrarlos.

<!-- animacion: clip -->
<img alt="Cuatro imágenes y cuatro frases se convierten en vectores. Una tabla compara todas con todas y, al entrenar, los parecidos altos se quedan en la diagonal. Después se clasifica una imagen nueva." src="../../docs/animaciones/gif/clip.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/18-multimodal.html#animacion)
<!-- /animacion -->

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/18-zero-shot-oscuro.svg">
  <img alt="Una imagen de un perro se codifica y se compara con tres frases: una foto de un gato, de un perro y de un coche. La similitud mayor es la de perro y esa es la clase elegida. Valores de ejemplo." src="../../docs/diagramas/18-zero-shot-claro.svg" width="640">
</picture>

### Una imagen dentro de un modelo de lenguaje

CLIP compara, pero no conversa. Para que un modelo de lenguaje «vea», hay que darle la imagen en su idioma, que son los tokens:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/18-imagen-en-un-llm-oscuro.svg">
  <img alt="Una imagen se corta en nueve parches. Un codificador visual y una proyección los convierten en tokens que se colocan junto a los tokens de la pregunta. El LLM lee la secuencia completa y responde." src="../../docs/diagramas/18-imagen-en-un-llm-claro.svg" width="640">
</picture>

1. La imagen se corta en **parches** cuadrados, como un mosaico.
2. Un codificador visual convierte cada parche en un vector.
3. Un **proyector** adapta esos vectores al tamaño que usa el modelo de lenguaje.
4. Se colocan en la secuencia junto a los tokens de la pregunta. A partir de ahí es atención normal.

## En el código

```bash
python modulos/18-multimodal/clip.py
python modulos/18-multimodal/parches.py
```

La pérdida de CLIP son tres líneas ([`clip.py`](clip.py)):

```python
s = self.imagen(imagenes) @ self.frase(frases).transponer(1, 0) * self.log_escala.exp()
y = np.arange(len(frases))
return (entropia_cruzada(s, y) + entropia_cruzada(s.transponer(1, 0), y)) * 0.5
```

Con dibujos de 10×10 píxeles, eligiendo entre 16 descripciones (al azar, un 6 %):

| Prueba | Acierto |
|---|---|
| Combinaciones vistas al entrenar | 99 % |
| Combinaciones nuevas | 45 % |
| Combinaciones nuevas, media de seis entrenamientos | alrededor del 70 % (de menos del 50 % a más del 85 %) |
| Solo el color | 96 % |
| Solo la forma | 97 % |

La segunda fila sola habría engañado: es el peor de los seis entrenamientos. Cuando un resultado cambia tanto con la semilla, una cifra suelta no dice nada.

<!-- laboratorio: clip -->
**Laboratorio.** [Pinta una figura y mira qué frase queda más cerca](https://xfloki.github.io/ia-desde-dentro/modulos/18-multimodal.html#laboratorio)
<!-- /laboratorio -->

El laboratorio usa precisamente ese modelo, el de la segunda fila: con las combinaciones que no vio acierta menos de la mitad de las veces. Pinta las tres (una cruz roja, un círculo azul y un triángulo verde) y mira cuáles se le escapan.

[`parches.py`](parches.py) construye un modelo mínimo que responde preguntas sobre imágenes y enseña el recorrido:

```text
imagen (2, 10, 10, 3) -> parches (2, 4, 75) -> tokens visuales (2, 4, 32) -> con la pregunta (2, 5, 32)
```

Acierta el color el 100 % de las veces y la forma el 97 %, con la misma imagen y distinta pregunta. También calcula por qué las fotos grandes salen caras, con parches de 14×14:

| Imagen | Tokens |
|---|---|
| 224×224 | 256 |
| 448×448 | 1.024 |
| 1344×1344 | 9.216 |

Una foto grande puede ocupar más contexto que un capítulo de un libro. Por eso muchos modelos reducen o agrupan los parches.

Para trabajar de verdad hay CLIP y SigLIP ya entrenados en `open_clip` y en `transformers`, que funcionan en un portátil.

## Dónde falla

**Junta mal lo que conoce por separado.** «Un perro persigue a un gato» y «un gato persigue a un perro» le parecen casi iguales. Entiende qué cosas hay, y peor cómo se relacionan.

**Lee los carteles.** Si pegas a una manzana un papel que dice «iPod», un modelo como CLIP puede creerse el papel. Con modelos que actúan, un texto dentro de una imagen es una vía de [ataque](../22-seguridad/README.md).

**Los detalles pequeños desaparecen.** Un número diminuto en una factura puede ocupar menos que un parche. Recorta y amplía antes de preguntar.

**Ve lo que espera ver.** Si preguntas «¿de qué color es el paraguas?» y no hay paraguas, es fácil que conteste un color.

## Ejercicios

1. Añade más formas y colores manteniendo fuera las mismas tres combinaciones. ¿Mejora con las nuevas?

   <details><summary>Pista</summary>

   Con más variedad, memorizar parejas deja de compensar y sale más a cuenta aprender color y forma por separado.

   </details>

2. Sustituye la entropía cruzada por la pérdida sigmoide de SigLIP: cada celda de la tabla es una pregunta de sí o no.

   <details><summary>Pista</summary>

   Es `-log(sigmoide(z * (s + b)))`, con `z` igual a 1 en la diagonal y a −1 fuera. Necesita un sesgo `b` que empiece negativo, porque casi todas las celdas son «no».

   </details>

3. En `parches.py`, imprime a qué parche mira la pregunta «¿forma?». ¿Tiene sentido?

   <details><summary>Pista</summary>

   La variable `pesos` ya lo contiene. El color se puede leer en un solo parche. La forma, no.

   </details>

## Para saber más

- [Learning Transferable Visual Models From Natural Language Supervision](https://arxiv.org/abs/2103.00020) (Radford y otros, 2021). CLIP.
- [An Image is Worth 16x16 Words](https://arxiv.org/abs/2010.11929) (Dosovitskiy y otros, 2020). Los parches y el transformer de visión.
- [Visual Instruction Tuning](https://arxiv.org/abs/2304.08485) (Liu y otros, 2023). LLaVA, el puente sencillo entre un codificador visual y un modelo de lenguaje.
- [Sigmoid Loss for Language Image Pre-Training](https://arxiv.org/abs/2303.15343) (Zhai y otros, 2023). SigLIP.
