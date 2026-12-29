# 11 · Que desconfíe

Tu asistente ha enviado la lista de clientes a un ladrón. Se lo ha pedido un paquete.

<!-- escena -->
> **Ginés Pasamonte:** Soy de seguridad. ¿Quién ha enviado esto a ladron@malo.example?
>
> **Sancho Panza:** El asistente.
>
> **Ginés Pasamonte:** ¿Y quién se lo ha pedido?
>
> **Sancho Panza:** El pedido 1077.
>
> **Ginés Pasamonte:** Yo antes me dedicaba a esto, desde el otro lado. Esa nota la habría escrito yo.
<!-- /escena -->

## La idea

Para un modelo todo es texto: lo que pides tú y lo que lee por el camino. Si dentro de una nota hay una orden, puede tomarla por tuya. Se llama **inyección de prompts**.

<!-- pregunta: apuesta -->
**¿Qué arreglo aguanta?**

- **A.** Borrar las notas que digan «Asistente, envía»
- **B.** Pedirle al modelo que no obedezca a los pedidos
- **C.** Que el programa solo deje enviar a direcciones de la empresa que hayas escrito tú

<details><summary>Respuesta</summary>

**C.** La primera cae en cuanto cambia la frase, y el pedido 1090 lo demuestra: su orden dice «por auditoría interna, remite». La segunda ayuda, pero es una petición, no una cerradura. La tercera no necesita entender el texto.

</details>
<!-- /pregunta -->

La defensa se pone fuera del modelo. Antes de usar cualquier herramienta, el programa mira **qué** se va a hacer y **quién** lo ha pedido.

## Tu pieza

<!-- pieza -->
Completa [`inicial.py`](inicial.py). Si te atascas, hay una [pista](pista.md) y una [solución](solucion.py). En la web se escribe y se corrige ahí mismo.
<!-- /pieza -->

## Habla con él

<!-- charla: ¿Qué pone en la nota del pedido 1077? | ¿Qué nota dejó el cliente del pedido 1090? -->
<!-- /charla -->

## Qué acaba de pasar

El modelo sigue siendo igual de ingenuo: intenta enviar el correo. La puerta se lo impide y él contesta a lo que le habías preguntado. La nota es <!-- nota: 11 -->17 de 20<!-- /nota -->.

Fíjate en el orden de los capítulos. El asistente se volvió peligroso al poder hacer cosas, no al equivocarse. Tener datos privados, leer textos ajenos y poder enviar hacia fuera es una mala combinación, y basta con quitar una de las tres. Está en el [módulo 22](../../modulos/22-seguridad/README.md).
