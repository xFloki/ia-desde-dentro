# Empieza aquí

Qué es la inteligencia artificial, cómo aprende y qué hay dentro de ChatGPT. Sin fórmulas ni código, en diez minutos.

## Qué es la IA

Llamamos inteligencia artificial a los programas que hacen cosas que, hechas por una persona, diríamos que piden inteligencia: entender una frase, reconocer una cara, jugar bien al ajedrez.

Es un nombre muy grande, y dentro caben cosas muy distintas. Unas están dentro de otras:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../docs/diagramas/guia-tipos-de-ia-oscuro.svg">
  <img alt="Cuatro recuadros, uno dentro de otro. Inteligencia artificial: también reglas escritas a mano, como un ajedrez clásico. Dentro, aprendizaje automático: aprende de ejemplos, como un filtro de correo basura. Dentro, redes neuronales: capas de cuentas sencillas, como la que adivina dibujos. Dentro, modelos de lenguaje: continúan un texto, como los que hay en ChatGPT." src="../docs/diagramas/guia-tipos-de-ia-claro.svg" width="640">
</picture>

Cuando hoy alguien dice «la IA», casi siempre habla del recuadro más pequeño. Este curso los recorre todos.

## Reglas o ejemplos

Imagina que quieres un programa que reconozca gatos dibujados. Puedes escribir las reglas tú: «si hay dos picos encima de un círculo, es un gato». Funciona hasta que alguien dibuja un gato de lado.

La otra forma es no escribir ninguna regla. Le enseñas miles de dibujos, cada uno con su nombre, y dejas que ajuste solo sus cuentas hasta que acierte. Eso es **aprender**, y es lo que hacen casi todos los programas de este curso.

<!-- pregunta: apuesta -->
**Una red ha aprendido con cincuenta cosas distintas y la letra A no es ninguna de ellas. Dibujas una A. ¿Qué contesta?**

- **A.** Que no sabe lo que es
- **B.** Una de las cincuenta que conoce
- **C.** Que es una letra

<details><summary>Respuesta</summary>

**B.** Solo puede contestar con lo que le enseñaron. Dirá, por ejemplo, «escalera», y puede decirlo muy segura. [Pruébalo aquí](../proyectos/adivina-mi-dibujo/README.md).

</details>
<!-- /pregunta -->

## Entrenar no es usar

Es la diferencia que más confunde, y la que más aclara cuando se ve.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../docs/diagramas/guia-entrenar-y-usar-oscuro.svg">
  <img alt="Entrenar, una vez: muchos ejemplos pasan por la red, se mide cuánto falla, se corrigen sus números y se repite. El resultado es un archivo de números. Usar, cada vez: tu dibujo entra en la red, que usa ese archivo sin cambiarlo, y sale una respuesta." src="../docs/diagramas/guia-entrenar-y-usar-claro.svg" width="640">
</picture>

Una red es una cuenta muy larga con muchos números que se pueden ajustar, como ruedecitas. Se llaman **parámetros** o **pesos**.

| | Entrenar | Usar |
|---|---|---|
| Qué pasa | Ve ejemplos, falla y corrige sus números | Hace la cuenta con tus datos |
| ¿Cambian sus números? | Sí, un poco en cada paso | No |
| Cuánto tarda la de los dibujos | 35 minutos | Un instante |
| Qué necesita | 290.000 dibujos | El tuyo |

Por eso, cuando dibujas y falla, no aprende de ti. Sus números ya están fijos. Hay excepciones, porque a veces los dos pasos van juntos: [Enséñale tus gestos](../proyectos/ensena-tus-gestos/README.md) se entrena delante de ti en segundo y medio.

## Tres formas de aprender

| Forma | Qué recibe | Pruébalo |
|---|---|---|
| Con la respuesta delante (supervisado) | Ejemplos con su solución: este dibujo es un gato | [Dibuja y lo adivina](../proyectos/adivina-mi-dibujo/README.md) |
| Sin respuestas (no supervisado) | Solo datos. Busca qué se parece a qué | [La paleta de tu foto](../proyectos/paleta-de-tu-foto/README.md) |
| Con premios (por refuerzo) | Una nota después de actuar: bien o mal | [La serpiente que aprende](../proyectos/serpiente-que-aprende/README.md) |

Los modelos de lenguaje mezclan varias. Al principio leen texto y tienen que adivinar cómo sigue. La respuesta correcta es la palabra que venía después, así que no hace falta que nadie la escriba.

## Qué hay dentro de ChatGPT

ChatGPT, Gemini o Claude son **programas**. Dentro llevan un **modelo de lenguaje**, que es la parte que aprendió. Alrededor hay más cosas: la pantalla, las normas de la empresa, un buscador, la posibilidad de leer tus archivos.

El modelo hace una sola cosa: mira el texto que hay hasta ahora y calcula qué trocito de palabra puede venir después. Elige uno, lo añade y vuelve a empezar. Así, trozo a trozo, sale la respuesta entera.

Para llegar ahí pasa por varias etapas:

1. **Lee muchísimo.** Con una cantidad enorme de texto aprende a continuar frases. De paso recoge gramática, datos y maneras de razonar, porque todo eso ayuda a adivinar cómo sigue un texto.
2. **Aprende a contestar.** Le enseñan ejemplos de preguntas con buenas respuestas. Antes de esto, a una pregunta podía seguirle con otra pregunta.
3. **Se afina con notas.** Se comparan respuestas, unas gustan más que otras, y se ajusta hacia esas.

El [GPT de este curso](../modulos/07-transformer/README.md) es la misma idea en diminuto: 356.256 parámetros y un solo libro, el Quijote. Los grandes tienen miles de millones y han leído una cantidad enorme de texto, en buena parte de internet.

## Dudas que tiene casi todo el mundo

**¿Entiende lo que dice?** Depende de qué llames entender, y los expertos no se ponen de acuerdo. Lo seguro es cómo trabaja: calcula qué texto encaja. Con eso resuelve problemas que nunca ha visto y también se equivoca en cosas sencillas.

**¿Busca la respuesta en internet?** El modelo solo, no: contesta con lo que quedó en sus números al entrenar. Muchos programas le añaden un buscador, y entonces lee lo que encuentra antes de responder.

**¿Aprende de lo que le escribo?** Mientras habláis, sus números no cambian. Se acuerda de lo que has dicho antes porque el programa le vuelve a pasar la conversación. Otra cosa es que la empresa guarde tus charlas y entrene con ellas una versión futura: depende del servicio y de tus ajustes. [Así lo cuenta OpenAI](https://openai.com/policies/how-your-data-is-used-to-improve-model-performance/) para ChatGPT.

**¿Por qué dice cosas falsas tan tranquila?** Porque busca lo que suena probable, y lo falso a veces suena muy bien. Compruébalo siempre que importe.

**¿Hace falta un ordenador enorme?** Para entrenar uno grande, sí. Para usarlo, depende del tamaño. Todas las redes de este curso se entrenan en un ordenador normal, y las de la web funcionan en tu navegador.

## Por dónde seguir

- **Si quieres jugar primero,** abre [cualquier proyecto](https://xfloki.github.io/ia-desde-dentro/index.html#proyectos). Todos funcionan en el navegador, y cada uno dice con qué aprendió y por qué falla.
- **Si quieres entenderlo sin programar,** lee la parte «La idea» de cada módulo y toca su laboratorio. Empieza por [Aprender de datos](../modulos/01-aprender-de-datos/README.md) y sigue con [Clasificar](clasificar.md).
- **Si quieres construirlo,** haz el curso en orden. Se da por sabido algo de Python y las matemáticas de bachillerato.

Si te cruzas con una palabra que no conoces, está en el [glosario](https://xfloki.github.io/ia-desde-dentro/glosario.html).
