# Adivina tu animal

Piensa en un animal y contesta sí o no. El programa lo adivina en unas nueve preguntas, y nadie le ha dicho en qué orden hacerlas: cada vez elige la que más espera aprender. Si falla, le dices cuál era y lo aprende.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/adivina-tu-animal.html"><img src="../../docs/readme/proyectos/adivina-tu-animal.gif" width="640" alt="Adivina tu animal: Piensa en un animal: lo adivina en unas nueve preguntas."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: animal -->
**Laboratorio.** [Piensa en un animal y mira por qué elige cada pregunta](https://xfloki.github.io/ia-desde-dentro/proyectos/adivina-tu-animal.html#laboratorio)
<!-- /laboratorio -->

En tu ordenador no necesita nada más que Python:

```bash
python proyectos/adivina-tu-animal/animal.py              # a jugar: sí, no o no sé
python proyectos/adivina-tu-animal/animal.py --arbol      # todas sus preguntas, en forma de árbol
python proyectos/adivina-tu-animal/animal.py --examen     # ¿cuántas preguntas necesita? ¿y si te equivocas?
```

Lo que le enseñas se guarda en `aprendidos.json`, junto al programa. En la web, en tu navegador.

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | Nuestro, hecho desde cero. No es una red: es una tabla y una regla para cambiar de idea. |
| ¿Con qué aprendió? | La tabla está escrita a mano: 54 animales y 19 preguntas. Si falla, le dices cuál era y lo añade. |
| ¿Qué sabe hacer? | Elegir la pregunta que más enseña y repartir el 100 % entre los animales que conoce. |
| ¿Por qué falla? | Si piensas en uno que no está en la tabla, dirá el que más se le parezca. |

## Cómo funciona

**Una tabla.** Conoce 54 animales y 19 preguntas, en [`animales.json`](animales.json). Para cada animal y cada pregunta hay un 1 (sí), un 0 (no) o un 0,5 (a veces, o depende de a quién preguntes: ¿un oso come sobre todo carne?).

**Una probabilidad por animal.** Al empezar, todos valen lo mismo: 1 entre 54. Cada respuesta multiplica la de cada animal por lo bien que encaja. Si dices que vuela, el águila se multiplica por 0,95 y el elefante por 0,05. Luego todo se reparte otra vez para que sume 1. Es la regla de Bayes, explicada en la guía [Clasificar](../../guias/clasificar.md#otra-forma-cambiar-de-idea-con-cada-pista).

**Por qué 0,95 y no 1.** Porque te puedes equivocar, o pensar distinto que la tabla. Con 1, un solo «no» mal dado borra al animal correcto para siempre. Con 0,95 solo lo hunde, y si las demás respuestas encajan con él, vuelve a subir.

**Qué preguntar: la que más bits promete.** Un bit es lo que aprendes con una pregunta de sí o no cuya respuesta no podías adivinar: la que parte a los candidatos en dos mitades justas. Para 54 animales hacen falta como poco log2(54) = 5,8. Antes de cada pregunta calcula cuánto dudará, de media, tras oír la respuesta, y elige la que más reduce esa duda (la **entropía**). Al principio gana «¿Anda a cuatro patas?», que separa casi por la mitad; «¿Tiene caparazón o concha?» casi siempre dice «no» y enseña poco.

**Eso es un árbol de decisión.** Si contestas siempre bien, las preguntas que hace dependen solo de las respuestas anteriores: es un árbol, como los del [módulo 31](../../modulos/31-arboles-y-tablas/README.md), y `--arbol` lo dibuja entero. Allí el árbol se construye con datos de miles de personas; aquí, con la tabla, y el criterio es el mismo: la pregunta que deja los grupos más puros.

**Cuándo se lanza.** Cuando un animal pasa del 90 %, cuando ninguna pregunta enseña ya nada, o a las veinte.

## ¿Acierta?

`--examen` juega con cada uno de los 54 animales, veinte veces, contestando como dice la tabla. Donde la tabla dice «a veces», contesta a cara o cruz.

| Cómo juega | Acierta | Preguntas |
|---|---|---|
| Siempre en el mismo orden, tachando a los que no encajan | 93 % | 12,6 |
| La pregunta que más enseña, tachando | 95 % | 6,2 |
| La pregunta que más enseña, tachando, y tú fallas 1 de cada 10 | 51 % | 6,0 |
| La pregunta que más enseña, perdonando (0,95) | 95 % | 9,1 |
| La pregunta que más enseña, perdonando, y tú fallas 1 de cada 10 | **66 %** | 11,6 |

**Elegir bien la pregunta ahorra la mitad.** De 12,6 a 6,2, muy cerca del mínimo de 5,8. Es una media: según el animal, de 4 a 10.

**Perdonar cuesta preguntas y compra aciertos.** Si contestas siempre bien, perdonar solo te hace contestar dos o tres preguntas más, porque no se fía hasta que varias respuestas coinciden. Pero si fallas una de cada diez, tachar sin piedad acierta la mitad de las veces, y perdonar, dos de cada tres. En el laboratorio puedes cambiar de modo y equivocarte a propósito.

## Dónde falla

**Sabe lo que pone la tabla.** Si para ti la araña no come carne, o crees que el cerdo vive en el campo, contestas distinto que la tabla y le cuesta más. Con «no sé» se salta la pregunta sin cambiar de idea.

**Animales gemelos.** Con estas 19 preguntas, el lobo y el perro solo se distinguen por si viven con personas y si salen de noche. Si piensas en un zorro, que no conoce, acabará diciendo lobo, y con razón: para sus preguntas son iguales. Cuando le enseñes el zorro, apuntará tus respuestas, pero si no añades una pregunta nueva no podrá separarlos.

**Aprender de una sola partida es poco.** De un animal nuevo solo sabe lo que le contestaste esa vez; lo demás queda a 0,5, y ese «quizá» pesa en contra cuando otros animales encajan del todo. Por eso, al enseñárselo, te ofrece contestar las preguntas que no te hizo. Lo hemos medido quitando cada animal de la tabla, enseñándoselo tras fallar y jugando otra vez: solo con las respuestas de la partida lo encuentra el 64 % de las veces; contestando también las que faltaban, el 95 %. Los programas de este tipo que funcionan bien juntan las respuestas de miles de partidas, y entonces la tabla son frecuencias de verdad, no unos y ceros escritos a mano.

**Las preguntas no salen de los datos.** Elige entre las 19 que hay. Inventar preguntas nuevas, como hacen los árboles del módulo 31 al probar cortes, necesitaría muchos más ejemplos.

## Para seguir

- **Sin programar.** Juega con «Tacha sin piedad» y equivócate una vez a propósito. Luego lo mismo con «Me perdona errores». ¿Cuándo lo encuentra?
- Cambia `FIABLE` a 0,8 o a 0,99 y vuelve a pasar `--examen`. ¿Qué pasa con las preguntas y con los aciertos si fallas 1 de 10?
- Añade una pregunta que separe el perro del lobo y comprueba con `--arbol` dónde la usa.
- En vez de la pregunta que más bits promete, elige una al azar entre las tres mejores. ¿Cuántas preguntas más hacen falta? Así se ve cuánto vale pensar la pregunta.
