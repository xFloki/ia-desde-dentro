# 3 · Que entienda de qué le hablan

Nadie pregunta con las palabras del manual. El manual dice «electricidad» y la gente dice «luz».

<!-- escena -->
> **Dorotea Micomicona:** ¿La empresa me paga la factura de la luz?
>
> **Quiteria Rico:** Viene en «Trabajo en remoto». Pone «electricidad».
>
> **Sancho Panza:** Pues que busque «luz».
>
> **Quiteria Rico:** La palabra «luz» no sale en ningún documento, Sancho. Ni una vez.
<!-- /escena -->

## La idea

Cada palabra se convierte en una flecha, que por dentro es una lista de números. Las palabras que se usan de forma parecida apuntan hacia el mismo lado: «luz» queda cerca de «electricidad», y «sueldo», cerca de «salario». Las flechas ya están calculadas con un modelo de verdad.

Te faltan dos cosas. La flecha de una frase entera, que será la suma de las de sus palabras. Y una manera de medir si dos flechas apuntan al mismo sitio: el **coseno** del ángulo que forman.

No todas las palabras pesan igual. «Empresa» sale en todas partes y no ayuda a distinguir nada, así que `rareza` le da poco peso.

## Tu pieza

<!-- pieza -->
Completa [`inicial.py`](inicial.py). Si te atascas, hay una [pista](pista.md) y una [solución](solucion.py). En la web se escribe y se corrige ahí mismo.
<!-- /pieza -->

## Habla con él

<!-- charla: Me han robado el ordenador | ¿Cuánto puedo gastar en cenar durante un viaje? | ¿La empresa me paga la factura de la luz? -->
<!-- /charla -->

## Qué acaba de pasar

Ahora elige un documento por lo que significa la pregunta. Y contesta con el documento entero, porque no sabe hacer otra cosa.

Con el ordenador robado acierta: elige «Seguridad de la información», aunque ahí no aparece ni «robado» ni «ordenador». Con la luz todavía se equivoca, y eso lo arreglarás dentro de dos capítulos.

Mira la nota: <!-- nota: 3 -->0 de 20<!-- /nota -->. Aunque la respuesta esté dentro, nadie quiere leerse el manual para encontrarla. Si no hubieras puesto el límite de 45 palabras, el examen estaría aplaudiendo.

De dónde salen esas flechas está en el [módulo 5](../../modulos/05-embeddings/README.md).
