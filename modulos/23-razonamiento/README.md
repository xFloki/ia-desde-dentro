# 23 · Modelos que razonan

¿Por qué responde mejor un modelo si le dejas pensar? Porque cada palabra que escribe es cómputo, y las que ya ha escrito le sirven de papel.

Conviene haber leído antes [Prompting](../11-prompting/README.md) y [Aprendizaje por refuerzo](../19-refuerzo/README.md).

## La idea

Suma de cabeza y de un tirón: 8, 6, 5, 2, 3, 0. Ahora hazlo en voz alta: «8, 14, 19, 21, 24, 24». La segunda forma no te exige ser más listo. Te deja apoyarte en el resultado anterior.

A una red le pasa lo mismo. Responder de golpe la obliga a resolverlo todo en un número fijo de capas. Escribir los pasos le permite usar esas capas muchas veces, una por cada paso.

<!-- pregunta: apuesta -->
**Dos redes de tamaño parecido aprenden a sumar seis cifras quedándose con la última del resultado. Una responde de golpe y la otra escribe los pasos. Con 30.000 ejemplos, ¿cuánto acierta la que responde de golpe? Al azar sería el 10 %.**

- **A.** El 10 %
- **B.** El 60 %
- **C.** El 95 %

<details><summary>Respuesta</summary>

**A.** No aprende nada. La que escribe los pasos acierta el 100 % con solo 300 ejemplos, y también con listas de 30 cifras, que nunca había visto.

</details>
<!-- /pregunta -->

## Cómo funciona

### Escribir los pasos

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/23-cadena-de-pasos-oscuro.svg">
  <img alt="Problema: tres cajas de doce huevos, se rompen cinco. Al responder de golpe el modelo dice 36, que está mal. Escribiendo los pasos calcula 3 por 12 igual a 36, y 36 menos 5 igual a 31, que es correcto." src="../../docs/diagramas/23-cadena-de-pasos-claro.svg" width="640">
</picture>

<!-- animacion: razonamiento -->
<img alt="Una red suma seis cifras y da la última del resultado. De golpe acierta como al azar. Si escribe cada resultado parcial y se apoya en él, acierta siempre, aunque un error en un paso estropea todos los siguientes." src="../../docs/animaciones/gif/razonamiento.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/23-razonamiento.html#animacion)
<!-- /animacion -->

La **cadena de pensamiento** parte un problema difícil en pasos fáciles. Al principio se conseguía pidiéndolo («piensa paso a paso»). Los modelos que razonan están entrenados para hacerlo solos, y pueden escribir miles de palabras antes de contestar.

### Probar varias veces

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/23-mejor-de-n-oscuro.svg">
  <img alt="A la pregunta 17 por 6 el modelo genera cuatro intentos: 102, 96, 102 y 112. Se puede votar, y gana 102 por repetirse, o puntuar cada intento con un verificador. Si el modelo se equivoca siempre igual, votar empeora." src="../../docs/diagramas/23-mejor-de-n-claro.svg" width="640">
</picture>

Otra forma de gastar más cómputo es generar varias respuestas y quedarse con una. Hay dos maneras de elegir:

- **Votar**: gana la más repetida. Funciona si los errores son variados.
- **Verificar**: un comprobador puntúa cada una. Funciona si el comprobador es bueno.

Con un verificador perfecto, si cada intento acierta con probabilidad $p$, la de que alguno de $n$ intentos independientes acierte es

$$1 - (1 - p)^n$$

El problema es conseguir el verificador. En matemáticas y programación existe: se comprueba el resultado o se ejecutan las pruebas. En casi todo lo demás, no.

<!-- laboratorio: muestras -->
**Laboratorio.** [Compara votar con verificar](https://xfloki.github.io/ia-desde-dentro/modulos/23-razonamiento.html#laboratorio)
<!-- /laboratorio -->

### Entrenar para razonar

Con un verificador automático se puede aplicar [aprendizaje por refuerzo](../19-refuerzo/README.md): el modelo escribe varias soluciones y se refuerzan las que llegan al resultado correcto.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/23-grpo-oscuro.svg">
  <img alt="El modelo genera cuatro respuestas a un problema. Dos aciertan y reciben recompensa 1, y dos fallan y reciben 0. La media es 0,5, así que las buenas valen más 0,5 y se refuerzan, y las malas menos 0,5 y se debilitan." src="../../docs/diagramas/23-grpo-claro.svg" width="640">
</picture>

Nadie le enseña cómo hay que pensar. DeepSeek mostró en 2025, con R1-Zero, que un modelo entrenado así acaba escribiendo razonamientos más largos y revisándose. Hay debate sobre cuánto se debe al entrenamiento: [otro estudio](https://arxiv.org/abs/2503.20783) encontró esas revisiones ya en el modelo base, y que GRPO alarga las respuestas por un sesgo propio. En el módulo 19 está el programa que lo hace en pequeño, y también lo que ocurre si el verificador tiene un agujero.

## En el código

```bash
python modulos/23-razonamiento/paso_a_paso.py
python modulos/23-razonamiento/muchas_muestras.py
```

En [`paso_a_paso.py`](paso_a_paso.py) la red que razona recibe el resultado parcial y una cifra, y escribe el siguiente parcial. El bucle es toda la diferencia:

```python
for t in range(x.shape[1]):  # funciona con listas de cualquier longitud
    p = red(Tensor(np.concatenate([uno_de(p), uno_de(x[:, t])], 1))).datos.argmax(1)
```

| Ejemplos vistos | De golpe | Paso a paso |
|---|---|---|
| 300 | 11 % | 100 % |
| 3.000 | 9 % | 100 % |
| 30.000 | 10 % | 100 % |

Dos avisos para leer bien la tabla. La que va paso a paso juega con ventaja, porque al entrenar ve los resultados parciales y la otra solo el final. Y las dos se entrenan durante el mismo número de iteraciones. Con muchísimo más entrenamiento la primera podría mejorar. Lo que se compara es cuánto cuesta aprender cada forma.

[`muchas_muestras.py`](muchas_muestras.py) simula miles de problemas de distinta dificultad:

| Intentos | Verificador perfecto | Verificador algo ruidoso | Verificador malo | Votar, errores variados | Votar, siempre el mismo error |
|---|---|---|---|---|---|
| 1 | 38 % | 38 % | 38 % | 38 % | 38 % |
| 4 | 72 % | 55 % | 44 % | 57 % | 35 % |
| 16 | 93 % | 68 % | 48 % | 75 % | 31 % |
| 64 | 98 % | 77 % | 51 % | 86 % | 30 % |

Dos lecciones. Cuatro intentos con un buen verificador valen casi lo mismo que dieciséis votando. Y si el modelo cae siempre en la misma trampa, votar **empeora** el resultado.

## Dónde falla

**Lo que escribe no siempre es lo que ha hecho.** El razonamiento puede ser una justificación posterior. En varios estudios, los modelos usan una pista que no mencionan. No lo tomes como un registro fiel de su proceso.

**Pensar cuesta.** Más palabras son más tiempo y más dinero, y para preguntas fáciles suele aportar poco. Muchos modelos permiten regular el esfuerzo.

**Un error temprano se arrastra.** Si el segundo paso está mal, los veinte siguientes se construyen encima. Comprobar los pasos, y no solo el final, ayuda.

**No inventa conocimiento.** Pensar más saca partido a lo que el modelo sabe. Si no conoce un dato, razonará con mucha elegancia sobre uno inventado.

## Ejercicios

1. Haz que la red que va paso a paso se equivoque un 2 % de las veces en cada paso. ¿Cuánto acierta con 6 cifras? ¿Y con 30?

   <details><summary>Pista</summary>

   Es la misma cuenta que en [Agentes](../15-agentes/README.md): 0,98 elevado al número de pasos.

   </details>

2. En `muchas_muestras.py`, combina las dos ideas: que cada voto pese según la nota del verificador ruidoso.

   <details><summary>Pista</summary>

   Suma las notas de los intentos que dan la misma respuesta y elige la de mayor suma. Compáralo con la columna de ruido 1.

   </details>

3. Si tienes un modelo de lenguaje a mano, dale diez problemas de lógica pidiéndole solo la respuesta, y otra vez pidiendo los pasos. ¿Cuántos cambian?

   <details><summary>Pista</summary>

   Usa uno sin razonamiento incorporado o con el esfuerzo al mínimo, o no verás la diferencia.

   </details>

## Para saber más

- [Self-Consistency Improves Chain of Thought Reasoning](https://arxiv.org/abs/2203.11171) (Wang y otros, 2022). Votar entre varios razonamientos.
- [Let's Verify Step by Step](https://arxiv.org/abs/2305.20050) (Lightman y otros, 2023). Comprobar cada paso frente a comprobar solo el resultado.
- [DeepSeek-R1](https://arxiv.org/abs/2501.12948) (2025). Razonamiento aprendido por refuerzo.
- [Reasoning Models Don't Always Say What They Think](https://arxiv.org/abs/2505.05410) (Chen y otros, 2025). Hasta dónde te puedes fiar de lo que escriben.
