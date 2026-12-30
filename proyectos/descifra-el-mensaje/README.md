# Descifra el mensaje

Escribe un mensaje secreto y cífralo cambiando cada letra por otra: la a por la q, la b por la m... Hay más claves posibles que estrellas en el universo observable, y aun así este programa lo descifra en un par de segundos sin conocer la clave. Lo único que sabe de español es qué letra suele ir detrás de cuál.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/descifra-el-mensaje.html"><img src="../../docs/readme/proyectos/descifra-el-mensaje.gif" width="640" alt="Descifra el mensaje: Rompe un cifrado sin conocer la clave."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: cifra -->
**Laboratorio.** [Escribe un mensaje y míralo descifrarse letra a letra](https://xfloki.github.io/ia-desde-dentro/proyectos/descifra-el-mensaje.html#laboratorio)
<!-- /laboratorio -->

En tu ordenador, sin instalar nada:

```bash
python proyectos/descifra-el-mensaje/cifra.py "Tu mensaje secreto, cuanto más largo mejor"
python proyectos/descifra-el-mensaje/cifra.py --archivo carta-cifrada.txt   # uno cifrado por otro, sin la clave
python proyectos/descifra-el-mensaje/cifra.py --examen                      # ¿cuánto texto hace falta? Tarda un minuto
```

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | Nuestro, hecho desde cero. No es una red: son cuentas de qué letra va detrás de cuál. |
| ¿Con qué aprendió? | Con el Quijote. La clave de tu mensaje no la ha visto: la busca probando. |
| ¿Qué sabe hacer? | Descifrar mensajes en español en los que cada letra se cambia siempre por la misma otra. |
| ¿Por qué falla? | Con mensajes cortos hay pocas pistas, y puede dar con otra frase que también suena a español. |

## Cómo funciona

**El cifrado.** Es el de sustitución, el de los pasatiempos y el de María Estuardo: cada letra se cambia siempre por la misma otra. Los espacios se quedan donde están. Con 27 letras hay 27 × 26 × 25 × ... × 1 claves, unos 10²⁸. Probarlas todas no es una opción.

**El truco de siempre no basta.** En español la letra que más sale es la e, luego la a, la o... Si cambias la letra más frecuente del mensaje por la e, la segunda por la a, y así, aciertas entre el 15 y el 35 % de las letras. Ilegible. Un mensaje corto no tiene por qué seguir las frecuencias de un libro entero.

**Lo que sí sabe: parejas de letras.** De leer el Quijote ha contado cuántas veces va cada letra detrás de otra, con el espacio como una letra más. «qu» sale muchísimo; «qz», nunca. Con eso puede ponerle nota a cualquier texto: multiplica la probabilidad de cada pareja (en la práctica, suma sus logaritmos). «querida lucia» saca mucha mejor nota que «zhqerida lhcia». Es el modelo de lenguaje más pequeño posible, el de la [generación de texto](../../modulos/08-generacion/README.md), usado al revés: no para escribir, sino para juzgar.

**Buscar la clave a ciegas.** Empieza con la clave de las frecuencias y repite miles de veces:

1. Intercambia dos letras de la clave.
2. Si el texto suena más a español, se queda el cambio.
3. Si suena peor, a veces también se lo queda: tanto menos cuanto peor suene. Sin eso se atascaría en la primera clave que no mejora con ningún cambio pequeño, aunque esté lejos de la buena.

Ese paso 3 tiene nombre: es el algoritmo de **Metropolis**, de 1953, pensado para simular átomos. Con él la búsqueda pasa más tiempo en las claves que mejor suenan. Y la que mejor suena se parece mucho a la verdadera, aunque no siempre es ella: en 26 de 30 mensajes del examen la clave encontrada suena mejor que la de verdad, con dos o tres letras raras cambiadas. Ahí el límite no es la búsqueda, es el modelo de parejas.

**Cuatro intentos mejor que uno.** Un intento puede quedarse dando vueltas a una clave casi buena, con dos letras raras cambiadas para siempre. Por eso reparte los pasos en cuatro intentos con distinto azar y se queda con el que mejor suena. Eso arregla los atascos, no las letras raras: si una clave equivocada suena mejor, más azar no la cambia.

## ¿Cuánto texto hace falta?

`--examen` cifra diez trozos de cada largo con claves al azar. El texto no sale del Quijote sino de los README de este curso, español de hoy (guardado en [`prueba.txt`](prueba.txt)). En cada casilla, cuántos de los diez quedan del todo legibles (el 95 % de las letras bien, o más) y la media de letras bien:

| Letras | Por frecuencia | 1 intento de 20.000 pasos | 4 intentos de 5.000 |
|---|---|---|---|
| 50 | 0 de 10, 16 % | 0 de 10, 46 % | 0 de 10, 43 % |
| 100 | 0 de 10, 15 % | 0 de 10, 55 % | 1 de 10, 68 % |
| 200 | 0 de 10, 22 % | 2 de 10, 64 % | 4 de 10, 77 % |
| 400 | 0 de 10, 29 % | 5 de 10, 78 % | 6 de 10, 84 % |
| 800 | 0 de 10, 34 % | 9 de 10, 89 % | 9 de 10, 89 % |

**Hace falta un párrafo.** Con una frase hay demasiadas claves que dan algo pronunciable. Con 400 letras sale más de la mitad de las veces, y con 800, casi siempre. Las letras raras (j, ñ, x, z, k, w) son las últimas en encajar, porque salen poco y cuentan poco en la nota: en el ejemplo de la abuela queda «nijos» en vez de «niños», y para las parejas «nijos» suena tan bien como «niños». Las cifras cuentan solo las letras, no los espacios.

**Repartir en intentos ayuda con textos medianos**, de 100 a 400 letras: ahí un solo intento se atasca a menudo. Con textos largos da igual.

## Dónde falla

**Solo este cifrado.** Si cada letra no se cambia siempre por la misma (como en Enigma, o en cualquier cifrado moderno), las parejas no sirven de nada. Esto rompe cifrados de pasatiempo, no tu banco.

**Sin espacios cuesta mucho más.** Los espacios dicen dónde empieza y acaba cada palabra, y «a » o « y » son pistas enormes. En una prueba aparte, con los mismos diez textos de cada largo sin espacios, quedaron legibles 0 de 10 con 200 letras, 2 con 400 y 6 con 800: bastante menos que en la tabla de arriba. Quitarlos era lo primero que hacían los que cifraban en serio.

**Habla como el Quijote.** Ha contado parejas en un libro de 1605. Un mensaje lleno de «whatsapp» o de nombres raros se le resiste más.

**Puede decir algo con sentido y mentir.** Con textos muy cortos encuentra a veces otra frase que suena a español y no es la tuya. Por eso la nota no basta: un texto corto puede tener varias lecturas igual de buenas.

## Para seguir

- **Sin programar.** En el laboratorio, baja «Letras del mensaje que usa» hasta que deje de funcionar. ¿Dónde está el límite con tu mensaje?
- Cuenta tríos de letras en vez de parejas. ¿Hace falta menos texto? ¿Y más pasos?
- Quita los espacios del mensaje antes de cifrarlo (y del texto con el que cuenta las parejas). ¿Cuánto texto hace falta ahora?
- En el paso 3, multiplica la diferencia de notas por 2 antes de sortear (es como bajar la temperatura). ¿Se atasca más o menos?
