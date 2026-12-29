# Corrige mis faltas

Escribe con faltas y las corrige mientras escribes. No sabe gramática ni tiene diccionario: ha leído el Quijote y este curso, ha contado cuántas veces sale cada palabra y sabe cómo suele equivocarse la gente. Con eso arregla «tambien», «aprobechar» y «hechar».

## Pruébalo

<!-- laboratorio: corrector -->
**Laboratorio.** [Escribe con faltas y mira en qué se basa para corregir](https://xfloki.github.io/ia-desde-dentro/proyectos/corrige-mis-faltas.html#laboratorio)
<!-- /laboratorio -->

En tu ordenador no descarga nada:

```bash
python proyectos/corrige-mis-faltas/corrector.py "tambien quiero hechar una siesta asta las cinco"
python proyectos/corrige-mis-faltas/corrector.py --examen      # ¿cuántas arregla? Unos segundos
```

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

Dos exámenes. En el primero se estropean 300 palabras comunes con un cambio al azar. En el segundo hay 29 faltas de verdad, de las que se ven a diario.

| Quién corrige | Faltas fabricadas | Faltas de verdad |
|---|---|---|
| Nadie: lo deja como está | 0 % | 0 % |
| La palabra más parecida, sin contar nada | 88 % | 59 % |
| La parecida que más veces ha leído | 95 % | 62 % |
| Y además sabe qué letras suenan igual | 95 % | **79 %** |

Contar palabras ayuda en los dos exámenes. Saber qué suena igual no cambia nada con las faltas fabricadas, porque el azar no se equivoca como las personas. Con las de verdad, sube del 62 al 79 %. Un modelo del error bien hecho vale tanto como un buen modelo del idioma.

## Dónde falla

**Solo conoce lo que ha leído.** «necesito», «excepción», «lápiz» y «ojalá» no salen ni en el Quijote ni en el curso. Para él no existen: «nesecito» lo deja como está, y «lapiz» lo cambia por «lópez».

**No mira alrededor.** «cojer» lo cambia por «comer», que ha leído muchas más veces que «coger». Y «a ver» y «haber» suenan igual, pero solo el resto de la frase dice cuál es. Un modelo que mire las palabras vecinas lo resolvería, y es lo que hacen los correctores de los móviles.

**Las palabras bien escritas no se tocan.** «ves» y «vez» existen las dos. Si escribes «otra ves», no dice nada.

**Las probabilidades de los errores son inventadas.** Están puestas a ojo. Lo correcto es medirlas con miles de faltas reales y sus correcciones.

## Para seguir

- **Sin programar.** En el laboratorio, apaga «Sabe qué letras suenan igual» y vuelve a escribir «hechar» y «asta».
- Añade un texto tuyo a `textos()`, vuelve a contar con `--entrenar` y repite el examen. ¿Aprende «necesito»?
- Cambia las probabilidades de `COSTE`. ¿Cuánto puedes subir «una letra» antes de que empiece a estropear palabras?
- Haz que mire la palabra anterior: cuenta parejas de palabras y usa la frecuencia de la pareja en vez de la de la palabra sola.
