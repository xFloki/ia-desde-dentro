# Corrige mis faltas

Escribe con faltas y las corrige mientras escribes. No sabe gramática ni tiene diccionario: ha leído el Quijote y este curso, ha contado cuántas veces sale cada palabra y sabe cómo suele equivocarse la gente. Con eso arregla «tambien», «aprobechar» y «hechar».

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/corrige-mis-faltas.html"><img src="../../docs/readme/proyectos/corrige-mis-faltas.gif" width="640" alt="Corrige mis faltas: Corrige tus faltas sin saber gramática."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: corrector -->
**Laboratorio.** [Escribe con faltas y mira en qué se basa para corregir](https://xfloki.github.io/ia-desde-dentro/proyectos/corrige-mis-faltas.html#laboratorio)
<!-- /laboratorio -->

En tu ordenador no descarga nada:

```bash
python proyectos/corrige-mis-faltas/corrector.py "tambien quiero hechar una siesta asta las cinco"
python proyectos/corrige-mis-faltas/corrector.py --examen      # ¿cuántas arregla y cuántas estropea? Unos segundos
```

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | Nuestro, hecho desde cero. No es una red: es una lista de palabras con las veces que sale cada una. |
| ¿Con qué aprendió? | Con el Quijote y los textos de este curso, unas 149.000 palabras. De lo que escribes no aprende. |
| ¿Qué sabe hacer? | Cambiar cada palabra que no conoce por la más probable de las que sí. |
| ¿Por qué falla? | Una palabra correcta que nunca ha leído le parece una falta. Y no mira la frase, solo cada palabra. |

## Cómo funciona

Es la idea con la que se hicieron los correctores durante décadas: un **canal con ruido**. Imagina que pensaste una palabra y, al escribirla, el teclado o la ortografía la estropearon. El corrector busca la palabra que con más probabilidad pensaste. Para eso multiplica dos cosas.

**Lo frecuente que es la palabra.** Ha leído unas 149.000 palabras: el Quijote, para el español de siempre, y los textos de este curso, para el de hoy. Ha contado cada una. «hasta» sale 160 veces y «asta», ninguna. Ese recuento es todo su modelo del idioma, el más sencillo posible. Un GPT como el del [módulo 7](../../modulos/07-transformer/README.md) también da la probabilidad de cada palabra, pero mirando todas las de alrededor.

**Lo probable que es el error.** Cada tipo de error tiene su probabilidad, escrita a mano:

| Error | Ejemplo | Probabilidad |
|---|---|---|
| Ninguno: la palabra ya existe | casa | 95 % |
| Una tilde | tambien → también | 10 % |
| Suena igual | hechar → echar, asta → hasta | 5 % |
| Una letra borrada, cambiada, metida o dos al revés | tienpo → tiempo | 1 % |
| Dos letras | | 0,01 % |

«Suena igual» quiere decir que, al leerlas en voz alta, no se distinguen: la h no suena, b y v son iguales, y también ll e y, c, z y s, o g y j delante de e o i. Son las faltas más típicas en español, y una regla de seis líneas las reconoce.

**Gana la que da el producto más alto.** Para «asta» hay muchas candidatas a una letra («esta», «basta») y una que suena igual («hasta»). «esta» se ha leído más veces, pero «hasta» sale casi tanto y su error es cinco veces más probable. Gana «hasta». En el laboratorio, al tocar una palabra, se ve esa cuenta.

## ¿Acierta?

Tres exámenes. En el primero se estropean 300 palabras comunes con un cambio al azar. En el segundo hay 29 faltas de verdad, de las que se ven a diario. En el tercero, doce frases corrientes sin ninguna falta: ahí solo puede estropear. Todos usan las mismas cuentas, las de `palabras.json`, que es lo que usa el corrector.

| Quién corrige | Faltas fabricadas | Faltas de verdad | Frases sin faltas: palabras que estropea |
|---|---|---|---|
| Nadie: lo deja como está | 0 % | 0 % | 0 de 91 |
| La palabra más parecida, sin contar nada | 88 % | 59 % | 16 de 91 |
| La parecida que más veces ha leído | 92 % | 62 % | 16 de 91 |
| Y además sabe qué letras suenan igual | 91 % | 79 % | 16 de 91 |
| Y además se fía un poco de las palabras que no conoce | **91 %** | **76 %** | **8 de 91** |
| Lo mismo, fiándose diez veces más | 36 % | 69 % | 4 de 91 |
| Lo mismo, fiándose cien veces más | 2 % | 38 % | 1 de 91 |

Contar palabras ayuda. Saber qué suena igual casi no cambia nada con las faltas fabricadas, porque el azar no se equivoca como las personas, pero con las de verdad sube del 62 al 79 %. Un buen modelo del error vale tanto como un buen modelo del idioma.

**El tercer examen es el que más duele.** Sin más, estropea 16 de 91 palabras bien escritas: «autobús» se convierte en «autores» y «huevos» en «nuevos», porque no las ha leído nunca. Por eso tiene una última pieza: la posibilidad de que una palabra desconocida esté bien escrita. Cuanto más se fía de eso, menos estropea, pero también menos corrige. No hay un punto que gane en todo: hay que elegir, y el laboratorio deja moverlo. El programa usa el de la fila en negrita.

Una palabra que sí ha leído nunca la cambia, aunque otra parecida sea más frecuente. Si no, «sé» se convertiría en «se».

## Dónde falla

**Solo conoce lo que ha leído.** «necesito», «excepción», «lápiz» y «ojalá» no salen ni en el Quijote ni en el curso. Para él no existen, y «nesecito» o «lapiz» se quedan como están.

**No mira alrededor.** «cojer» lo cambia por «comer», que ha leído muchas más veces que «coger». Y «a ver» y «haber» suenan igual, pero solo el resto de la frase dice cuál es. Un modelo que mire las palabras vecinas lo resolvería, y es lo que hacen los correctores de los móviles.

**Estropea lo que no conoce.** Aun con su mejor ajuste, de cada 100 palabras bien escritas de frases corrientes cambia unas 9: «cine» por «cien», «parque» por «porque», «jueves» por «jueces». Ha leído poco español de todos los días.

**No ve las faltas que forman otra palabra.** «ves» y «vez» existen las dos. Si escribes «otra ves», no dice nada.

**Las probabilidades de los errores son inventadas.** Están puestas a ojo. Lo correcto es medirlas con miles de faltas reales y sus correcciones.

## Para seguir

- **Sin programar.** En el laboratorio, apaga «Sabe qué letras suenan igual» y vuelve a escribir «hechar» y «asta». Luego escribe una frase sin faltas y mueve «Cuánto se fía».
- Añade un texto tuyo a `textos()`, vuelve a contar con `--entrenar` y repite el examen. ¿Aprende «necesito»?
- Cambia las probabilidades de `COSTE`. ¿Cuánto puedes subir «una letra» antes de que empiece a estropear palabras?
- Haz que mire la palabra anterior: cuenta parejas de palabras y usa la frecuencia de la pareja en vez de la de la palabra sola.
