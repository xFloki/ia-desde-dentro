# Comprimida y ciega

Una IA lee bien los códigos postales. La comprimes para que quepa en un aparato pequeño y deja de ver.

<!-- aviso -->

**Gabriel, oficina de correos:** La IA leía nueve de cada diez cifras sin problema. Para meterla en el lector de mano la comprimimos: cada peso pasa a ocupar 4 bits en vez de 64. Ahora acierta una de cada diez, o sea, lo mismo que a voleo. Otras oficinas la han comprimido igual y les funciona.

<!-- arreglo -->

Con 4 bits solo hay quince valores posibles, del −7 al 7. `escala_de` decide cuánto vale cada escalón, y lo hace con el peso más grande de toda la red. Una casilla del dibujo tiene pesos cien veces mayores que las demás, y por su culpa todos los otros se redondean a cero.

Cámbialo para que cada casilla tenga su propia escala.

<!-- explicacion -->

Comprimir así se llama **cuantizar**: guardar cada peso como un entero pequeño y una escala común. Si un solo peso es enorme, la escala se estira para que quepa, y los normales caen todos en el cero.

Lo delata mirar los pesos ya comprimidos. De 640, solo nueve conservaban algo.

El peso raro tenía su motivo. El escáner de esta oficina tiene un sensor sucio en una casilla y mide cien veces menos, así que la red aprendió a compensarlo. Con una escala por casilla, cada una usa sus quince valores enteros y solo hay que guardar 64 números más.

**En la vida real** los modelos de lenguaje grandes también tienen unos pocos valores desmesurados que estropean la compresión. En 2022, [LLM.int8()](https://arxiv.org/abs/2208.07339) los trató aparte y consiguió comprimir modelos enormes sin que perdieran acierto. Las cifras son de E. Alpaydin y C. Kaynak, [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

<!-- /explicacion -->
