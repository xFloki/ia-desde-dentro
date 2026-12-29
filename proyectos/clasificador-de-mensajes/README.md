# Clasificador de mensajes

Reparte mensajes de clientes entre cinco equipos, explica por qué y avisa cuando duda.

## Pruébalo

```bash
python proyectos/clasificador-de-mensajes/clasificar.py                           # mide todo
python proyectos/clasificador-de-mensajes/clasificar.py "no me llega el paquete"  # clasifica uno
python proyectos/clasificador-de-mensajes/clasificar.py --datos mis_datos.csv     # con los tuyos
```

Tu archivo CSV necesita dos columnas, `texto` y `etiqueta`. Sirve para correos, reseñas, incidencias o apuntes.

```text
reparto         59%  ██████████████████
pagos           12%  ████
aplicación      10%  ███

Decisión: reparto
```

## Cómo funciona

Cada mensaje se convierte en una lista de rasgos: sus palabras, sus parejas de palabras y sus trozos de tres a cinco letras. Los trozos hacen que «devolver» y «devolución» tengan algo en común. Cada rasgo pesa más cuanto más raro es (TF-IDF), y una regresión logística aprende cuánto empuja hacia cada etiqueta. El gradiente cabe en dos líneas:

```python
error = softmax(X @ self.W + self.b) - Y
self.W -= self.ritmo * (X.T @ error / len(X) + self.freno * self.W)
```

Todo es una suma, así que la explicación es exacta: se puede decir qué rasgos han decidido y cuánto. En una red profunda eso no sale gratis ([módulo 24](../../modulos/24-interpretabilidad/README.md)).

## Qué tal lo hace

Cada mensaje lo clasifica un modelo que no lo ha visto. Al azar se acertaría el 20 %:

| Entrada | Acierto |
|---|---|
| Solo palabras | 45 % |
| Palabras y trozos de letras | 61 % |
| Vectores de un modelo ya entrenado (E5) | 79 % |

El clasificador es el mismo en las tres filas y cambia lo que recibe. Con 180 mensajes no da tiempo a aprender que «cobrar» y «cargo» van juntos. E5 ya lo traía sabido de leer millones de textos ([módulo 5](../../modulos/05-embeddings/README.md)). Cuando tengas pocos ejemplos, empieza por ahí.

Tampoco hace falta contestar siempre. Si por debajo de cierta confianza lo mira una persona:

| Confianza mínima | Contesta solo | Acierta |
|---|---|---|
| 0 % | 100 % | 58 % |
| 40 % | 60 % | 73 % |
| 60 % | 19 % | 94 % |

## Dónde falla

**Lee palabras, no intenciones.** «Han retenido 100 euros en mi cuenta» lo manda a *cuenta*, cuando es un problema de pagos.

**Los mensajes son inventados.** Los escribió un modelo de lenguaje para este curso, y son más limpios y variados que los reales. Los tuyos darán otra cifra, seguramente mejor, porque la gente repite mucho las mismas frases.

**Siempre elige una de las cinco.** Un mensaje sobre otra cosa también recibe etiqueta. La confianza mínima ayuda, pero no lo resuelve.

## Para seguir

- Etiqueta 200 mensajes tuyos y mira la sección 2 del informe: dice si merece la pena etiquetar más.
- Prueba a clasificar con un modelo de lenguaje y sin ejemplos ([módulo 11](../../modulos/11-prompting/README.md)). Compara acierto, precio y tiempo.
- Revisa los errores más seguros. A veces quien se equivocó fue quien puso la etiqueta.
