# 11 · Prompting y salidas estructuradas

¿Cómo se consigue una respuesta que un programa pueda leer? Se pide con claridad, se comprueba con código y, si hace falta, se le impide al modelo escribir algo no válido.

Conviene haber leído antes [Generación de texto](../08-generacion/README.md).

## La idea

Tienes miles de reseñas y quieres una tabla con producto, sentimiento y puntuación. Le pides JSON al modelo y contesta:

> Claro, aquí tienes: {"producto": "auriculares", "sentimiento": "malo", "puntuacion": 9}

Es amable y no sirve. Tu programa no espera el «Claro, aquí tienes», el sentimiento «malo» no está en la lista y la puntuación máxima era 5. Una persona lo entendería. Un programa se rompe, o peor, lo guarda.

<!-- pregunta: apuesta -->
**Se obliga al modelo a elegir entre «Sancho», «Rocinante» y «Figura», sin poder escribir nada más. ¿Qué garantiza eso?**

- **A.** Que la respuesta es correcta
- **B.** Que la respuesta es una de las tres
- **C.** Que el modelo entiende la pregunta

<details><summary>Respuesta</summary>

**B.** Solo garantiza la forma. En el programa de este módulo, a «Subió sobre » responde «Sancho». Es una opción válida, y está mal.

</details>
<!-- /pregunta -->

## Cómo funciona

### Un prompt es una especificación

Lo que mejor funciona se parece a un buen encargo a alguien listo que acaba de llegar:

1. **Qué quieres y para qué.** «Extraes datos de reseñas para un panel de calidad».
2. **El formato exacto**, con el esquema delante.
3. **Uno o varios ejemplos**, que incluyan algún caso dudoso.
4. **Los datos, separados de las instrucciones**, por ejemplo entre etiquetas `<resena>`.

Lo estable va primero y lo que cambia al final. Es más claro y además más barato, porque muchos proveedores cobran menos por un principio repetido (lo verás en [Inferencia](../21-inferencia/README.md)).

### Validar y reintentar

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/11-validar-y-reintentar-oscuro.svg">
  <img alt="La plantilla con los datos va al LLM. Un validador comprueba la respuesta con un esquema. Si es válida, sale el JSON; si no, el mensaje de error vuelve al LLM; tras varios intentos se usa un plan B." src="../../docs/diagramas/11-validar-y-reintentar-claro.svg" width="640">
</picture>

El modelo propone y el código decide. Si la respuesta no cumple el esquema, se le devuelve el error concreto. «El sentimiento debe ser positivo, neutro o negativo» se corrige a la primera. «Está mal» no.

### Decodificación restringida

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/11-decodificacion-restringida-oscuro.svg">
  <img alt="Tras escribir la clave edad en un JSON, el modelo propone treinta, 30, comillas y 3. La gramática solo permite números: las demás opciones quedan a cero y la probabilidad se reparte entre 30 y 3." src="../../docs/diagramas/11-decodificacion-restringida-claro.svg" width="640">
</picture>

Se puede ir más lejos. En cada paso, el programa sabe qué letras mantendrían un JSON válido. Se pone a cero la probabilidad de las demás y se sortea entre las que quedan. El formato no se puede romper, salvo que la respuesta se corte por llegar al límite de longitud. Es lo que hacen por dentro las salidas estructuradas que ofrecen muchos proveedores.

<!-- animacion: salida-estructurada -->
<img alt="Antes de cada elección del modelo, un esquema tacha las fichas que romperían el formato. El modelo elige entre las que quedan y el JSON se completa ficha a ficha." src="../../docs/animaciones/gif/salida-estructurada.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/11-prompting.html#animacion)
<!-- /animacion -->

<!-- laboratorio: restringida -->
**Laboratorio.** [Obliga al GPT del Quijote a elegir entre tus opciones](https://xfloki.github.io/ia-desde-dentro/modulos/11-prompting.html#laboratorio)
<!-- /laboratorio -->

### Pensar antes de responder

Para tareas con varios pasos ayuda pedir el razonamiento antes del resultado, y no después: el modelo escribe de izquierda a derecha, y lo ya escrito le sirve de apoyo. Muchos modelos actuales lo hacen solos. El [módulo 23](../23-razonamiento/README.md) mide por qué funciona.

## En el código

```bash
python modulos/11-prompting/prompting.py            # modelo simulado, sin red
python modulos/11-prompting/prompting.py --claude   # con un modelo real
```

El modelo simulado se equivoca a propósito la primera vez, para enseñar el ciclo ([`prompting.py`](prompting.py)):

```text
intento 1: Claro, aquí tienes: {"producto": "auriculares", "sentimiento": "malo", "puntuacion": 9}
   -> 'sentimiento' debe ser uno de ['positivo', 'neutro', 'negativo']; 'puntuacion' fuera de rango
intento 2: {"producto": "auriculares", "sentimiento": "negativo", "puntuacion": 2}
   -> válido
```

La restricción de letras es una suma. Lo prohibido recibe $-\infty$:

```python
mascara = np.full(len(logits), -np.inf)
for c in permitidos:
    mascara[vocab.a_id[c]] = 0
escrito += vocab.letras[int(np.argmax(logits + mascara))]
```

Aplicada al GPT del Quijote, eligiendo entre tres palabras:

| Comienzo | Elige | ¿Tiene sentido? |
|---|---|---|
| —Señor —respondió | Sancho | Sí |
| el Caballero de la Triste | Figura | Sí |
| Subió sobre | Sancho | No: tocaba Rocinante |

En producción, usa las salidas estructuradas de tu proveedor o una biblioteca como Outlines, y Pydantic para validar. Consulta cómo conectar un modelo real en el [README principal](../../README.md#con-un-modelo-de-verdad).

## Dónde falla

**Un JSON válido puede ser mentira.** El esquema comprueba tipos, no hechos. Hay que evaluar aparte si el contenido es correcto.

**Forzar el formato puede empeorar la respuesta.** Si el primer campo es `resultado`, el modelo tiene que decidir antes de pensar. Pon el razonamiento delante.

**Los prompts se rompen solos.** Al cambiar de modelo, lo que funcionaba deja de hacerlo. Guarda el prompt en el repositorio, con su versión y sus casos de prueba.

**Delimitar no es blindar.** Las etiquetas ayudan al modelo a distinguir datos de órdenes, pero un texto malicioso puede engañarlo igual. Está en [Seguridad](../22-seguridad/README.md).

## Ejercicios

1. Añade al esquema un campo `cita` y valida que ese texto aparece tal cual en la reseña. ¿Qué tipo de invención detecta?

   <details><summary>Pista</summary>

   Es una comprobación de una línea, `dato["cita"] in resena`, y caza buena parte de lo inventado.

   </details>

2. Haz que `elegir_opcion` devuelva también la probabilidad de cada opción. ¿Cuánto dudaba con «Subió sobre»?

   <details><summary>Pista</summary>

   La probabilidad de una palabra es el producto de las de sus letras. Al comparar palabras de distinta longitud, piensa si quieres la suma o la media de los logaritmos.

   </details>

3. Escribe diez reseñas difíciles (irónicas, mixtas, sin producto) y mide cuántas acierta un modelo real con cero, dos y cinco ejemplos en el prompt.

   <details><summary>Pista</summary>

   Diez casos dan una idea, no una conclusión. El [módulo 20](../20-evaluacion/README.md) enseña cuánto te puedes fiar.

   </details>

## Para saber más

- [Chain-of-Thought Prompting](https://arxiv.org/abs/2201.11903) (Wei y otros, 2022). Pedir los pasos intermedios.
- [Efficient Guided Generation for Large Language Models](https://arxiv.org/abs/2307.09702) (Willard y Louf, 2023). Cómo restringir la salida sin perder velocidad.
- [GEPA](https://arxiv.org/abs/2507.19457) (Agrawal y otros, 2025). Prompts que se mejoran de forma automática contra una evaluación.
