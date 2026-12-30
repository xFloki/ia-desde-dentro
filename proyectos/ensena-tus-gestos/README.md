# Enséñale tus gestos

Haz un gesto delante de la cámara, pulsa un botón, y en segundo y medio lo ha aprendido. Con tres gestos puedes jugar sin tocar el teclado.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/ensena-tus-gestos.html"><img src="../../docs/readme/proyectos/ensena-tus-gestos.gif" width="640" alt="Enséñale tus gestos: Enséñale tres gestos con la cámara y juega."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: gestos -->
**Laboratorio.** [Enséñale tres gestos y juega con ellos](https://xfloki.github.io/ia-desde-dentro/proyectos/ensena-tus-gestos.html#laboratorio)
<!-- /laboratorio -->

La imagen de la cámara no sale de tu navegador. Si no tienes cámara, hay un muñeco que mueves tú.

En tu ordenador funciona con fotos. Pon cada gesto en una subcarpeta:

```bash
pip install pillow
python proyectos/ensena-tus-gestos/gestos.py mis_fotos nueva.jpg   # ¿qué gesto es?
python proyectos/ensena-tus-gestos/gestos.py --examen              # cuántas fotos hacen falta
```

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | Nuestro, hecho desde cero. Lo entrenas tú, cada vez, y no usa ninguna red ya entrenada. |
| ¿Con qué aprendió? | Con las imágenes de tu cámara. Es de los pocos proyectos que aprenden de ti mientras lo usas. |
| ¿Qué sabe hacer? | Repartir el 100 % entre los gestos que le has enseñado. |
| ¿Por qué falla? | Se fija en los contornos y en su sitio. Si te mueves, cambia el fondo o pone la mano otra persona, se pierde. |

## Cómo funciona

**De la imagen a 288 números.** La imagen se encoge a 48×48 en gris y se parte en 36 zonas. En cada zona se mide cuánto borde hay en ocho direcciones. Es una técnica de 2005 llamada HOG, y no hay nada aprendido en ella. Ignora los colores y casi toda la luz: solo ve contornos. En el laboratorio se dibujan debajo de la cámara.

**De los números al gesto.** Una regresión logística (guía [Clasificar](../../guias/clasificar.md)) se entrena desde cero cada vez que enseñas algo. Con unas decenas de ejemplos tarda un instante, y por eso parece que aprende en directo.

**Por qué basta con tan poco.** El trabajo difícil, elegir en qué fijarse, ya está hecho. Es la misma idea que usar un modelo grande ya entrenado y añadirle una capa pequeña ([módulo 9](../../modulos/09-ajuste-fino/README.md)). Aquí los rasgos los eligieron personas. Lo normal hoy es que los elija una red que ha visto millones de fotos.

## Cuántas fotos hacen falta

Piedra, papel o tijera, con 372 fotos de cuatro manos distintas. Al azar acertaría el 33 %. «Píxeles» es el mismo modelo, pero recibe la foto encogida sin más:

| Fotos de cada gesto | Tu mano, píxeles | Tu mano, bordes | Otra mano, píxeles | Otra mano, bordes |
|---|---|---|---|---|
| 1 | 72 % | 82 % | 38 % | 48 % |
| 5 | 89 % | **96 %** | 41 % | **56 %** |
| 20 | 97 % | 100 % | 43 % | 57 % |
| Las de otras tres manos | | | 48 % | **77 %** |

Con cinco fotos ya reconoce tu mano. Pero enséñasela a otra persona y falla casi la mitad de las veces, y pasar de 5 a 20 fotos tuyas **no lo arregla**. Lo que ayuda es enseñarle manos distintas: con tres personas sube del 57 al 77 %.

Es el error más caro de muchos proyectos: medir con los mismos con los que se aprendió. Si aquí solo miras la columna de tu mano, el modelo parece perfecto.

## Dónde falla

**Si te mueves del sitio.** Las zonas son fijas. Aprende el gesto en el centro, hazlo en una esquina y se pierde. Por eso conviene moverse un poco mientras se le enseña.

**Si cambia el fondo.** También ve los bordes de la estantería que tienes detrás. Estas fotos se hicieron sobre fondo blanco: en tu cuarto será más difícil.

**No sabe decir «ninguno».** Siempre reparte el 100 % entre los gestos que conoce. Para que haya un «nada», hay que enseñárselo como un gesto más: es lo que hace «Quieto» en el juego.

## Para seguir

- **Sin programar.** Enséñale tú y que juegue otra persona. Después, que le enseñéis los dos.
- Haz que conteste «no lo sé» si ningún gesto pasa del 60 %.
- Cambia `rasgos` por los vectores de una red ya entrenada y repite el examen.

Fotos del examen: [Rock, Paper, Scissors](http://laurencemoroney.com/rock-paper-scissors-dataset), de Laurence Moroney. El programa las descarga; no se incluyen en el repositorio.
