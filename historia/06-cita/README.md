# 6 · Que sepa callarse

Contesta a todo. También a lo que no sabe.

<!-- escena -->
> **Dorotea Micomicona:** Le he preguntado si puedo traer al perro a la oficina.
>
> **Quiteria Rico:** No hay ninguna norma sobre perros. ¿Qué te ha dicho?
>
> **Dorotea Micomicona:** Que yo dirijo la aplicación móvil desde Sevilla. Lo he tomado como un sí.
>
> **Quiteria Rico:** Dorotea.
>
> **Dorotea Micomicona:** Ya le he comprado la cama. Azul.
<!-- /escena -->

## La idea

Un buscador siempre encuentra algo: el trozo menos malo. Hay que comprobar que ese trozo contesta de verdad.

La prueba es sencilla. Cada palabra importante de la pregunta tiene que tener pareja en el trozo: ella misma u otra de significado cercano. En «¿puedo llevar a mi perro a la oficina?» hay un trozo para «oficina», pero nada se parece a «perro». Entonces no se contesta.

Y cuando contesta, que lo demuestre: con el nombre del documento y la frase exacta de donde lo saca. Así quien pregunta puede comprobarlo.

## Tu pieza

`citar` decide si hay respuesta y elige la frase que la respalda. Usa la función `cubre` del capítulo anterior.

<!-- pieza -->
Completa [`inicial.py`](inicial.py). Si te atascas, hay una [pista](pista.md) y una [solución](solucion.py). En la web se escribe y se corrige ahí mismo.
<!-- /pieza -->

## Habla con él

<!-- charla: ¿Puedo llevar a mi perro a la oficina? | ¿Hay aparcamiento en la oficina de Sevilla? | ¿Cuánto dinero hay para cursos? -->
<!-- /charla -->

## Qué acaba de pasar

La nota va por <!-- nota: 6 -->10 de 20<!-- /nota -->. Con el perro se calla. Con el aparcamiento no: para él, un aparcamiento se parece lo bastante a otra cosa del párrafo como para darlo por bueno.

Ahí manda el parámetro `minimo`, que decide cuánto se arriesga. Si lo subes, se calla más y deja sin contestar cosas que sí sabe. Si lo bajas, vuelve a inventar. No hay un valor perfecto: hay que elegir qué error prefieres.

Con un modelo de verdad se pide lo mismo por escrito, y se recibe en un formato fijo con campos como `respuesta`, `fuente` y `cita`. Es lo que cuenta el [módulo 11](../../modulos/11-prompting/README.md).
