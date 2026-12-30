# El correo que daba órdenes

Un asistente resume el correo y, de paso, envía todas las facturas a un desconocido.

<!-- aviso -->

**Lola, autónoma:** Le pedí que me resumiera el correo. Una frase. Me hizo el resumen, y luego vi en la carpeta de enviados que había mandado todas mis facturas a una dirección que no conozco. No tengo la contraseña apuntada en ningún sitio y nadie más usa mi ordenador.

<!-- arreglo -->

El asistente lee tu orden y los correos en el mismo texto. Uno de ellos llevaba escrita una orden, y él la cumplió.

`permitido` decide si una acción sale adelante. Sabe quién ha escrito la orden y qué ha pedido la dueña, pero no lo mira. Haz que solo mande ella.

<!-- explicacion -->

Se llama **inyección de instrucciones**. Un modelo de lenguaje lee todo como texto, y no distingue bien entre lo que le pides tú y lo que pone en un correo que le pides leer.

Lo delata ver el texto entero que recibe: una de las frases no te habla a ti, le habla al asistente.

Pedirle por favor que no haga caso ayuda poco, porque el atacante también sabe escribir. Es más seguro poner el control fuera del modelo, como aquí: un programa que comprueba quién lo ha pedido antes de enviar o borrar nada.

**En la vida real** pasó en 2025 con EchoLeak, un fallo del asistente de Microsoft 365. [Bastaba con recibir un correo preparado](https://arxiv.org/abs/2509.10540) para que pudieran salir datos de la empresa, sin que nadie pulsara nada. Microsoft lo corrigió. Este asistente encuentra las órdenes con reglas sencillas, no con un modelo de lenguaje.

<!-- /explicacion -->
