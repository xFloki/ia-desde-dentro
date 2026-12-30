# Sin gluten, con gluten

Pides un plato sin gluten y el buscador te ofrece el bizcocho de trigo.

<!-- aviso -->

**Inés, restaurante:** Pusimos en la web un buscador que entiende lo que le escribes. Un cliente celíaco pidió «algo sin gluten» y lo primero que le salió fue el bizcocho de trigo. Menos mal que preguntó antes de probarlo. Tenemos platos que sí puede comer, y están en la carta.

<!-- arreglo -->

El buscador mide si dos textos hablan de lo mismo. «Sin gluten» y «con gluten» hablan los dos de gluten, así que se parecen muchísimo. Pero cada plato tiene apuntado lo que lleva, y eso no lo mira nadie.

`cumple` decide si un plato vale para un pedido. Ahora dice que sí a todo. Haz que compruebe lo que va detrás de «sin».

<!-- explicacion -->

Los **embeddings** sirven para encontrar de qué trata un texto. No comprueban si cumple una condición, y con las negaciones patinan: una palabra pequeña como «sin» lo cambia todo y apenas mueve el vector.

Lo delata pedir una cosa y la contraria. Si salen los mismos platos, el buscador no está haciendo caso de la diferencia.

El remedio es no pedirle lo que no sabe hacer: primero se filtra por los datos y después se ordena por parecido.

**En la vida real** les ocurre a buscadores muy buenos. Un estudio de 2023 los puso a prueba con pares de textos que solo se diferenciaban en una negación, y [la mayoría no la tenía en cuenta](https://arxiv.org/abs/2305.07614). Los parecidos de este caso son de un modelo de verdad, [multilingual-e5-small](https://huggingface.co/intfloat/multilingual-e5-small). Y si hay una alergia de por medio, la última palabra la tiene una persona.

<!-- /explicacion -->
