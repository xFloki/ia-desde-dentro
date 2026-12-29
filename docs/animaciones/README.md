# Animaciones didácticas

Animaciones que explican un mecanismo de IA paso a paso. Son módulos ES sin dependencias ni compilación.

```html
<script type="module" src="animaciones/animaciones.js"></script>
<ia-animacion nombre="atencion"></ia-animacion>
```

La lista de nombres, con el módulo al que acompaña cada una, está en [`nucleo/catalogo.js`](nucleo/catalogo.js). La escena se descarga cuando está a punto de entrar en pantalla.

## Principios

- **Quien lee marca el ritmo.** Nada arranca solo y cada pulsación avanza un paso. Partir una explicación en segmentos mejora la retención y la transferencia ([Rey y otros, 2019](https://doi.org/10.1007/s10648-018-9456-4), metaanálisis de 56 estudios).
- **El dibujo y su explicación van juntos**, y se puede tocar algún parámetro. En el estudio de [Transformer Explainer](https://poloclub.github.io/papers/26-chi-transformer-explainer.pdf) (90 personas), lo mejor valorado fue la guía paso a paso y la interacción.
- **Los números son de verdad.** Los gradientes, las fusiones BPE, la atención o la difusión se calculan en el navegador. Cuando algo está escrito a mano (vectores de juguete, respuestas de un modelo), el texto lo dice.
- **Con movimiento reducido** se salta de estado a estado, sin transiciones.

## Cómo está hecho

Cada escena es una función pura del tiempo: `dibujar(g, { W, H, T, f, v, d })` pinta un fotograma completo en un `canvas`. `T` se mide en pasos (2,4 es el 40 % del tercer paso) y `f(k)` es el avance del paso `k`, de 0 a 1. Por eso se puede ir a cualquier instante, probarlo o exportarlo a vídeo. En pantallas estrechas el motor mide hasta dónde dibuja cada paso y recorta el alto que sobra.

| Archivo | Qué hace |
|---|---|
| `animaciones.js` | Registra `<ia-animacion>`: carga, controles, tema, teclado y reproducción |
| `nucleo/lienzo.js` | Dibujo (cajas, flechas, texto) y utilidades (`tramo`, `turno`, `softmax`, `azar`) |
| `escenas/*.js` | Una animación por archivo: textos, controles, cálculo y dibujo |
| `gif/*.gif` | La misma animación para sitios sin JavaScript, como los README de GitHub |
| `pruebas/` | Galería, pruebas automáticas y exportación a GIF |

Los colores significan siempre lo mismo: `d1` datos, `d2` modelo o cómputo, `d3` memoria, `d4` control o decisión, `d5` resultado. El `marcador` amarillo señala lo que hay que mirar.

## Añadir una animación

1. Crea `escenas/mi-animacion.js` con `titulo`, `entradilla`, `descripcion`, `pasos`, `alto` y `dibujar`. La más sencilla para copiar es `descenso-gradiente.js`.
2. Añádela a `nucleo/catalogo.js`.
3. Ejecuta las pruebas (necesitan `npm install playwright`):

```bash
node pruebas/probar.mjs mi-animacion   # recorre pasos y opciones; avisa de textos cortados o solapados
node pruebas/uso.mjs                   # botones, teclado y movimiento reducido
node pruebas/exportar.mjs mi-animacion # versión GIF en gif/ (también necesita ffmpeg)
```
