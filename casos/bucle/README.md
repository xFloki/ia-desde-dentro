# El cuento que no avanza

Una IA que escribe cuentos empieza bien y se queda encallada en la misma frase.

<!-- aviso -->

**Lucía, biblioteca infantil:** Le pedimos que siga un cuento para la hora de la lectura. Arranca, y a la segunda línea dice «el lobo y el lobo y el lobo y…» hasta que se acaba la hoja. Los niños se ríen mucho, pero no era la idea.

<!-- arreglo -->

Para cada palabra, la IA calcula cuáles pueden venir después y con qué probabilidad. Luego `elegir` se queda siempre con la primera de la lista. En cuanto vuelve a una palabra por la que ya pasó, vuelve a tomar el mismo camino.

Cámbialo para que las menos probables también tengan su oportunidad.

<!-- explicacion -->

Elegir siempre lo más probable parece prudente y te mete en un círculo: la misma palabra lleva a la misma palabra. Un **sorteo** con las probabilidades rompe la rueda, porque a veces toma otro camino.

Lo delata pedirle lo mismo tres veces. Si sale idéntico, nadie está sorteando.

El sorteo tampoco es gratis. Cuanto más azar, más disparates. Por eso los chats tienen un mando, la temperatura, y suelen descartar las palabras muy improbables antes de sortear.

**En la vida real** les pasa a modelos enormes. En 2019, un trabajo mostró que [buscar siempre lo más probable produce textos sosos y repetitivos](https://arxiv.org/abs/1904.09751), y propuso sortear solo entre las palabras con más papeletas.

<!-- /explicacion -->
