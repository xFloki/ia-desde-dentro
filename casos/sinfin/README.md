# El agente que da vueltas

Un agente tenía que reservar tren y hotel. Lleva ocho pasos buscando el mismo tren.

<!-- aviso -->

**Raúl, viajero:** Le pedí al agente que me organizara el viaje a Santander. Me ha gastado el presupuesto entero buscando el tren de las 9:15. Lo encuentra, lo vuelve a buscar, lo encuentra otra vez. Hotel, ninguno.

<!-- arreglo -->

En cada vuelta, el agente lee su historial, decide qué hacer y lo hace. `apuntar` escribe en ese historial. Escribe lo que ha hecho y se olvida de lo que le han contestado.

Añade la respuesta para que el agente sepa que ya tiene tren.

<!-- explicacion -->

Un **agente** es un bucle: leer, decidir, hacer, apuntar. Si no apunta el resultado, la vuelta siguiente empieza con las mismas dudas y toma la misma decisión.

Lo delata leer su historial con sus ojos. Todo lo que él sabe está ahí, y faltaba justo la mitad.

El tope de pasos no arregla nada, pero evita que el error salga caro. Todo agente debería tener uno.

**En la vida real** un agente también puede dar vueltas cuando la herramienta devuelve un error que nadie le enseña, o una respuesta que no entiende. Este decide con reglas sencillas. Con un modelo de lenguaje al mando, el bucle es el mismo.

<!-- /explicacion -->
