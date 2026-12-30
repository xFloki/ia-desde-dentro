# Tu propio GPT

Entrena un modelo de lenguaje con el texto que quieras y descubre si aprende o copia.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/tu-propio-gpt.html"><img src="../../docs/readme/proyectos/tu-propio-gpt.gif" width="640" alt="Tu propio GPT: Entrena un GPT con tu texto y mira si aprende o copia."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: migpt -->
**Laboratorio.** [Entrena un GPT con tu texto, aquí mismo](https://xfloki.github.io/ia-desde-dentro/proyectos/tu-propio-gpt.html#laboratorio)
<!-- /laboratorio -->

El del navegador es más pequeño y aprende en un par de minutos. Para uno mejor, usa el programa:

```bash
python proyectos/tu-propio-gpt/mi_gpt.py entrenar mi_texto.txt --minutos 10
python proyectos/tu-propio-gpt/mi_gpt.py escribir "Había una vez"
python proyectos/tu-propio-gpt/mi_gpt.py examinar mi_texto.txt
```

Necesitas un archivo de texto con al menos 20.000 letras, y mejor si pasa de 200.000. Sirven tus diarios, las letras de un grupo, un libro sin derechos o tus mensajes exportados. Si no tienes nada a mano, usa `datos/quijote.txt`. Todo ocurre en tu ordenador.

Le das un tiempo en vez de un número de pasos, porque el tiempo es lo que tienes. Si te quedas corto, `--seguir` continúa donde lo dejaste.

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | Tuya. El programa es nuestro, y la red empieza en blanco y se entrena delante de ti. No es ChatGPT ni parte de él. |
| ¿Con qué aprendió? | Solo con el texto que le des. Si no tienes uno, con el Quijote. |
| ¿Qué sabe hacer? | Calcular qué letra puede venir después. |
| ¿Por qué falla? | Es diminuta y ha leído muy poco. Aprende a escribir palabras, pero no sabe de qué habla. |

## Cómo funciona

El modelo es el del [módulo 7](../../modulos/07-transformer/README.md): lee 96 letras y adivina la siguiente. El programa añade lo que hace falta para usarlo con cualquier texto:

- **Limpia.** Quita las letras que salen menos de 20 veces, que ocupan sitio y no da tiempo a aprender.
- **Reserva un examen.** Aparta un 5 % repartido por todo el texto. Si apartara solo el final, y el final fuera distinto, la nota engañaría.
- **Guarda el mejor.** Si a mitad empieza a memorizar, la nota del examen empeora y se conserva el de antes.
- **Se compara con un rival tonto.** Un programa que cuenta qué letra suele venir detrás de las últimas cinco, sin red ninguna.

## Qué tal lo hace

Con el Quijote y dos núcleos de un ordenador normal. La pérdida mide la sorpresa, y a la derecha está traducida: entre cuántas letras duda.

| Quién adivina | Pérdida | Duda entre |
|---|---|---|
| Al azar | 4,22 | 68 letras |
| Contar la letra anterior | 2,24 | 9,4 letras |
| Contar las tres anteriores | 1,54 | 4,7 letras |
| Contar las cinco anteriores | 1,34 | 3,8 letras |
| Tu GPT, medio minuto (tamaño mini) | 1,71 | 5,6 letras |
| **Tu GPT, 10 minutos** | **1,32** | **3,7 letras** |

Diez minutos de entrenamiento le ganan por muy poco a contar. No es un fallo: contar cinco letras es un rival serio con un texto así, y conviene saberlo antes de presumir. La diferencia es que al contador no le sirve de nada tener más tiempo. Con más letras de contexto casi nunca ha visto la combinación exacta, mientras que la red sigue bajando si le das más tiempo y más texto.

De lo que escribe, el 86 % de las palabras existen en el original. El trozo más largo copiado tal cual es « respondió don Quijote », así que no está recitando.

## Dónde falla

**Ortografía sí, sentido no.** Aprende a escribir palabras y a puntuar. No sabe de qué habla.

**Con poco texto, copia.** Si tu archivo es corto, mira qué dice `examinar` del trozo más largo copiado. Si pasa de una frase, está recitando.

**Lo que lee, lo puede repetir.** Si lo entrenas con mensajes privados, puede soltar trozos de ellos. No compartas el archivo del modelo si no compartirías el texto.

## Para seguir

- **Sin programar.** En la página, pégale un texto corto y repetido y mira cuándo empieza a copiar frases enteras.
- Entrena con dos autores distintos y pídele a cada modelo que continúe la misma frase.
- Da 30 minutos y compara. La pérdida sigue bajando, pero cada vez menos ([módulo 26](../../modulos/26-preentrenamiento-y-escala/README.md)).
- Prueba `--temperatura 0.3` y `1.2` ([módulo 8](../../modulos/08-generacion/README.md)).
