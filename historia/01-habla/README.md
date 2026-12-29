# 1 · Que hable

Tu asistente se enciende y no dice nada. Vas a enseñarle a juntar palabras.

<!-- escena -->
> **Sancho Panza:** Bienvenido a Ínsula Barataria. Yo dirijo esto, que ya es decir. Aquí todo el mundo pregunta lo mismo veinte veces al día, y yo quiero un asistente que conteste.
>
> **Sancho Panza:** El manual dice que se llama Cide Hamete y que ya funciona. No funciona. No existe. Lo escribí yo por ir adelantando.
>
> **Sancho Panza:** Que hable, para empezar. Lo que diga ya lo miraremos.
<!-- /escena -->

## La idea

Un modelo de lenguaje hace una cosa: mirar lo que hay escrito y elegir cómo sigue. El tuyo será el más pequeño posible. Lee los documentos de la empresa y apunta, para cada palabra, cuáles han venido detrás.

Si detrás de «el» ha visto «pedido» dos veces y «hotel» una, al escribir «el» seguirá con «pedido» dos de cada tres veces. Con esa tabla ya puede hablar: elige una palabra, mira qué viene detrás, elige una al azar y vuelve a empezar.

## Tu pieza

La función `aprender` construye esa tabla. El resto, elegir al azar y encadenar, ya está puesto.

<!-- pieza -->
Completa [`inicial.py`](inicial.py). Si te atascas, hay una [pista](pista.md) y una [solución](solucion.py). En la web se escribe y se corrige ahí mismo.
<!-- /pieza -->

## Habla con él

<!-- charla: ¿Cuántos días de vacaciones tengo? | ¿Quién dirige el equipo Rucio? | Buenos días -->
<!-- /charla -->

## Qué acaba de pasar

Habla. Las frases suenan a manual de empresa y no significan nada. Tu modelo sabe qué palabras van juntas, pero no sabe si lo que dice es verdad.

Un modelo grande hace lo mismo con una memoria enorme y mirando mucho más atrás que una palabra. Suena mejor y acierta mucho más, pero la pregunta que contesta por dentro sigue siendo «¿qué viene ahora?».

Cómo se parte el texto en piezas está en el [módulo 4](../../modulos/04-tokenizacion/README.md), y cómo se elige la siguiente, en el [módulo 8](../../modulos/08-generacion/README.md).
