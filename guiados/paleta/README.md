# La paleta de tu foto

Una foto tiene miles de colores, pero casi siempre mandan cinco o seis. Vas a encontrarlos sin decirle a nadie cuáles son, y después vas a pintar la foto con otros.

<!-- pasos -->

## 1. De foto a lista

<!-- paso: lista -->

Para el ordenador, una foto es una matriz de alto × ancho × 3: en cada píxel, cuánto rojo, cuánto verde y cuánto azul, de 0 a 255.

Para agrupar colores da igual dónde esté cada píxel. Conviértela en una lista larga, con una fila por píxel.

<!-- juega -->

**Ahora prueba.** Usa una foto tuya. En la nube, cada punto es un píxel colocado según su color. Los grupos que se ven a simple vista son lo que vamos a buscar. La foto no sale de tu navegador.

## 2. A cada píxel, su color

<!-- paso: repartir -->

Empezamos con unos pocos colores cogidos al azar de la propia foto. Cada píxel se queda con el que tiene más cerca.

¿Cerca en qué sentido? Un color son tres números, así que es un punto en el espacio, y entre dos puntos se puede medir la distancia. Es la misma idea con la que se comparan textos en [Embeddings](../../modulos/05-embeddings/README.md).

<!-- juega -->

**Ahora prueba.** Pide otros colores al azar varias veces. Unas veces sale una foto reconocible y otras, un desastre: depende de la suerte.

## 3. Que los colores se muevan

<!-- paso: recolocar -->

Aquí está el truco. Cada color ya tiene su grupo de píxeles, así que se muda al centro de ese grupo: la media.

Al mudarse, algunos píxeles pasan a tener otro color más cerca y cambian de grupo. Entonces los colores vuelven a mudarse. Con cada vuelta, el error baja o se queda igual, y nunca sube.

<!-- juega -->

**Ahora prueba.** Da vueltas de una en una y mira los círculos grandes en la nube: cada uno viaja hasta el centro de su grupo.

## 4. Que siga sola

<!-- paso: buscar -->

Falta repetir hasta que nada cambie. El método entero se llama k-medias y es de los más usados para agrupar cosas sin etiquetas: colores, clientes, noticias parecidas.

<!-- juega -->

**Ahora prueba.** Cambia cuántos colores buscas. ¿Con cuántos deja de notarse la diferencia? Prueba también a empezar desde otros colores: a veces se queda en una solución peor y no hay forma de que lo sepa.

## 5. Píntala de otra manera

<!-- paso: cambiar -->

Ya tienes los seis colores que mandan. Ahora cámbialos por otros seis.

Si los cambias en cualquier orden, la foto se vuelve irreconocible. Lo que nos deja entender una imagen es, sobre todo, qué está claro y qué está oscuro. Así que ordena las dos paletas por brillo y empareja la más oscura con la más oscura.

<!-- juega -->

**Ahora crea.** Pon una foto tuya, elige una paleta y descarga el resultado.

<!-- /pasos -->

## Ya es tuya

Has escrito k-medias desde cero. El programa necesita NumPy: `pip install numpy` y después `python mi_paleta.py neón`. Deja un cartel en PNG en la misma carpeta.

**Para seguir por tu cuenta:**

- Añade tu propia paleta a `PALETAS`.
- Empieza con colores alejados entre sí en vez de cogerlos al azar. ¿Falla menos?
- En vez de por color, agrupa los píxeles por color y posición. ¿Qué dibuja?

La versión terminada, que abre tus fotos y compara métodos, está en [La paleta de tu foto](../../proyectos/paleta-de-tu-foto/README.md).
