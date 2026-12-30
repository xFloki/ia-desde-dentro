# Una red que lee tu letra

Vas a programar una red neuronal con las manos: los números que entran, la apuesta, el error y la corrección. Al final dibujas una cifra y la lee una red que has entrenado tú.

<!-- pasos -->

## 1. De dibujo a números

<!-- paso: preparar -->

Una red no ve dibujos, solo números. Los nuestros miden 8 × 8 casillas y cada una dice cuánta tinta hay, de 0 a 16.

Son 1.797 cifras escritas a mano por gente de verdad. Ponlas como las espera la red: 64 números en fila, entre 0 y 1.

<!-- juega -->

**Ahora dibuja.** Escribe una cifra y mira en qué se queda. Con tan pocas casillas, un 4 y un 9 se parecen mucho. Eso es todo lo que va a tener la red para decidir.

## 2. Que apueste

<!-- paso: apostar -->

La red multiplica cada casilla por un peso y lo suma todo. Hay diez juegos de pesos, uno por cifra, así que salen diez notas.

Unas notas sueltas no dicen mucho. `apostar` las convierte en probabilidades: todas positivas y que sumen 1. A esta función se la llama softmax, y es la misma con la que un modelo de lenguaje [elige la palabra siguiente](../../modulos/08-generacion/README.md).

<!-- juega -->

**Ahora dibuja.** Apuesta, pero sin criterio: sus pesos son números al azar. Que se equivoque es lo normal.

## 3. Cuánto se equivoca

<!-- paso: medir -->

Para mejorar hace falta un número que diga lo mal que lo hace. Miramos qué probabilidad le dio a la cifra correcta y le aplicamos menos el logaritmo.

Si estaba segura y acierta, el error es casi 0. Si estaba segura y falla, es enorme. Equivocarse con dudas sale más barato que equivocarse con mucha seguridad.

<!-- juega -->

**Ahora mira.** Recorre los dibujos y busca uno con un error muy alto. El punto amarillo es dónde cae en la curva.

## 4. Que aprenda

<!-- paso: corregir -->

La culpa es la diferencia entre lo que dijo y lo que tenía que decir. Multiplicándola por la entrada sabemos cuánto contribuyó cada peso y en qué dirección.

Movemos todos los pesos un poco en contra. Una vez no se nota. Cien veces, sí. Es el [descenso de gradiente](../../modulos/01-aprender-de-datos/README.md), y así se entrenan también las redes enormes.

<!-- juega -->

**Ahora entrénala.** Los diez dibujos de abajo son sus pesos: en verde, donde quiere ver tinta. Al principio son ruido y poco a poco aparecen formas. Dibuja algo cuando lleve unas cien vueltas. Luego empieza de cero con un ritmo muy alto.

## 5. Otra capa

<!-- paso: capa -->

Hasta aquí cada cifra tiene una sola plantilla. Pero hay sietes con palito y sin él, y una plantilla no puede ser las dos cosas.

La solución es poner en medio 32 detectores que busquen trozos, y decidir a partir de lo que dicen. Para que sirva de algo, el que no ve nada tiene que callarse. Sin ese corte en el 0, dos capas seguidas harían lo mismo que una.

<!-- juega -->

**Ahora dibuja.** Cada barra es un detector. Dibuja un 1, bórralo y dibuja un 0: hablan otros. Todavía miran al azar, porque nadie los ha entrenado.

## 6. La culpa hacia atrás

<!-- paso: dos-capas -->

¿Cómo se corrige un detector que está en medio y no apuesta por ninguna cifra? Se le pasa la culpa de las cifras a las que ayudó, en proporción a cuánto pesaba en cada una. Y si estaba callado, no paga.

Eso es la [retropropagación](../../modulos/02-redes-neuronales/README.md). Da igual que haya dos capas o cien: la culpa va pasando de una a la anterior.

<!-- juega -->

**Ahora entrénala.** Compara con el paso 4 cuando lleven 300 vueltas. Aquí gana, pero por poco: 91 % frente a 89 %. Con dibujos de 8 × 8 no hay mucho más que sacar. Dibuja, busca una cifra que siempre falle y piensa por qué.

<!-- /pasos -->

## Ya es tuya

Has escrito y entrenado una red neuronal sin ninguna biblioteca de aprendizaje. El programa necesita NumPy: `pip install numpy` y después `python mi_red.py`. Se entrena en un par de segundos.

**Para seguir por tu cuenta:**

- Cambia `OCULTAS` por 8 y por 128. ¿Cuándo deja de compensar?
- Pinta en la terminal todas las cifras en las que falla. ¿Las leerías tú?
- Entrénala solo con 100 dibujos y mira cuánto pierde.

La versión grande, con 60.000 cifras de 28 × 28 y filtros que recorren el dibujo, está en [Lee tu letra](../../proyectos/lee-tu-letra/README.md).

Las cifras son de E. Alpaydin y C. Kaynak, [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), del UCI Machine Learning Repository, con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
