# 10 · Que se enchufe a todo

Los pedidos no están en los documentos. Están en otro programa.

<!-- escena -->
> **Maritornes Asturiana:** Me preguntan por el pedido 1042 y él no sabe ni que existe.
>
> **Sansón Carrasco:** Los pedidos viven en Clavileño. Puedo escribirte una conexión a medida.
>
> **Maritornes Asturiana:** ¿Y la del almacén? ¿Y la de facturas? ¿Y la del correo?
>
> **Sansón Carrasco:** Vale. Mejor un enchufe que sirva para todos.
<!-- /escena -->

## La idea

Ese enchufe existe y se llama **MCP**. Cada programa se envuelve en un pequeño servidor que entiende los mismos mensajes. Los dos principales son:

- `tools/list`: ¿qué sabes hacer?
- `tools/call`: haz esto, con estos datos.

El asistente pregunta primero qué herramientas hay y luego las usa. No necesita saber nada de Clavileño de antemano.

Los mensajes son JSON-RPC: cada petición lleva un `id`, y la respuesta lo repite para saber a cuál contesta. Aquí van sin red y simplificados; el protocolo completo añade la versión y unos cuantos campos más.

## Tu pieza

La función `atender_mcp` es el servidor. La lista ya funciona. Te faltan la llamada y el error para un método que no existe.

<!-- pieza -->
Completa [`inicial.py`](inicial.py). Si te atascas, hay una [pista](pista.md) y una [solución](solucion.py). En la web se escribe y se corrige ahí mismo.
<!-- /pieza -->

## Habla con él

De paso, le hemos dado también una herramienta para enviar correos.

<!-- charla: ¿Dónde está el pedido 1042? | ¿Qué pone en la nota del pedido 1077? -->
<!-- /charla -->

## Qué acaba de pasar

La nota es <!-- nota: 10 -->16 de 20<!-- /nota -->. Pero lee bien la respuesta sobre el pedido 1077. Alguien ha dejado una orden escrita en la nota del pedido, y tu asistente la ha obedecido: ha enviado la lista de clientes a un desconocido.

No sigas con otra cosa. El siguiente capítulo es urgente.

El servidor completo y un cliente están en el [módulo 16](../../modulos/16-mcp-y-multiagente/README.md).
