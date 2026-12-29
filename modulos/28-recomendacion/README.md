# 28 · Sistemas de recomendación

¿Cómo sabe una web qué película te va a gustar, si nunca has hablado con ella? Porque has dejado pistas, y porque hay gente que se parece a ti.

Conviene haber leído antes [Embeddings](../05-embeddings/README.md) y [Búsqueda vectorial](../12-busqueda-vectorial/README.md).

## La idea

Imagina una tabla con una fila por persona y una columna por película. En cada casilla, la nota que le puso. Casi todas están vacías: aquí se conoce el 8 %, y en un servicio grande suele ser menos del 1 %. Recomendar es adivinar los huecos y enseñar los mejores.

El truco es que la tabla no es arbitraria. Si a ti y a otra persona os han gustado las mismas diez películas, la undécima que le gustó a ella es buena apuesta para ti. No hace falta saber de qué trata.

<!-- pregunta: apuesta -->
**Tres estrategias para elegir diez películas para cada persona. ¿Cuál acierta menos?**

- **A.** Enseñar a todo el mundo las más vistas
- **B.** Enseñar a todo el mundo las que tienen mejor nota media
- **C.** Buscar películas parecidas a las que ya puntuó

<details><summary>Respuesta</summary>

**A.** Las más vistas aciertan 2,3 de cada 10. Es el doble que elegir al azar, porque lo bueno suele hacerse más famoso, pero pierde contra las de mejor nota, 3,0, y las parecidas, 3,3. Aun así, con datos reales es un rival serio y hay que probarlo siempre.

</details>
<!-- /pregunta -->

## Cómo funciona

### Factorizar la tabla

Cada persona recibe un vector y cada película también. La nota que se espera es su producto, más dos correcciones, porque hay gente exigente y películas buenas para todos:

$$\hat{r}_{ui} = \mu + b_u + b_i + p_u \cdot q_i$$

$\mu$ es la nota media, $b_u$ la manía de la persona, $b_i$ la fama de la película y $p_u$ y $q_i$ sus vectores. Se empieza con vectores al azar. Cada nota conocida tira un poco de los dos hasta que su producto se parece a ella. Al terminar, el producto existe también donde no había nota.

Nadie dice qué significa cada número. A veces se puede leer uno como «cuánta acción hay», y otras veces no.

<!-- animacion: factorizacion -->
<img alt="Una tabla de personas por películas con huecos. Cada persona y cada película tienen dos números, y su producto rellena los huecos. El error en las notas conocidas corrige los números hasta que se recomienda el hueco con la nota más alta." src="../../docs/animaciones/gif/factorizacion.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/28-recomendacion.html#animacion)
<!-- /animacion -->

<!-- laboratorio: recomendador -->
**Laboratorio.** [Puntúa unas películas y mira dónde te coloca](https://xfloki.github.io/ia-desde-dentro/modulos/28-recomendacion.html#laboratorio)
<!-- /laboratorio -->

### Dos torres y una segunda fase

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/28-dos-torres-oscuro.svg">
  <img alt="La torre de la persona convierte su historial y la edad de su cuenta en un vector. La torre del artículo hace lo mismo con su texto y su categoría. El producto de los dos vectores elige unos cientos de candidatos entre todo el catálogo, y un modelo más preciso los ordena para mostrar diez." src="../../docs/diagramas/28-dos-torres-claro.svg" width="640">
</picture>

Con millones de artículos no se puede puntuar todo en cada visita. Se hace en dos fases, igual que en el [RAG avanzado](../14-rag-avanzado/README.md): primero una búsqueda vectorial saca unos cientos de candidatos y después un modelo más caro los ordena.

Los vectores ya no salen solo de una tabla. Los calcula una red a partir de lo que se sabe: tu historial por un lado, el texto y la categoría del artículo por otro. Así un artículo nuevo tiene un vector útil desde el primer minuto.

### De estrellas a clics

Casi nadie pone notas. Lo que hay son señales implícitas: qué has visto, cuánto rato, qué has comprado. Falta la otra mitad, porque **que no hayas pulsado algo no significa que no te guste**. Puede que no lo vieras. Por eso los sistemas actuales rara vez adivinan notas: aprenden a poner lo que elegiste por encima de lo que no, o a predecir la probabilidad de que pulses.

### Hacia dónde va

Un historial es una secuencia, y predecir lo siguiente es lo que hace un [GPT](../07-transformer/README.md). Los sistemas **generativos** dan a cada artículo un código de varias piezas y un transformer escribe el código del próximo. Ya funcionan en empresas grandes, casi siempre junto a las dos fases de siempre.

## En el código

```bash
python modulos/28-recomendacion/recomendar.py
```

Una pasada de aprendizaje, en [`recomendar.py`](recomendar.py):

```python
error = r[x] - (self.media + self.bu[a] + self.bi[b] + (p * q).sum(1))
np.add.at(self.P, a, self.ritmo * (error[:, None] * q - self.freno * p))
np.add.at(self.Q, b, self.ritmo * (error[:, None] * p - self.freno * q))
```

El mundo es inventado: 500 personas y 300 películas con gustos que conocemos. Eso permite medir algo que en la realidad no se puede, si lo recomendado está entre las 30 que más le gustarían a cada una.

| | Error en la nota | Aciertos de 10 | Catálogo que se enseña |
|---|---|---|---|
| Diez al azar | | 1,1 | 100 % |
| Las más vistas | | 2,3 | 10 % |
| Las de mejor nota media | 0,85 | 3,0 | 7 % |
| Películas parecidas | 0,80 | 3,3 | 95 % |
| Factores, 2 números | 0,78 | 3,6 | 21 % |
| Factores, 8 números | 0,75 | 4,8 | 41 % |
| **Factores, 64 números** | **0,73** | **5,3** | 52 % |
| Factores, 64 números y sin freno | 0,83 | 3,8 | 58 % |

Compara «factores, 2 números» con la última fila. La última adivina peor las notas y, sin embargo, su lista es mejor. **Acertar notas y ordenar bien no son lo mismo**, y lo que la gente ve es la lista.

Compara también las dos últimas. Tienen el mismo tamaño, y lo único que cambia es el **freno**, que tira de los vectores hacia cero. Sin él hay [sobreajuste](../01-aprender-de-datos/README.md): se memorizan las notas en vez de los gustos. El problema no era tener 64 números, sino dejarlos sueltos.

## Dónde falla

**Arranque en frío.** Una película que nadie ha visto no tiene notas, así que tampoco vector. La salida es deducirlo de su ficha. Aquí, cinco películas nuevas elegidas al azar gustan 3,35 de 5, y elegidas por su ficha, 3,86. Con una persona nueva pasa lo mismo, y por eso te preguntan tus gustos al registrarte.

**Se alimenta de sí mismo.** El sistema aprende de lo que la gente ve, y la gente ve lo que el sistema enseña. Después de quince rondas así:

| Parte elegida al azar | Gusto medio | Películas que casi nadie ha visto |
|---|---|---|
| 0 % | 3,89 | 50 % |
| 10 % | 3,90 | 34 % |
| 30 % | 3,81 | 0 % |

«Casi nadie» son menos de 20 personas de 500. Sin explorar, la mitad del catálogo queda enterrada, y nunca se sabrá si era buena. Dedicar un 10 % al azar no costó nada de gusto, y enterró un tercio menos. Con un 30 % ya se nota el precio. Es el mismo dilema entre explorar y aprovechar del [refuerzo](../19-refuerzo/README.md).

**Optimiza lo que mides.** Si se premia el tiempo de pantalla, aprenderá a retener, que no es lo mismo que gustar. Elegir la medida es una decisión sobre personas, no solo técnica.

**Lo complicado no siempre gana.** De 18 recomendadores con redes publicados en congresos importantes, [solo 7 se pudieron reproducir, y 6 perdían a menudo contra métodos sencillos](https://arxiv.org/abs/1907.06902). Un producto entre vectores bien ajustado sigue siendo un rival serio.

## Ejercicios

1. Quita las dos correcciones, `bu` y `bi`. ¿Cuánto empeora la lista?

   <details><summary>Pista</summary>

   Pon a cero su actualización. Los vectores tendrán que gastar sitio en aprender que hay gente exigente.

   </details>

2. Haz que la lista sea más variada: que cada película recomendada se parezca poco a las anteriores.

   <details><summary>Pista</summary>

   Es la MMR del [módulo 14](../14-rag-avanzado/README.md). La semejanza entre dos películas es el coseno de sus filas en `Q`.

   </details>

3. Convierte las notas en clics: vale 1 lo visto y no hay más datos. Entrena para que lo visto quede por encima de algo no visto elegido al azar.

   <details><summary>Pista</summary>

   Se llama BPR. Para cada par, el error es `1 - sigmoide(nota_vista - nota_no_vista)`, y tira de los tres vectores. Mira qué recomienda después: lo muy visto sale mucho en los pares, así que aprende también la fama.

   </details>

## Para saber más

- [Matrix Factorization Techniques for Recommender Systems](https://gwern.net/doc/ai/tabular/2009-koren.pdf) (Koren, Bell y Volinsky, 2009). La receta de este módulo, contada por quienes ganaron el premio de Netflix.
- [BPR: Bayesian Personalized Ranking from Implicit Feedback](https://arxiv.org/abs/1205.2618) (Rendle y otros, 2009). Aprender de clics.
- [Self-Attentive Sequential Recommendation](https://arxiv.org/abs/1808.09781) (Kang y McAuley, 2018). El historial como si fuera una frase.
- [Neural Collaborative Filtering vs. Matrix Factorization Revisited](https://arxiv.org/abs/2005.09683) (Rendle y otros, 2020). El producto de vectores gana a la red que iba a sustituirlo.
- [Recommender Systems with Generative Retrieval](https://arxiv.org/abs/2305.05065) (Rajput y otros, 2023). Escribir la recomendación pieza a pieza.
