# La paleta de tu foto

Dale una foto y saca sus colores principales. Luego la vuelve a pintar usando solo esos. Nadie le dice qué colores buscar: agrupa los píxeles que se parecen, vuelta a vuelta, y en el laboratorio se ve cómo lo hace.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/paleta-de-tu-foto.html"><img src="../../docs/readme/proyectos/paleta-de-tu-foto.gif" width="640" alt="La paleta de tu foto: Saca los colores principales de tu foto."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: paleta -->
**Laboratorio.** [Usa tu foto y mira cómo encuentra su paleta](https://xfloki.github.io/ia-desde-dentro/proyectos/paleta-de-tu-foto.html#laboratorio)
<!-- /laboratorio -->

En la web, tu foto no sale del navegador. En tu ordenador funciona con PNG, sin instalar nada más que NumPy:

```bash
python proyectos/paleta-de-tu-foto/paleta.py                     # con un atardecer de ejemplo
python proyectos/paleta-de-tu-foto/paleta.py mi-foto.png -k 6    # la paleta y mi-foto-6-colores.png
python proyectos/paleta-de-tu-foto/paleta.py --examen            # ¿cuánto se pierde con pocos colores?
```

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | Nuestro, hecho desde cero. No hay ninguna red ni nada entrenado antes. |
| ¿Con qué aprendió? | Solo con tu foto, en el momento. Nadie le dice qué colores buscar. |
| ¿Qué sabe hacer? | Agrupar los píxeles que se parecen y dar el color medio de cada grupo. |
| ¿Por qué falla? | Los colores que ocupan poco sitio se pierden, aunque a ti te llamen la atención. |

## Cómo funciona

**Cada píxel es un punto.** Su rojo, su verde y su azul son tres números del 0 al 255, así que cada píxel es un punto en un cubo. Los píxeles de un cielo naranja quedan juntos en una esquina; los del mar, en otra.

**Buscar la paleta es agrupar esos puntos.** Es k-medias, el del [módulo 32](../../modulos/32-agrupar-y-reducir/README.md), y se repiten dos pasos:

1. Cada píxel se va con el color de la paleta que más se le parece.
2. Cada color de la paleta se mueve a la media de los píxeles que se han ido con él.

Cuando nadie cambia de grupo, ha terminado. En el atardecer bastan 5 vueltas; en una foto de verdad, entre 8 y 30. Si llega a 30 se para igual: lo que queda por mover ya apenas cambia nada.

**Cómo empezar importa.** Si los primeros colores salen de píxeles al azar, dos pueden caer en el mismo cielo y quedarse ahí. k-medias++ elige el primero al azar y cada uno de los siguientes, con más probabilidad cuanto más lejos esté de los que ya hay.

**El programa lee y escribe PNG él solo**, con la biblioteca estándar de Python: descomprime los datos y deshace los cinco filtros con los que PNG guarda cada fila. Así no hace falta instalar nada.

## ¿Funciona?

Error medio por píxel al pintar el atardecer de ejemplo con k colores. Es la distancia en el cubo de colores entre el píxel de verdad y el que lo sustituye, que va de 0 a 442:

| Colores | Los k más frecuentes | k-medias |
|---|---|---|
| 2 | 63,2 | 49,2 |
| 4 | 57,2 | 28,5 |
| 8 | 31,7 | 13,1 |
| 16 | 19,2 | 5,6 |

La columna del medio no aprende nada: redondea cada color a ocho niveles y se queda con los k que más salen. Gasta colores en matices del cielo que casi no se distinguen y deja sin color al sol. k-medias reparte los colores donde más se nota el error.

**No siempre acaba en el mismo sitio.** Con 6 colores y diez puntos de partida distintos, el error final va de 19,6 a 26,3 si se empieza con píxeles al azar, y de 19,7 a 24,1 con k-medias++. Ninguno de los dos garantiza la mejor paleta. Por eso el laboratorio tiene un botón para volver a empezar.

**Comprime.** Con 16 colores, cada píxel necesita 4 bits en vez de 24. Es lo que hacían los GIF y lo que siguen haciendo los PNG con paleta.

## Dónde falla

**Mide los colores como un cubo, y nuestros ojos no.** Para el cubo, dos verdes pueden estar tan lejos como un verde y un gris que vemos mucho más distintos. Se arregla pasando a un espacio de color hecho a la medida del ojo, como CIELAB, antes de agrupar.

**Lo pequeño se pierde.** El sol del atardecer son pocos píxeles: pesan poco en la media, y si no le toca un color propio su amarillo acaba mezclado con el naranja del horizonte. Con diez puntos de partida distintos, con 3 colores el sol desaparece en 9 de 10; con 4, en la mitad; con 6, solo en uno. Y ese uno es justo el que usa el programa por defecto, el peor de los diez: pulsa «Otra vez, empezando distinto» en el laboratorio y lo verás volver. Lo mismo le pasa a cualquier detalle pequeño, como unos ojos azules.

**Hay que decirle k.** No sabe cuántos colores tiene la foto. El módulo 32 cuenta cómo elegirlo y por qué no hay una respuesta única.

**Solo PNG normales.** En tu ordenador no lee JPG ni PNG con paleta o de 16 bits. Ábrelos con cualquier programa de fotos y guárdalos como PNG.

## Para seguir

- **Sin programar.** Sube una foto tuya, pon 2 colores y ve subiendo. ¿Con cuántos la reconoces?
- Pulsa varias veces «Otra vez, empezando distinto» con 6 colores. ¿Sale siempre la misma paleta?
- En `kmedias`, pon `al_azar=True` y compara las paletas del ejemplo.
- Agrupa también por posición: añade x e y a cada píxel. Ahora los grupos son trozos de la foto, y eso es una forma sencilla de segmentar ([módulo 29](../../modulos/29-deteccion-y-segmentacion/README.md)).
