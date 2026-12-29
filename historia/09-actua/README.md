# 9 · Que haga cosas

La respuesta no siempre está escrita. A veces hay que calcularla.

<!-- escena -->
> **Dorotea Micomicona:** Me voy tres noches a Londres. ¿Cuánto me pagan de hotel como máximo?
>
> **Sancho Panza:** Dice que en Londres el límite sube a 190 euros.
>
> **Dorotea Micomicona:** Por noche. Son tres noches.
>
> **Sancho Panza:** Hija, eso ya es pedirle matemáticas.
<!-- /escena -->

## La idea

Hasta ahora había un solo camino: pregunta, búsqueda y respuesta. Un **agente** da vueltas: decide qué hacer, lo hace, mira el resultado y vuelve a decidir. Para Londres necesita dos pasos: buscar el precio y multiplicar.

El bucle tiene dos seguros. Si una herramienta falla, el error se apunta como un resultado más, para que pueda corregirse. Y hay un número máximo de pasos, para que no se quede dando vueltas.

> [!NOTE]
> Quien decide aquí son unas reglas escritas a mano, no un modelo de lenguaje. Así funciona en tu navegador y siempre igual. Tu bucle no cambiaría si las decisiones las tomara un modelo real.

## Tu pieza

<!-- pieza -->
Completa [`inicial.py`](inicial.py). Si te atascas, hay una [pista](pista.md) y una [solución](solucion.py). En la web se escribe y se corrige ahí mismo.
<!-- /pieza -->

## Habla con él

<!-- charla: ¿Cuánto me pagan como máximo por tres noches de hotel en Londres? | ¿Cuánto me pagan como máximo por dos noches de hotel en Zúrich? | ¿Cuántos días de vacaciones tengo al año? -->
<!-- /charla -->

## Qué acaba de pasar

La nota es <!-- nota: 9 -->15 de 20<!-- /nota -->. Abre los detalles de la respuesta sobre Londres: primero busca y después calcula.

El [módulo 15](../../modulos/15-agentes/README.md) hace este mismo bucle con un modelo de verdad, y enseña qué se rompe cuando los pasos son muchos.
