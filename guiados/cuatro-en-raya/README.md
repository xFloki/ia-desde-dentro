# Un rival que piensa al cuatro en raya

Vas a programar a alguien que te gane. Empieza tirando al azar y acaba imaginando miles de partidas antes de cada jugada. En cada paso juegas contra lo que acabas de escribir.

<!-- pasos -->

## 1. Que caiga

<!-- paso: soltar -->

El tablero son 6 filas de 7 casillas. La fila 0 es la de abajo. Una casilla vacía vale 0, una ficha tuya vale 1 y una del rival, −1.

`soltar` echa una ficha en una columna y devuelve un tablero nuevo. Que sea una copia es importante: dentro de poco el rival va a probar jugadas en su cabeza sin tocar el tablero de verdad.

<!-- juega -->

**Ahora juega tú.** De momento mueves las dos fichas. Llena una columna y comprueba que se apilan.

## 2. Que haya ganador

<!-- paso: ganar -->

En un tablero de 6 × 7 hay exactamente 69 formas de hacer cuatro en raya: en horizontal, en vertical y en las dos diagonales. La lista `LINEAS` ya las tiene todas.

`gana` solo tiene que recorrerlas y ver si alguna está entera del mismo color.

<!-- juega -->

**Ahora juega tú.** Ya tienes rival, aunque tira al azar. No debería costarte mucho ganarle.

## 3. Que remate y tape

<!-- paso: jugada -->

Dos reglas bastan para que deje de ser ridículo. Si puede ganar en esta jugada, gana. Si vas a ganar tú en la siguiente, te tapa.

Fíjate en cómo se escribe: no hace falta reconocer figuras en el tablero. Prueba cada columna, mira qué pasaría y se queda con la que sirve.

<!-- juega -->

**Ahora juega tú.** Intenta ganarle con una trampa doble: tres fichas en la base con los dos extremos libres. Solo puede tapar uno.

## 4. Que ponga nota

<!-- paso: valorar -->

Casi ninguna jugada gana ni pierde en el momento. Para elegir entre las demás hace falta poner nota a un tablero a medias.

La idea: una línea que solo tiene fichas mías todavía puede acabar en cuatro en raya, y vale más cuantas más lleve. Una con fichas de los dos ya no sirve a nadie.

<!-- juega -->

**Ahora juega tú.** Las barras son la nota que le da a cada columna. Este rival tiene buen gusto pero no mira tu respuesta: ¿lo pillas dejándote ganar? Haz que juegue también contra el del paso 3.

## 5. Que piense

<!-- paso: pensar -->

Ahora imagina. Prueba una jugada, después tu mejor respuesta, después su mejor respuesta a la tuya, y así hasta donde llegue. Al final del camino pone la nota del paso 4.

La función se llama a sí misma cambiando de jugador. Como lo que es bueno para uno es malo para el otro, basta con cambiar el signo de la nota. Se llama minimax, y es como jugaban las máquinas de ajedrez durante décadas.

<!-- juega -->

**Ahora juega tú.** Empieza con 1 jugada y sube. Mira cuántos tableros revisa: con cada jugada más, casi siete veces más. Cuando una barra dice «pierde», ya ha visto cómo le ganas por ahí.

## 6. Que no pierda el tiempo

<!-- paso: podar -->

Buena parte de esos tableros no hacía falta mirarlos. Si ya tiene una jugada que le asegura un 5 y en otra descubre que tú puedes dejarle en 2, no necesita saber si además podrías dejarle en 1.

Eso es la poda alfa-beta. `alfa` es lo que ya tiene seguro y `beta`, lo máximo que el otro le va a permitir. Cuando se cruzan, deja de mirar. La jugada que sale es la misma, solo que antes.

<!-- juega -->

**Ahora juega tú.** Con 4 jugadas, compara cuántos tableros mira y cuántos habría mirado sin podar. Luego ponlo en 5 e intenta ganarle.

<!-- /pasos -->

## Ya es tuyo

Has escrito un jugador que busca y valora. Ejecuta `python mi_rival.py` y juega contra él en la terminal. No necesita instalar nada.

**Para seguir por tu cuenta:**

- Cambia la nota de `valorar` y enfrenta las dos versiones con `enfrentar`.
- Haz que recuerde los tableros que ya ha mirado, para no calcularlos dos veces.
- Ponle un límite de tiempo en vez de un número de jugadas.

Este rival juega con reglas que has escrito tú. En [Cuatro en raya](../../proyectos/cuatro-en-raya/README.md) la nota la pone una red que aprendió jugando sola. Pruébalos seguidos.
