# 29 · Detección y segmentación

¿Cómo pasa una red de decir «hay un gato» a señalar dónde está? Dejando que conteste en cada sitio de la imagen, y no una sola vez al final.

Conviene haber leído antes [Arquitecturas clásicas](../03-arquitecturas-clasicas/README.md).

## La idea

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/29-tareas-de-vision-oscuro.svg">
  <img alt="La misma escena, dos gatos que se tapan un poco y un perro, en cuatro tareas. Clasificar: hay gato y perro. Detectar: una caja por animal. Segmentar por clases: los píxeles de los dos gatos tienen el mismo color. Segmentar por objetos: cada gato tiene el suyo." src="../../docs/diagramas/29-tareas-de-vision-claro.svg" width="640">
</picture>

La red convolucional del [módulo 3](../03-arquitecturas-clasicas/README.md) resumía toda la imagen en un número por clase, y al hacerlo olvidaba dónde estaba cada cosa. Contar coches, medir un tumor o esquivar a un peatón exige no olvidarlo.

Hay dos maneras de señalar. **Detectar** es poner una caja alrededor de cada objeto. **Segmentar** es decidir a qué pertenece cada píxel.

<!-- pregunta: apuesta -->
**Un detector busca figuras en imágenes que tienen dos de media. Encuentra el 97 %, pero solo el 31 % de sus cajas se dan por buenas. ¿Qué le pasa?**

- **A.** Confunde unas figuras con otras
- **B.** Señala cada figura varias veces
- **C.** Ve figuras donde solo hay ruido

<details><summary>Respuesta</summary>

**B.** Da 3,1 cajas por objeto. Varias casillas vecinas ven la misma figura y todas levantan la mano. Quitando las repetidas, la precisión pasa del 31 % al 86 % sin volver a entrenar.

</details>
<!-- /pregunta -->

## Cómo funciona

### Medir el solape

Una caja casi nunca coincide exacta, así que hace falta decir cuánto se parecen dos. Se usa el **IoU**: lo que comparten entre lo que ocupan juntas.

$$\text{IoU} = \frac{\text{superficie común}}{\text{superficie total}}$$

Vale 1 si son iguales y 0 si no se tocan. Lo clásico es dar por buena una caja a partir de 0,5. Las comparativas actuales repiten la cuenta con topes de 0,5 a 0,95 y hacen la media: es el **mAP** que verás en todas partes. Para los píxeles de una clase se calcula igual.

### Detectar: una rejilla que levanta la mano

La red reduce la imagen de 32×32 a una rejilla de 8×8. Cada casilla contesta tres cosas: si hay algo, qué es, y a qué distancia quedan los cuatro bordes. Todo sale de una pasada.

Como las casillas no se ponen de acuerdo entre ellas, al final se limpia con **NMS**: quédate con la caja más segura, tira las que la pisan mucho, y repite con las que quedan.

<!-- animacion: detector -->
<img alt="Una rejilla propone muchas cajas sobre un dibujo, cada una con su confianza. Se descartan las débiles, se mide el solape entre dos y se quitan las repetidas." src="../../docs/animaciones/gif/detector.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/29-deteccion-y-segmentacion.html#animacion)
<!-- /animacion -->

<!-- laboratorio: deteccion -->
**Laboratorio.** [Coloca figuras y mira qué ve el detector](https://xfloki.github.io/ia-desde-dentro/modulos/29-deteccion-y-segmentacion.html#laboratorio)
<!-- /laboratorio -->

### Sin limpieza final

Hay otra salida: enseñar a la red a levantar la mano una sola vez por objeto. Durante el entrenamiento solo se premia a la casilla del centro, y las demás aprenden a callarse. Es una versión sencilla de lo que hacen los detectores recientes. [YOLOv10](https://arxiv.org/abs/2405.14458), por ejemplo, entrena a la vez con muchas casillas por objeto, para aprender mejor, y con una sola, para no repetirse. DETR la llevó más lejos con un [transformer](../07-transformer/README.md) que reparte los objetos entre sus respuestas, una para cada uno.

### Segmentar: bajar y volver a subir

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/29-u-net-oscuro.svg">
  <img alt="La imagen de 64 por 64 baja a 32 por 32 y a 16 por 16 mientras los canales pasan de 16 a 32 y 64. Después sube otra vez hasta 64 por 64. Dos atajos copian los mapas de la bajada a la subida del mismo tamaño. La salida da una clase por píxel." src="../../docs/diagramas/29-u-net-claro.svg" width="640">
</picture>

Hay dos necesidades que chocan. Para saber que un píxel es de un círculo y no de un cuadrado hay que ver la figura entera, y eso se consigue reduciendo la imagen. Pero al reducirla se pierde el borde exacto.

La **U-Net** hace las dos cosas. Baja para entender, sube para señalar, y unos atajos llevan el detalle de la bajada directamente a la subida. La del dibujo es de libro; la del programa es la mitad de grande, con imágenes de 32 por 32 y de 12 a 48 canales. Es también la red que limpia el ruido en muchos modelos de [difusión](../17-difusion/README.md), aunque los más recientes suelen usar un transformer.

## En el código

```bash
python modulos/29-deteccion-y-segmentacion/vision.py
```

[`vision.py`](vision.py) entrena cinco redes a la vez, alrededor de un minuto, con dibujos que se inventa sobre la marcha: círculos, cuadrados y cruces con ruido. El atajo de la U-Net es pegar dos mapas del mismo tamaño:

```python
h, fino = subir(h), guardado.pop()
h = capa(concatenar([h, fino])).relu()
```

**Segmentar.** IoU de cada figura en 200 imágenes nuevas:

| Red | Círculo | Cuadrado | Cruz | Media |
|---|---|---|---|---|
| Solo mira de cerca (7×7 píxeles) | 0,43 | 0,67 | 0,52 | 0,54 |
| Baja y sube, sin atajos | 0,78 | 0,89 | 0,73 | 0,80 |
| **U-Net, con atajos** | **0,85** | **0,93** | **0,91** | **0,90** |

La cruz es la que más gana con los atajos, de 0,73 a 0,91: tiene los brazos finos, justo lo que se borra al reducir.

**Detectar.** Dos formas de entrenar la misma red:

| Quién aprende a levantar la mano | | Cajas por objeto | Precisión | Cobertura |
|---|---|---|---|---|
| Todas las casillas del objeto | sin limpiar | 3,1 | 31 % | 97 % |
| | con NMS | 1,1 | 86 % | 96 % |
| Solo la del centro | sin limpiar | 1,0 | 94 % | 91 % |
| | con NMS | 0,9 | 96 % | 91 % |

La precisión dice cuántas de sus cajas son buenas, y la cobertura, cuántos objetos ha encontrado. La segunda forma casi no necesita limpieza. A cambio se le escapan más, porque cada objeto le enseña a una sola casilla y no a varias.

## Dónde falla

**NMS tira objetos de verdad.** Si dos personas están muy juntas, sus cajas se pisan y una desaparece. Subir el tope las salva, pero deja pasar repetidas.

**La confianza no es una probabilidad.** Un 0,9 no significa acertar 9 de cada 10. Elige el mínimo mirando tus datos: buscar tumores y contar coches piden límites distintos.

**La media esconde lo importante.** Un modelo puede sacar un 0,90 y fallar siempre en los objetos pequeños. Mira la nota por clase y por tamaño.

**Estos dibujos son fáciles.** Fondo liso, tres figuras, un solo canal. Con fotos hacen falta redes ya entrenadas con millones de imágenes. Para usarlas hoy no se empieza de cero: se ajusta un detector ya hecho, o se usa un modelo de la familia SAM, que segmenta lo que le señalas o le nombras.

**Las cajas ancla ya no son obligatorias.** Muchos cursos dedican medio tema a ellas y a los detectores de dos fases. Los más recientes prescinden de las anclas y cada vez más también de NMS. Entender NMS sigue mereciendo la pena: son diez líneas, está en muchos sistemas en uso y explica qué problema quieren quitarse de encima.

## Ejercicios

1. Baja el tope de `sin_repetir` a 0,1 y súbelo a 0,9. ¿Qué cambia, la precisión o la cobertura?

   <details><summary>Pista</summary>

   Con 0,1 se quitan cajas que solo se rozan. Con 0,9 solo se quita lo que es casi idéntico.

   </details>

2. Dale a la U-Net una bajada más y una menos. ¿Con cuál basta para figuras de 12 píxeles?

   <details><summary>Pista</summary>

   Es el argumento `bajadas`. Cada una duplica el trozo de imagen que ve cada punto del fondo.

   </details>

3. Convierte la segmentación por clases en segmentación por objetos, sin entrenar nada más.

   <details><summary>Pista</summary>

   Separa las manchas de la misma clase que no se tocan. ¿Qué pasa cuando dos círculos se tocan? Ahí te ayuda el detector.

   </details>

## Para saber más

- [U-Net](https://arxiv.org/abs/1505.04597) (Ronneberger, Fischer y Brox, 2015). Bajar, subir y conectar los dos lados.
- [You Only Look Once](https://arxiv.org/abs/1506.02640) (Redmon y otros, 2015). Detectar de una sola pasada.
- [End-to-End Object Detection with Transformers](https://arxiv.org/abs/2005.12872) (Carion y otros, 2020). DETR: sin anclas y sin NMS.
- [An Image is Worth 16x16 Words](https://arxiv.org/abs/2010.11929) (Dosovitskiy y otros, 2020). La imagen como una frase de parches.
- [YOLOv10](https://arxiv.org/abs/2405.14458) (Wang y otros, 2024). La misma idea de una caja por objeto, en tiempo real.
- [SAM 3: Segment Anything with Concepts](https://arxiv.org/abs/2511.16719) (Carion y otros, 2025). Segmentar lo que nombras con una frase.
