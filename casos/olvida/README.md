# La alergia olvidada

Un asistente atiende con toda amabilidad a una clienta y le recomienda justo lo que no puede comer.

<!-- aviso -->

**Darío, encargado de sala:** Una clienta avisó en su primer mensaje de que es alérgica a las nueces. El asistente le contestó que lo tenía en cuenta. Diez mensajes después le recomendó la tarta de nueces, y ni siquiera recordaba su nombre. ¿De qué sirve avisar?

<!-- arreglo -->

El asistente no tiene memoria. Antes de cada respuesta lee la conversación otra vez, y solo le caben 70 palabras. `lo_que_lee` mete los últimos mensajes y deja fuera los más viejos, que es donde estaba la alergia.

Cámbialo para que el aviso siga dentro sin pasarse del tope.

<!-- explicacion -->

Lo que no está en el texto que lee, para él no existe. Ese hueco se llama **ventana de contexto**, y cuando se llena hay que decidir qué se queda fuera. Tirar lo más viejo es lo más cómodo y a veces tira lo más importante.

Lo delata leer el texto exacto que recibió antes de contestar. Muchos fallos de un asistente se explican ahí, y no en el modelo.

Aquí lo importante estaba en el primer mensaje. En general no se sabe dónde estará, y por eso los asistentes apuntan aparte los datos de la persona o van resumiendo lo viejo.

**En la vida real** las ventanas son mucho mayores, pero las conversaciones largas y los documentos también las llenan. Este asistente contesta con reglas sencillas, no con un modelo de lenguaje. El hueco donde lee funciona igual.

<!-- /explicacion -->
