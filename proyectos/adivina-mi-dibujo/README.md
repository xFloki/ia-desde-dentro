# Dibuja y lo adivina

Te pide que dibujes un gato y tienes veinte segundos para que una red pequeña lo reconozca. Mira cada trazo mientras lo haces y va cambiando de opinión.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/adivina-mi-dibujo.html"><img src="../../docs/readme/proyectos/adivina-mi-dibujo.gif" width="640" alt="Dibuja y lo adivina: Dibuja, y una red lo adivina antes de que acabes."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: adivina -->
**Laboratorio.** [Dibuja, y la red intenta adivinarlo](https://xfloki.github.io/ia-desde-dentro/proyectos/adivina-mi-dibujo.html#laboratorio)
<!-- /laboratorio -->

Tus dibujos no salen del navegador. En tu ordenador puedes ver los de otras personas y repetir el examen:

```bash
python proyectos/adivina-mi-dibujo/adivinar.py --ver gato    # tres gatos, y qué ve la red
python proyectos/adivina-mi-dibujo/adivinar.py               # cuánto acierta (descarga 25 MB la primera vez)
```

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | Nuestra, montada y entrenada desde cero con [`minia`](../../minia/README.md). De Google son solo los dibujos con los que aprendió. No se conecta a ninguna IA de fuera. |
| ¿Con qué aprendió? | Con 290.000 dibujos de personas que jugaron a «Quick, Draw!», cada uno con su nombre. De los tuyos no aprende. |
| ¿Qué sabe hacer? | Repartir el 100 % entre cincuenta cosas, las de la lámina de abajo. Ninguna más. |
| ¿Por qué falla? | Conoce la forma en que casi todo el mundo dibuja cada cosa. Si la tuya es distinta, o no está en la lista, dirá la que más se le parezca. |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/adivina-cincuenta-cosas-oscuro.svg">
  <img alt="Cincuenta dibujos sencillos hechos a mano, cada uno con su nombre debajo: avión, manzana, plátano, bicicleta, pájaro, libro, mariposa, cactus, vela, coche, castillo, gato y así hasta cincuenta." src="../../docs/diagramas/adivina-cincuenta-cosas-claro.svg" width="640">
</picture>

Son dibujos reales del juego, uno por cosa: uno típico de los que la red tiene claros.

## Cómo funciona

**Aprende de un juego.** En 2016 Google publicó «Quick, Draw!», que pedía dibujar algo en veinte segundos. Lo jugaron millones de personas y los dibujos se publicaron. Esta red ha visto 290.000, de cincuenta cosas, durante 35 minutos de entrenamiento en un ordenador normal.

**Del trazo a 28×28 números.** El dibujo se encaja en un cuadrado pequeño, y a cada punto se le pone un valor según lo cerca que le pase la línea. Da igual que dibujes grande, pequeño o en una esquina.

**Dos capas que buscan formas y dos que deciden.** Es la convolución del [módulo 3](../../modulos/03-arquitecturas-clasicas/README.md), la misma de [Lee tu letra](../lee-tu-letra/README.md) con más filtros. Tiene 241.778 parámetros.

**Por qué acierta a medias.** Cada dibujo se le enseñó dos veces: entero y cortado por un sitio al azar. Sin eso, ante medio gato no sabría qué decir, porque nunca habría visto ninguno.

## Cuánto acierta

Con 10.000 dibujos que no ha visto, 200 de cada cosa. Al azar acertaría el 2 %. «Parte del dibujo» es cuánto de cada uno le dejamos ver, en el orden en que se dibujó:

| Parte del dibujo | Acierta | Está entre sus 3 primeras |
|---|---|---|
| 20 % | 20 % | 41 % |
| 40 % | 50 % | 74 % |
| 60 % | 71 % | 89 % |
| 80 % | 85 % | 96 % |
| Entero | **90 %** | 97 % |

Con algo más de la mitad del dibujo ya acierta siete de cada diez. Por eso en el juego a menudo lo adivina antes de que termines.

**Lo que más le cuesta son los animales.** Acierta el 98 % de los sobres y el 97 % de las casas, pero solo el 72 % de los pájaros y el 74 % de los gatos. Sus líos más frecuentes son gato con conejo, luna con plátano y gato con perro. Son los mismos que tendría una persona: dibujados deprisa, se parecen.

**¿Depende de dónde sea quien dibuja?** El 44 % de los dibujos son de Estados Unidos. En los cinco países con más dibujos acierta el 89,6 %, y en los que tienen menos de cien, el 89,1 %. Aquí no se nota diferencia, pero solo hemos mirado el acierto total, no cosa por cosa.

Al pasar la red a 8 bits para el navegador el acierto no cambia: 89,8 % en los dos casos, con otra muestra de 2.000.

## Dónde falla

**Aprende cómo se dibuja, no qué es.** No sabe que un gato maúlla ni que tiene cuatro patas. Sabe que «dos picos sobre un círculo con rayas» suele llamarse gato. Un gato dibujado de una forma poco habitual, aunque esté muy bien, puede no reconocerlo.

**Siempre contesta una de las cincuenta.** Dibújale una letra y dirá, tan tranquila, que es una escalera o una silla.

**Solo aprendió de dibujos que otra red ya entendía.** El juego marcaba cuáles había reconocido, y aquí se usan solo esos. Los raros no están ni en las lecciones ni en el examen, así que el examen sale mejor de lo que debería.

## Para seguir

- **Sin programar.** Elige «Dibujo lo que quiera» y busca el dibujo con menos trazos que reconozca con más del 90 %.
- Quita de `entrenar` los dibujos a medias y repite el examen. ¿Qué fila de la tabla se hunde?
- Hay 345 cosas para elegir. Cambia `cosas.json` y entrena la tuya.

Dibujos: [Quick, Draw!](https://github.com/googlecreativelab/quickdraw-dataset), de Google, con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). El programa los descarga; no se incluyen en el repositorio.
