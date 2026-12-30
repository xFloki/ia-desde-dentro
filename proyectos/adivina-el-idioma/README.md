# Adivina el idioma

Escribe una frase y adivina en qué idioma está, entre 17, mientras escribes. No sabe ni una palabra de ninguno: solo cuenta qué trozos de letras son típicos de cada uno. «th» suena a inglés, «ñ» a español y «ää» a finés. Si se equivoca, se lo enseñas y aprende al momento.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/adivina-el-idioma.html"><img src="../../docs/readme/proyectos/adivina-el-idioma.gif" width="640" alt="Adivina el idioma: Adivina el idioma, entre 17, mientras escribes."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: idiomas -->
**Laboratorio.** [Escribe y mira cómo cambia de idea letra a letra](https://xfloki.github.io/ia-desde-dentro/proyectos/adivina-el-idioma.html#laboratorio)
<!-- /laboratorio -->

En tu ordenador:

```bash
python proyectos/adivina-el-idioma/idiomas.py "Bon dia, com estàs?"   # catalán (84 %)
python proyectos/adivina-el-idioma/idiomas.py --examen                 # ¿con cuántas letras acierta?
```

El examen descarga los textos la primera vez (1,2 MB) y tarda unos segundos.

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | Nuestro, hecho desde cero. No es una red: son cuentas de trozos de palabra. |
| ¿Con qué aprendió? | Con un solo texto por idioma, la Declaración de los Derechos Humanos. También aprende si le corriges, aunque poco. |
| ¿Qué sabe hacer? | Elegir entre 17 idiomas de alfabeto latino. |
| ¿Por qué falla? | Ha leído muy poco, y todo son leyes. Con frases cortas de todos los días confunde idiomas parecidos. |

## Cómo funciona

**Ha leído un solo texto por idioma:** la Declaración Universal de los Derechos Humanos, que está traducida a casi todos. Son unas 1.700 palabras en cada uno.

**Lo parte en trozos.** Cada palabra, con un hueco a cada lado, se corta en trozos de una, dos y tres letras. «el» da `e`, `l`, `_e`, `el`, `l_`, `_el` y `el_`. El guion bajo marca el principio o el final de la palabra, que dice mucho: en español muchas palabras acaban en `os_`, y en inglés muchas empiezan por `_th`.

**Y cuenta.** Para cada idioma apunta cuántas veces sale cada trozo. Eso es todo el modelo: 6.636 trozos distintos y sus cuentas.

**Para adivinar, multiplica.** Para cada idioma, multiplica lo típico que es allí cada trozo de tu frase. Gana el idioma donde el producto es mayor. Para no multiplicar por cero cuando un trozo nunca salió, se suma medio a todas las cuentas. Es el clasificador *naive Bayes*, de los más antiguos del aprendizaje automático y aún hoy de los primeros que conviene probar. No aprende con pérdidas ni gradientes como las redes del [módulo 1](../../modulos/01-aprender-de-datos/README.md): solo cuenta. Es ingenuo porque trata cada trozo como si no dependiera de los demás, y aun así funciona muy bien.

**Las pistas se pueden leer.** Para cada respuesta enseña los trozos que más empujan hacia el idioma ganador y en contra del segundo. Con «Where is the train station?», son `th`, `_th`, `the` y `wh`.

## ¿Acierta?

Aprende con tres cuartas partes de cada texto y se examina con frases del resto, que no ha visto. Cien frases por idioma y largo:

| Largo de la frase | Por trozos de letras | Por palabras enteras |
|---|---|---|
| Unas 5 letras | 77 % | 57 % |
| Unas 10 letras | 86 % | 67 % |
| Unas 20 letras | 95 % | 84 % |
| Unas 40 letras | 98 % | 94 % |
| Unas 80 letras | 100 % | 98 % |

La columna de la derecha es el mismo método con palabras enteras en vez de trozos. Pierde con frases cortas porque casi todas sus palabras son nuevas para él. Los trozos se repiten aunque la palabra no: si nunca ha visto «zapatillas», sí ha visto `_za`, `ill` y `as_`.

**Lo que más confunde son los vecinos.** Con unas 20 letras, de cada 100 frases en gallego cree que 15 son español y 9 portugués. Con el portugués pasa algo parecido, y el italiano a veces le parece latín.

## Dónde falla

**Solo ha leído leyes.** En el examen, con doce frases de todos los días en español («¿Dónde está el baño?», «Quiero un café con leche»…) acierta 8. Las otras cuatro las cree portugués, francés, catalán y gallego. En inglés acierta las doce. El español de una declaración de derechos tiene poca «y», poca «ñ» y ningún «hoy». Prueba «hola qué tal»: dice catalán al 95 %, y el español ni aparece. «Hola» no sale en toda la declaración, y «tal» y «qué» casi tampoco. Enséñale la frase en el laboratorio y mira cuánto le cuesta cambiar de idea.

**Está seguro aunque falle.** Como trata cada trozo por separado, cuenta la misma pista varias veces: `_th`, `th` y `the` son casi lo mismo, y los suma como tres pruebas. Por eso dice 100 % a menudo, también cuando se equivoca. Ese exceso de confianza es típico de naive Bayes.

**Aprender de ti cuesta.** Lo que le enseñas se suma a las cuentas como cualquier otro texto. Unas pocas frases apenas mueven nada.

**Mezclas.** Si escribes medio en español y medio en inglés, tiene que elegir uno.

**Solo alfabeto latino.** Con griego, ruso o japonés no tiene ni un trozo conocido, y lo dice.

## Para seguir

- **Sin programar.** Escribe «Quiero un café con leche», mira qué dice, elige «español» y pulsa «Enséñale esta frase». Esa frase la acierta ya, pero otras parecidas casi no mejoran: tres frases pesan poco al lado de un texto entero. Para arreglarlo de verdad haría falta leer mucho español de todos los días.
- Añade un idioma: en `IDIOMAS` pon el nombre de su archivo dentro del zip y ejecuta `--entrenar`.
- Usa solo trozos de tres letras, o añade de cuatro, y repite el examen.
- Cambia `SUAVIZADO` de 0,5 a 0,01 o a 5. ¿Qué pasa con las frases cortas?

Textos: la Declaración Universal de los Derechos Humanos, del corpus UDHR de NLTK. El programa la descarga; no se incluye en el repositorio. Las cuentas, que son el modelo, sí.
