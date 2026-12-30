# Clasificar

¿De dónde salen los porcentajes cuando una red dice «gato, 87 %»? De poner una nota a cada opción y repartir el 100 % entre todas. Va bien después de [Aprender de datos](../modulos/01-aprender-de-datos/README.md) y antes de [Redes neuronales](../modulos/02-redes-neuronales/README.md).

## La idea

En el módulo 1 el modelo daba un número: el precio de un piso. Muchas veces no quieres un número, sino una elección. ¿Este correo es basura? ¿Qué cifra has escrito? ¿Es un gato o un conejo? Eso es **clasificar**.

Tienes una fruta y solo puedes medir su ancho y su largo. ¿Es un limón, una mandarina o una naranja? Un limón suele ser alargado; una mandarina, chata; una naranja, grande y redonda. Nadie le dice eso al programa. Ve 300 frutas con su nombre y lo encuentra solo.

<!-- pregunta: apuesta -->
**El programa solo ha visto limones, mandarinas y naranjas. Le das un huevo. ¿Qué dice?**

- **A.** «No lo sé»
- **B.** Un 33 % para cada fruta
- **C.** Que es un limón, bastante seguro

<details><summary>Respuesta</summary>

**C.** Limón, con un 88 %. Es alargado y pequeño, y de las tres opciones es la que mejor encaja. «Ninguna» no está en la lista.

</details>
<!-- /pregunta -->

## Cómo funciona

### Primero, notas

El modelo pone una nota a cada fruta. Cada nota es una suma, como la recta del módulo 1, pero con dos medidas:

$$z = w_1 \cdot \text{ancho} + w_2 \cdot \text{largo} + b$$

Cada fruta tiene sus propios $w_1$, $w_2$ y $b$. Son nueve números en total. En los del limón, el ancho resta y el largo suma, porque un limón es estrecho y largo.

Una nota puede ser cualquier número, también negativo. Sola no dice gran cosa. Importa cuánto le saca a las demás.

### Después, porcentajes

El **softmax** convierte las notas en porcentajes. Primero hace positivo cada número con la exponencial, y luego divide cada uno entre la suma de todos:

$$p_k = \frac{e^{z_k}}{\sum_j e^{z_j}}$$

Aquí $z_k$ es la nota de la opción $k$, y abajo se suman todas las opciones. Con las notas de una fruta a medio camino:

| | Limón | Mandarina | Naranja |
|---|---|---|---|
| Nota | 0,0 | −0,9 | 0,9 |
| Porcentaje | 25 % | 10 % | 65 % |

De aquí salen dos cosas que explican mucho. Los porcentajes **siempre suman 100**, así que siempre gana alguien. Y la exponencial exagera: sacar tres puntos de ventaja en la nota ya es ganar por veinte a uno.

<!-- laboratorio: frutas -->
**Laboratorio.** [Cambia la fruta y mira cómo se reparten los porcentajes](https://xfloki.github.io/ia-desde-dentro/guias/clasificar.html#laboratorio)
<!-- /laboratorio -->

### Cómo aprende

Igual que la recta: predice, mide cuánto falla y corrige. La medida del fallo es $-\log p$, donde $p$ es el porcentaje que daba a la respuesta correcta. Si le daba casi todo, el fallo es casi cero. Si le daba muy poco, es enorme.

El gradiente queda muy sencillo: **lo que ha dicho menos lo que debía decir**. Si daba un 25 % a limón y era un limón, faltaba un 75 %, y las cuentas del limón se mueven hacia esa fruta.

Este modelo se llama **regresión logística**. Una red neuronal que clasifica acaba igual: sus primeras capas buscan en qué fijarse, y la última es esto mismo. La que [adivina tu dibujo](../proyectos/adivina-mi-dibujo/README.md) pone cincuenta notas en vez de tres.

### Otra forma: cambiar de idea con cada pista

También se puede clasificar sin gradiente, contando. Se empieza con lo que creías antes y cada pista lo cambia. Es la **regla de Bayes**: multiplica lo que creías por lo bien que encaja la pista, y reparte para que sume 100.

Te dan una fruta con los ojos cerrados. Supón que nueve de cada diez limones son alargados, pero solo tres de cada diez naranjas y una de cada veinte mandarinas. Y que huelen a naranja nueve de cada diez naranjas, la mitad de las mandarinas y uno de cada diez limones:

| Pista | Limón | Mandarina | Naranja |
|---|---|---|---|
| Ninguna | 33 % | 33 % | 33 % |
| Es alargada | 72 % | 4 % | 24 % |
| Y huele a naranja | 23 % | 6 % | 70 % |

La segunda pista le da la vuelta a la primera. Así funcionan [Adivina tu animal](../proyectos/adivina-tu-animal/README.md), con cada respuesta tuya, y [Adivina el idioma](../proyectos/adivina-el-idioma/README.md), con cada trozo de palabra.

## En el código

```bash
python guias/clasificar.py
```

El programa entero está en [`clasificar.py`](clasificar.py). Aprender son cuatro líneas:

```python
for _ in range(pasos):
    error = porcentajes(z @ self.W + self.b) - correcta
    self.W -= lr * z.T @ error / len(x)
    self.b -= lr * error.mean(0)
```

Con 600 frutas nuevas acierta el 94,8 %. Pero ese número esconde lo más útil, que es **con qué se confunde**. Para verlo se hace una tabla con lo que era y lo que dijo, la **matriz de confusión**:

| Era | Dijo limón | Dijo mandarina | Dijo naranja |
|---|---|---|---|
| Limón | 188 | 5 | 7 |
| Mandarina | 6 | 192 | 2 |
| Naranja | 3 | 8 | 189 |

La diagonal son los aciertos. Fuera de ella se ve qué parejas se le atragantan. En la red de los dibujos, esa misma tabla dice que sus líos son gato con conejo y luna con plátano.

## Dónde falla

**Siempre elige algo.** Reparte el 100 % entre lo que conoce. Para que pueda decir «ninguna», hay que enseñarle también ejemplos de «ninguna».

**Un porcentaje alto no es una garantía.** A un melón de 15 × 22 cm le da un 100 % de naranja. No ha visto nada parecido, pero está muy lejos en la dirección de las naranjas y la nota se dispara. El 100 % significa «de estas tres, esta», no «estoy segura de que lo es».

**Pedirle un mínimo ayuda, y no basta.** Si solo contesta cuando pasa del 80 %, responde al 86 % de las frutas y acierta el 98,8 %. Las dudosas las mira una persona. El huevo y el melón pasan el filtro igual.

**Acertar mucho puede no valer nada.** Si solo una fruta de cada cien es una mandarina, quien nunca diga «mandarina» acierta el 99 %. Mira la tabla, no solo el total. Sigue en el [módulo 20](../modulos/20-evaluacion/README.md) y en el caso del [vigilante que nunca avisa](../casos/fraude/README.md).

**Solo separa con líneas rectas.** Con tres montones de puntos basta. Para formas más enredadas hace falta una red, y es lo que viene en el [módulo 2](../modulos/02-redes-neuronales/README.md).

## Ejercicios

1. Añade una cuarta fruta, el pomelo, de unos 10 × 9 cm. ¿Qué dice ahora del melón?

   <details><summary>Pista</summary>

   Cambia `FRUTAS` y `CENTROS`, y los treses del programa por el número de frutas. El melón seguirá siendo algo, con mucha seguridad.

   </details>

2. Sube `VARIA` a 1,2 para que las frutas se parezcan más entre sí. ¿Baja solo el acierto, o también la seguridad?

   <details><summary>Pista</summary>

   Mira la parte 3 del programa: cuántas veces pasa del 80 %. Un buen clasificador duda más cuando el problema es más difícil.

   </details>

3. Enseña a decir «ninguna»: añade como cuarta clase cien puntos repartidos al azar entre 2 y 25 cm. ¿Qué pasa con el huevo? ¿Y con el melón?

   <details><summary>Pista</summary>

   El melón se arregla, porque queda lejos de todo. El huevo no: este modelo solo traza rectas, y «ninguna» rodea a las demás frutas. Para eso hace falta una red como la del módulo 2.

   </details>

## Para saber más

- [The regression analysis of binary sequences](https://doi.org/10.1111/j.2517-6161.1958.tb00292.x) (Cox, 1958). Uno de los trabajos que dieron forma a la regresión logística.
- [On Calibration of Modern Neural Networks](https://arxiv.org/abs/1706.04599) (Guo y otros, 2017). Muchas redes modernas dicen porcentajes más altos de lo que aciertan, y una forma sencilla de corregirlo.
