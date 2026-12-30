# El lobo y la nieve

Una IA distingue lobos de perros, hasta que alguien saca a pasear al perro un día de nieve.

<!-- aviso -->

**Aitor, guarda forestal:** Ponemos cámaras en el monte y la IA nos avisa si pasa un lobo. Con las fotos que nos enseñaron era perfecta. Ahora me avisa cada vez que alguien pasea a su perro por la nieve, y el lobo que vimos junto al río ni lo mencionó.

<!-- arreglo -->

En las fotos con las que aprendió, los lobos salían en la nieve y los perros en el parque. Mirar el fondo era más fácil que mirar las orejas, y daba la misma nota.

`preparar` decide qué ve la red de cada foto. Cámbialo para que solo le llegue la cabeza. `CAJA` te dice dónde está.

<!-- explicacion -->

La red no sabía nada de lobos. Había aprendido a ver nieve. A eso se le llama **atajo**: una señal fácil que acompaña a la buena en los datos de entrenamiento, y que falla cuando dejan de ir juntas.

Lo delatan dos cosas: los pesos, que están en el fondo, y que la red siga igual de segura cuando le tapas al animal.

Aquí sabíamos dónde estaba la cabeza y bastó con recortar. Cuando no se sabe, hay que buscar fotos que rompan la coincidencia: lobos sin nieve y perros con ella.

**En la vida real** hay un experimento famoso. En 2016, unos investigadores entrenaron [a propósito un clasificador así con veinte fotos](https://arxiv.org/abs/1602.04938) y se lo enseñaron a 27 estudiantes. Al principio se fiaban de él diez. Cuando vieron en qué se fijaba, solo tres.

<!-- /explicacion -->
