# La página más importante

Dale una carpeta con páginas que se enlazan entre sí, como una web, una wiki o tus apuntes, y te dice cuáles son las más importantes. No lee lo que dicen: solo mira quién enlaza a quién. Es la idea con la que empezó Google, PageRank.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/pagina-mas-importante.html"><img src="../../docs/readme/proyectos/pagina-mas-importante.gif" width="640" alt="La página más importante: PageRank: qué página importa más, sin leerla."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: pagerank -->
**Laboratorio.** [Dibuja una web, suelta surfistas y haz trampas](https://xfloki.github.io/ia-desde-dentro/proyectos/pagina-mas-importante.html#laboratorio)
<!-- /laboratorio -->

En tu ordenador, sin instalar nada:

```bash
python proyectos/pagina-mas-importante/pagerank.py                 # las páginas de este curso
python proyectos/pagina-mas-importante/pagerank.py ~/mis-apuntes   # cualquier carpeta con .md o .html
python proyectos/pagina-mas-importante/pagerank.py --examen        # ¿cuadran las cuentas? ¿se puede hacer trampa?
```

Con este curso sale primero el módulo del [transformer](../../modulos/07-transformer/README.md), con el 13,3 % de las visitas: casi todo lo que viene después lo da por leído.

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | El programa es nuestro. La idea es PageRank, con la que empezó Google. No hay ninguna red. |
| ¿Con qué aprendió? | No aprende. Hace la cuenta con los enlaces que le des. |
| ¿Qué sabe hacer? | Ordenar páginas según quién enlaza a quién. |
| ¿Por qué falla? | No lee lo que dicen. Un enlace para criticar una página cuenta igual que uno para recomendarla. |

## Cómo funciona

**Un surfista que pincha al azar.** Imagina a alguien que abre una página, elige uno de sus enlaces al azar, lo pincha, y así sin parar. De vez en cuando, 15 de cada 100 clics, se aburre y salta a una página cualquiera. Tras muchísimos clics, ¿en qué página habrá pasado más tiempo? Esa es la más importante.

**No hace falta soltar al surfista.** La visita de cada página se reparte a partes iguales entre sus enlaces. Si empiezas con el mismo trozo para todas y repites el reparto, los números dejan de moverse tras unas decenas de vueltas: con este curso, 44. El examen suelta además un surfista de verdad, 200.000 clics, y la mayor diferencia con el cálculo es de 0,14 puntos.

**Por qué no basta con contar enlaces.** Un enlace desde una página muy visitada vale más que diez desde páginas que nadie ve. Y una página que enlaza a cuarenta reparte su visita en cuarenta trozos pequeños. Por eso «Ajuste fino» queda séptimo con solo 3 enlaces, por delante de muchas páginas que reciben más: uno de esos tres viene del transformer.

**Los saltos al azar arreglan dos problemas.** Sin ellos, una página sin enlaces de salida sería un pozo donde el surfista se queda atrapado, y dos páginas que solo se enlazan entre sí se quedarían todas las visitas. Con más saltos todo se iguala: con la mitad de clics saltando, el transformer baja al 6,7 %; con uno de cada cien, sube al 17,3 % y hacen falta más vueltas.

**Es una cadena de Markov.** Dónde irá el surfista solo depende de dónde está ahora, no de cómo llegó. Lo que calcula PageRank es dónde se reparte a la larga, su distribución estacionaria. Las mismas cuentas aparecen en las [redes de grafos](../../modulos/27-redes-de-grafos/README.md), donde cada nodo también mezcla lo que le llega de sus vecinos.

## ¿Se puede hacer trampa?

Contar enlaces es fácil de engañar: basta con crear páginas falsas que enlacen a la tuya. El examen lo prueba con la página de proyecto que menos visitas tenía, la 47 de 66 (en [`curso.json`](curso.json) están los enlaces del curso de ese día, para que las cuentas no cambien al crecer):

| Páginas falsas | Contando enlaces | PageRank | Saltando solo a páginas de fiar |
|---|---|---|---|
| 0 | 46 | 47 | 47 |
| 10 | 2 | 14 | 47 |
| 50 | 1 | 5 | 47 |
| 200 | 1 | 2 | 47 |

**PageRank resiste más, pero no del todo.** Nadie enlaza a las páginas falsas, así que solo tienen lo que les llega por los saltos al azar. Con 10 falsas eso es poco. Con 200, en una web de 66, son la mayoría de las páginas, y los saltos las alimentan bien.

**La defensa: saltar solo a páginas de fiar.** Si el surfista, al aburrirse, solo cae en páginas conocidas, a las falsas no les llega nada que repartir y la trampa no sirve. Esa variante, PageRank personalizado, es la base de TrustRank y de recomendaciones del tipo «lo que leen quienes leen lo mismo que tú».

## Dónde falla

**No sabe de qué trata nada.** Una página importante sobre un tema que no buscas sigue siendo importante. Los buscadores combinan esto con lo que se parece a tu búsqueda, como en el [módulo 12](../../modulos/12-busqueda-vectorial/README.md).

**Solo ve lo que está en la carpeta.** Los enlaces a otras webs no cuentan, y una página a la que solo se llega desde fuera parece abandonada.

**Los enlaces no son votos.** «Mira qué mal está esto» también es un enlace. PageRank no distingue un enlace de recomendación de uno de queja.

**Nuevo es igual a invisible.** Una página recién escrita no tiene enlaces todavía. En el laboratorio, cada página nueva empieza solo con lo que le llega por los saltos.

## Para seguir

- **Sin programar.** En el laboratorio, haz que dos páginas solo se enlacen entre sí y baja los saltos a 0. ¿Qué pasa con las demás?
- Pásale tus apuntes, una wiki exportada o la carpeta `docs` de cualquier proyecto. ¿Sale primero lo que esperabas?
- Cambia `SALTO` y mira cuántas vueltas hacen falta. ¿Por qué tarda más cuanto menos salta?
- Haz que los enlaces de la primera mitad de una página valgan el doble que los del final, como si la gente pinchara más lo de arriba.
