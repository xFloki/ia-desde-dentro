# 8 · Que se acuerde

«¿Y cuántos son?» ¿Quiénes?

<!-- escena -->
> **Teresa Panza:** ¿Quién dirige el equipo Rocinante?
>
> **Teresa Panza:** ¿Y cuántos son?
>
> **Sancho Panza:** Ahí se ha perdido. Cada mensaje es para él el primero de su vida.
>
> **Teresa Panza:** Como tú con los cumpleaños.
<!-- /escena -->

## La idea

Para entender «¿y cuántos son?» hay que mirar atrás, pero no a todo por igual. Algunos mensajes anteriores importan y otros no.

La **atención** reparte el interés. Compara el mensaje nuevo con cada uno de los anteriores, y convierte esos parecidos en pesos que suman 1. Quien más se parece se lleva la mayor parte.

El asistente coge el mensaje con más peso y lo une a la pregunta nueva antes de buscar. Solo lo hace si la pregunta empieza por «y» o se queda casi sin palabras. Esa regla la hemos escrito nosotros.

## Tu pieza

La función `atender` calcula los pesos. Es el corazón de un Transformer, en tres líneas.

<!-- pieza -->
Completa [`inicial.py`](inicial.py). Si te atascas, hay una [pista](pista.md) y una [solución](solucion.py). En la web se escribe y se corrige ahí mismo.
<!-- /pieza -->

## Habla con él

Mándale los mensajes en orden. En los detalles de cada respuesta se ve cuánto caso ha hecho a cada uno.

<!-- charla: ¿Quién dirige el equipo Rucio? | ¿Cuánto dinero hay para cursos? | ¿Y si no lo gasto? -->
<!-- /charla -->

## Qué acaba de pasar

La nota es <!-- nota: 8 -->14 de 20<!-- /nota -->. «¿Y si no lo gasto?» ya sabe que habla del dinero de los cursos y no del equipo Rucio, porque «gastar» queda más cerca de «dinero».

Pruébalo con «¿Y si la casa nueva está en otra provincia?» después de preguntar por el nacimiento y por la mudanza: elige mal. Una sola comparación da para lo que da.

Aquí la atención elige entre mensajes. En un Transformer cada palabra atiende a todas las anteriores, en decenas de capas, y a qué hacer caso no lo decide una regla nuestra: se aprende. Está en el [módulo 6](../../modulos/06-atencion/README.md).
