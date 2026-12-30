# Compone una melodía

Toca cuatro notas al piano y una red pequeña sigue la canción, con sus acordes. También compone sola. Es el mismo GPT que en este curso escribe letra a letra como el Quijote, sin cambiarle una línea.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/compone-una-melodia.html"><img src="../../docs/readme/proyectos/compone-una-melodia.gif" width="640" alt="Compone una melodía: Toca cuatro notas y un GPT sigue la canción."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: componer -->
**Laboratorio.** [Empieza una melodía y deja que la red la siga](https://xfloki.github.io/ia-desde-dentro/proyectos/compone-una-melodia.html#laboratorio)
<!-- /laboratorio -->

En tu ordenador deja la canción en un archivo que se abre con cualquier reproductor:

```bash
python proyectos/compone-una-melodia/componer.py                    # una giga, en melodia.wav
python proyectos/compone-una-melodia/componer.py 3/4 --semilla 5    # un vals
python proyectos/compone-una-melodia/componer.py --examen           # ¿sabe música? ¿copia?
```

La primera vez descarga las partituras (0,6 MB). El examen tarda un par de minutos.

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | Nuestra, entrenada desde cero. Es el mismo GPT del [módulo 7](../../modulos/07-transformer/README.md), con notas en vez de letras. |
| ¿Con qué aprendió? | Con 915 piezas de música tradicional inglesa, escocesa e irlandesa, durante doce minutos. |
| ¿Qué sabe hacer? | Calcular qué nota o qué acorde puede venir después. |
| ¿Por qué falla? | Solo recuerda unos ocho compases, así que divaga. Y todo lo lleva al único estilo que conoce. |

## Cómo funciona

**La música se escribe como un texto.** Cada nota es una palabra que dice su altura y lo que dura: `67:12` es un Sol que dura una negra. También son palabras los acordes, la barra que separa los compases y «fin». Una canción es una lista de esas palabras. Aquí son los tokens del [módulo 4](../../modulos/04-tokenizacion/README.md), elegidos a mano.

**Y un GPT aprende a seguir textos.** Lee las últimas 96 fichas y reparte probabilidad entre las 183 que conoce. Se sortea una, se añade y se repite. La red es la del [módulo 7](../../modulos/07-transformer/README.md): no sabe que lo que lee es música. En el laboratorio, el piano enseña cuánta probabilidad da a cada tecla antes de tocar.

**Todo en la misma tonalidad.** Antes de aprender, cada pieza se mueve entera a Do mayor o La menor. A nosotros nos suena igual, y a ella le ahorra aprender doce veces lo mismo. Con solo 915 piezas, ese ahorro cuenta.

## ¿Compone, o repite lo que ha oído?

Tiene 376.800 parámetros y aprendió con 915 piezas durante doce minutos. Otras 48 se apartaron para el examen.

**Adivina la siguiente ficha mucho mejor que contar.** En piezas que no ha visto, duda como si eligiera entre 6,0 fichas igual de probables. Contar qué suele venir detrás de las tres fichas anteriores deja la duda en 11,7.

| 100 melodías de cada | Compases justos | Notas de la escala | Copia más larga, mediana | Copia más larga, máxima |
|---|---|---|---|---|
| Personas, piezas que no ha visto | 95 % | 98 % | 9 notas | 37 notas |
| La red, atrevimiento 0,6 | 40 % | 100 % | 9 | 14 |
| La red, atrevimiento 0,9 | 45 % | 100 % | 8 | 15 |
| La red, atrevimiento 1,2 | 30 % | 99 % | 8 | 14 |
| La red con la regla del compás | **100 %** | 100 % | 8 | 14 |

**No copia.** La «copia más larga» es el trozo de notas seguidas más largo que también está, igual, en alguna de las piezas con las que aprendió. En sus melodías es de 8 notas, como en las de personas que no ha visto: ese es el tamaño de las frases típicas de esta música, que todo el mundo repite. Nunca pasa de 15.

**Pero no sabe contar.** Más de la mitad de sus compases duran de más o de menos. Lo que dura un compás depende de todas las notas desde la última barra, y doce minutos no le bastan para aprenderlo. Una regla de cuatro líneas lo arregla: no deja que una nota se pase del compás ni que la barra llegue antes de tiempo. En el laboratorio viene puesta, y puedes quitarla para oír la diferencia.

Esa regla no es parte de la red. Es lo que se hace también con los modelos grandes cuando la salida tiene que cumplir una forma, por ejemplo un JSON válido: se prohíben a mano las fichas que la romperían ([módulo 11](../../modulos/11-prompting/README.md)).

## Dónde falla

**No tiene plan.** Ve 96 fichas, que son unos ocho compases. Una canción de verdad presenta una melodía, se va y vuelve a ella. Esta no puede volver a algo que ya no ve, y por eso parece que divaga.

**Solo conoce un estilo.** Ha leído danzas inglesas, escocesas e irlandesas. Si empiezas con algo que no se le parece, lo llevará a su terreno.

**No sabe si es bonito.** Sabe qué nota suele venir detrás. Las que nos gustan de verdad a menudo son las que no solían venir.

## Para seguir

- **Sin programar.** Pulsa «Empezar yo», toca el principio de una canción que te sepas y deja que siga ella. Luego sube el atrevimiento al máximo y repite.
- Quita la regla (`contar=False`) y entrénala una hora. ¿Aprende a contar sola?
- Deja las piezas en su tonalidad original (`mueve = 0`) y repite el examen. ¿Cuánto cuesta?
- Cambia el sonido: en `sonar`, cada nota es una suma de cuatro senos.

Partituras: [Nottingham Music Database](https://github.com/jukedeck/nottingham-dataset), reunida por Eric Foxley y corregida por Jukedeck. El programa las descarga; no se incluyen en el repositorio. Los pesos de la red sí.
