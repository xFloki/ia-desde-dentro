# Las erres del ferrocarril

Una IA cuenta bien las erres de las palabras que ya conocía. En «ferrocarril» se deja una.

<!-- aviso -->

**Sergio, profesor de primaria:** La uso para preparar juegos de letras. Le pregunté cuántas erres tiene «ferrocarril» y me dijo que tres. En «desarrollar», ninguna. Mis alumnos de seis años las cuentan con el dedo. ¿Cómo puede ser tan lista y no saber contar letras?

<!-- arreglo -->

A la IA no le llegan letras. `trocear` le da la palabra en trozos, y ella ha memorizado cuántas erres suele llevar cada uno. Si un trozo es nuevo, no tiene forma de mirar dentro.

Cambia `trocear` para que pueda ver las letras.

<!-- explicacion -->

Los modelos de lenguaje leen en trozos llamados **tokens**, porque así leen mucho más con el mismo esfuerzo. Para casi todo da igual. Para contar letras es como contar las ventanas de una casa viendo solo la dirección.

Lo delata ver la palabra tal como le llega: «f · erro · car · ril» no son once letras, son cuatro piezas.

Leer letra a letra lo arregla aquí, pero multiplica el trabajo. Los chats de hoy lo resuelven de otra manera: escriben la palabra letra a letra antes de contar, o usan un programa.

**En la vida real** se hizo famosa la pregunta de cuántas erres tiene la palabra inglesa «strawberry». Muchos chats contestaban que dos, y tiene tres.

<!-- /explicacion -->
