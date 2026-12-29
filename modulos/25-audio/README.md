# 25 · Voz y audio

¿Cómo pasa una voz a ser texto? Primero se convierte el sonido en una especie de imagen, y después se resuelve quién suena cuándo.

Conviene haber leído antes [Arquitecturas clásicas](../03-arquitecturas-clasicas/README.md).

## La idea

Un segundo de audio son miles de números que suben y bajan. Mirándolos no hay forma de distinguir una «a» de una «o», y sin embargo tu oído lo hace al instante. Lo consigue separando los tonos: unos graves, otros agudos, y cuánto hay de cada uno.

Si haces esa separación con un ordenador, trocito a trocito, obtienes un **espectrograma**: un dibujo con el tiempo en horizontal y el tono en vertical. En él una melodía se ve como una escalera. Y con dibujos ya sabemos trabajar.

<!-- pregunta: apuesta -->
**Para reconocer notas musicales, ¿qué trozo de sonido conviene analizar cada vez?**

- **A.** Cuanto más corto, mejor
- **B.** Ni muy corto ni muy largo
- **C.** Cuanto más largo, mejor

<details><summary>Respuesta</summary>

**B.** Un trozo corto dice cuándo suena algo, pero confunde notas próximas. Uno largo distingue bien las notas y no sabe en qué momento cambian. Con 32 milisegundos se reconocen 8 de 12 notas; con 128, las 12.

</details>
<!-- /pregunta -->

## Cómo funciona

### Del sonido al dibujo

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/25-del-sonido-al-espectrograma-oscuro.svg">
  <img alt="Arriba, la onda de cinco notas, con una ventana marcada. A cada ventana se le aplica la transformada de Fourier. Abajo, el espectrograma: el tiempo va en horizontal, la frecuencia en vertical, y cada nota deja una franja a su altura." src="../../docs/diagramas/25-del-sonido-al-espectrograma-claro.svg" width="640">
</picture>

La **transformada de Fourier** mide cuánto hay de cada frecuencia $k$ en un trozo de $N$ muestras:

$$X_k = \sum_{n=0}^{N-1} x_n\; e^{-2\pi i\,kn/N}$$

Hecha tal cual cuesta $N^2$ operaciones. El truco de la **FFT** es que una transformada de $N$ puntos son dos de la mitad, más unas $N$ operaciones para juntarlas, y así baja a $N \log N$. Sin ella no serían prácticos ni el MP3 ni el reconocimiento de voz.

Entre 200 y 300 Hz el oído nota un salto enorme. Entre 5.000 y 5.100, uno muy pequeño. La **escala mel** imita eso con franjas estrechas en los graves y anchas en los agudos. De paso, reduce los datos.

<!-- laboratorio: audio -->
**Laboratorio.** [Mira tu propia voz convertida en un dibujo](https://xfloki.github.io/ia-desde-dentro/modulos/25-audio.html#laboratorio)
<!-- /laboratorio -->

### Cuándo suena cada letra

Para entrenar tienes el audio y su transcripción, pero nadie ha apuntado en qué instante empieza cada letra. **CTC** lo resuelve dejando que el modelo diga un símbolo por instante, incluido un «nada»:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/25-ctc-oscuro.svg">
  <img alt="El modelo da un símbolo por instante: c, c, a, vacío, l, vacío, l, e, e. Primero se unen los repetidos seguidos y después se quitan los vacíos. Queda calle, con sus dos eles, porque había un vacío entre ellas." src="../../docs/diagramas/25-ctc-claro.svg" width="640">
</picture>

<!-- animacion: ctc -->
<img alt="El modelo da un símbolo por cada instante de audio, incluido un vacío. Se unen los repetidos seguidos, se quitan los vacíos y queda la palabra. Muchos caminos distintos dan el mismo texto y sus probabilidades se suman." src="../../docs/animaciones/gif/ctc.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/25-audio.html#animacion)
<!-- /animacion -->

Primero se unen los símbolos repetidos y luego se quitan los vacíos. Muchos caminos distintos dan el mismo texto, y la probabilidad del texto es la suma de todos ellos. Parecen demasiados para sumarlos, y lo son, pero comparten trozos: con programación dinámica se calcula en un momento.

### De voz a texto, hoy

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/25-de-voz-a-texto-oscuro.svg">
  <img alt="La onda se transforma en un espectrograma mel, un codificador transformer lo resume y un decodificador escribe el texto token a token, mirando al codificador con atención cruzada. Es el esquema de Whisper." src="../../docs/diagramas/25-de-voz-a-texto-claro.svg" width="640">
</picture>

Whisper y otros modelos actuales usan un transformer que mira el espectrograma mel y otro que escribe el texto. En sentido contrario, para **generar** voz, se suele convertir el audio en tokens con un compresor neuronal y tratarlo como si fuera un idioma más.

## En el código

```bash
python modulos/25-audio/espectrograma.py
python modulos/25-audio/ctc.py
```

La FFT completa cabe en seis líneas ([`espectrograma.py`](espectrograma.py)):

```python
def fft(x):
    n = len(x)
    if n == 1:
        return x.astype(complex)
    pares, impares = fft(x[::2]), fft(x[1::2])
    giro = np.exp(-2j * np.pi * np.arange(n // 2) / n) * impares
    return np.concatenate([pares + giro, pares - giro])
```

Coincide con la de NumPy hasta el decimotercer decimal. Con ella se analiza una melodía de doce notas con mucho ruido:

| Trozo analizado | Distingue tonos separados por | Notas acertadas |
|---|---|---|
| 32 ms | 31 Hz | 8 de 12 |
| 128 ms | 7,8 Hz | 12 de 12 |

El espectrograma mel resume las 24.000 muestras en 3.600 números, y el programa lo dibuja en la terminal.

[`ctc.py`](ctc.py) comprueba la suma de los 19.683 caminos posibles de un ejemplo pequeño contra la versión rápida: 0,0041356467 en ambos casos. Y enseña una trampa. Con dos instantes, el camino más probable es «nada, nada» (0,36), pero el texto más probable es «h» (0,64), porque llega por tres caminos.

Para transcribir de verdad, Whisper funciona en un portátil con `faster-whisper` o `whisper.cpp`.

## Dónde falla

**Rellena los silencios.** Un modelo que ha aprendido a escribir frases puede inventárselas cuando no hay voz. Detecta primero si alguien habla.

**Los acentos y las lenguas pequeñas.** El error se dispara con hablantes poco representados en los datos. Mídelo por separado antes de usarlo con tu público.

**Todo a la vez.** Dos personas que se pisan, música de fondo o una sala con eco siguen siendo difíciles.

**Las voces se pueden copiar.** Con unos segundos de audio basta para imitar a alguien. Usarlo para hacerse pasar por alguien puede ser delito, y en Europa el Reglamento de IA obliga, según el caso, a marcar el contenido sintético y a avisar de las ultrafalsificaciones. Mira la guía de [impacto y regulación](../../guias/impacto-y-regulacion.md).

## Ejercicios

1. Sube el ruido de la melodía a 1, 2 y 4. ¿Cuándo empieza a fallar cada longitud de ventana?

   <details><summary>Pista</summary>

   Es el argumento `ruido` de `tocar`. La ventana larga acumula más señal y aguanta mejor.

   </details>

2. Escribe la búsqueda en haz para CTC y encuentra «h» en el ejemplo donde la búsqueda voraz no encuentra nada.

   <details><summary>Pista</summary>

   Para cada texto parcial guarda dos probabilidades: la de los caminos que acaban en vacío y la de los que acaban en letra. Hace falta para distinguir «l» repetida de «ll».

   </details>

3. Lee un archivo WAV tuyo con el módulo `wave` de Python y dibuja su espectrograma.

   <details><summary>Pista</summary>

   Convierte los bytes con `np.frombuffer(..., dtype=np.int16)`, divide entre 32.768 y ajusta `HZ` a la frecuencia del archivo.

   </details>

## Para saber más

- [Robust Speech Recognition via Large-Scale Weak Supervision](https://arxiv.org/abs/2212.04356) (Radford y otros, 2022). Whisper.
- [Connectionist Temporal Classification](https://mediatum.ub.tum.de/doc/1292048/341531.pdf) (Graves y otros, 2006). El artículo de CTC.
- [wav2vec 2.0](https://arxiv.org/abs/2006.11477) (Baevski y otros, 2020). Aprender del audio sin transcripciones.
- [High Fidelity Neural Audio Compression](https://arxiv.org/abs/2210.13438) (Défossez y otros, 2022). Convertir el sonido en tokens.
