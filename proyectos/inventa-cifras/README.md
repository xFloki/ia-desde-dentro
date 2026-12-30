# Inventa cifras

Pides un número y una red lo saca de una imagen de puro ruido. Es la idea que hay detrás de los programas que dibujan a partir de una frase, en pequeño y entera.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/inventa-cifras.html"><img src="../../docs/readme/proyectos/inventa-cifras.gif" width="640" alt="Inventa cifras: Una red saca cifras de una imagen de puro ruido."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: inventar -->
**Laboratorio.** [Pide un número y míralo salir del ruido](https://xfloki.github.io/ia-desde-dentro/proyectos/inventa-cifras.html#laboratorio)
<!-- /laboratorio -->

En tu ordenador, sin instalar nada más:

```bash
python proyectos/inventa-cifras/inventar.py 2026              # cuatro cifras que nadie ha escrito
python proyectos/inventa-cifras/inventar.py 7 --pelicula      # cómo sale del ruido
python proyectos/inventa-cifras/inventar.py --examen          # ¿se reconocen? ¿son copias?
```

El examen tarda unos dos minutos y la primera vez descarga las cifras de MNIST (11 MB).

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | Nuestra, entrenada desde cero con [`minia`](../../minia/README.md) en cincuenta minutos. |
| ¿Con qué aprendió? | Con 60.000 cifras escritas a mano, de una colección pública llamada MNIST. Se les echa ruido y aprende a quitarlo. |
| ¿Qué sabe hacer? | Sacar una cifra del 0 al 9, en blanco y negro y muy pequeña, de una imagen de puro ruido. |
| ¿Por qué falla? | No sabe que se ha equivocado: si la mancha tira hacia otro número, lo termina igual de bien. |

## Cómo funciona

**Aprende a limpiar, no a dibujar.** Se coge una cifra de verdad, se le echa una cantidad cualquiera de ruido y se le pide a la red que diga qué parte es ruido. Nada más. Con 60.000 cifras hay ejemplos de sobra, y la respuesta correcta se conoce siempre, porque el ruido lo hemos puesto nosotros.

**Para inventar se le hace trampa.** Se le da una imagen que es *solo* ruido y se le dice que dentro hay un 7. Señala como ruido lo que menos se parece a un 7. Se quita un poco, se le vuelve a preguntar, y así treinta veces. Cada vez hay algo más de 7 y ella lo ve más claro. En el laboratorio, «Lo que cree que saldrá» enseña su apuesta en cada momento: al principio es una mancha, porque aún caben muchos sietes.

**La red es una U-Net.** Mira la imagen a tres tamaños (28×28, 14×14 y 7×7) para decidir a la vez la forma general y el borde del trazo. Es la misma del [módulo 29](../../modulos/29-deteccion-y-segmentacion/README.md), con dos avisos más: cuánto ruido queda y qué cifra se ha pedido. El método está explicado desde cero en el [módulo 17](../../modulos/17-difusion/README.md).

**El empujón.** A una de cada diez cifras, al entrenar, no se le dice cuál es. Así la red sabe responder a dos preguntas: «¿qué sobra si esto es un 7?» y «¿qué sobra si puede ser cualquier cosa?». Al inventar se hacen las dos y se exagera la diferencia. Se llama *classifier-free guidance*, y es el mando que en otros programas pone «cuánto caso le hace a tu frase».

## ¿Es bueno?

La red tiene 217.041 parámetros y se entrenó cincuenta minutos en un ordenador normal, sin tarjeta gráfica. De juez hace la red de [Lee tu letra](../lee-tu-letra/README.md), que no sabe qué cifra se pidió. Son 300 cifras inventadas por fila. La variedad es la distancia media entre dos cifras iguales: si dibujara siempre el mismo 7, sería cero.

| Pasos | Empujón | Se lee la que se pidió | Variedad |
|---|---|---|---|
| 30 | ninguno (1) | 77 % | 9,21 |
| 30 | **2** | **97 %** | 8,76 |
| 30 | 4 | 99 % | 8,43 |
| 30 | 8 | 99 % | 8,35 |
| 10 | 2 | 95 % | 8,41 |
| 5 | 2 | 94 % | 7,95 |
| 3 | 2 | 89 % | 7,12 |
| Escritas por personas | | 99 % | 8,73 |

**El empujón es lo que más cambia.** Sin él, una de cada cuatro no es lo que habías pedido. Con 2 casi todas lo son, y siguen siendo tan variadas como las de las personas. A partir de ahí se gana poco y empiezan a parecerse entre ellas.

**Con menos pasos se puede, pero salen más iguales.** En tres pasos no le da tiempo a decidirse por un estilo y se queda con el más común.

**¿Son copias?** Para cada cifra inventada se busca la más parecida entre las 60.000 con las que aprendió. Queda a una distancia de 5,23 de mediana. Una cifra escrita por una persona nueva queda a 4,31. Las inventadas están *más* lejos de los ejemplos, no más cerca: no las copia. También significa que algunas pueden ser un poco más raras que las de verdad.

## Dónde falla

**Solo sabe lo que ha visto.** Conoce diez cifras en blanco y negro de 28×28 puntos. Los programas que dibujan cualquier cosa usan este mismo método con miles de millones de parámetros y cientos de millones de imágenes con su descripción.

**No sabe que se ha equivocado.** Si a mitad de camino la mancha tira hacia un 4 y tú habías pedido un 9, seguirá puliendo ese 4 hasta dejarlo precioso.

**Es lento por naturaleza.** Cada imagen cuesta treinta pasadas por la red, o sesenta con el empujón. Gran parte de la investigación reciente busca hacerlo en una o dos.

## Para seguir

- **Sin programar.** En «Mezclar dos cifras», busca una pareja que dé algo que no sea ninguna de las dos. Después dibuja un garabato en «Arreglar mi dibujo» y pide una cifra que no se le parezca.
- Entrénala tú: `--entrenar 10` tarda diez minutos. ¿Cuánto se nota la diferencia?
- Dale los dibujos de [Dibuja y lo adivina](../adivina-mi-dibujo/README.md) y haz que invente gatos.

Cifras: [MNIST](https://huggingface.co/datasets/ylecun/mnist), de Yann LeCun y Corinna Cortes.
