# Lee tu letra

Una red pequeña que reconoce las cifras que dibujas, entrenada con el motor del curso.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/lee-tu-letra.html"><img src="../../docs/readme/proyectos/lee-tu-letra.gif" width="640" alt="Lee tu letra: Escribe una cifra y la reconoce."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: letra -->
**Laboratorio.** [Dibuja una cifra y mira qué ve la red por dentro](https://xfloki.github.io/ia-desde-dentro/proyectos/lee-tu-letra.html#laboratorio)
<!-- /laboratorio -->

```bash
python proyectos/lee-tu-letra/cifras.py              # mide la red ya entrenada
python proyectos/lee-tu-letra/cifras.py --ver        # enseña sus peores errores
python proyectos/lee-tu-letra/cifras.py --entrenar   # empieza de cero, unos 4 minutos
```

La primera vez descarga MNIST, 70.000 cifras escritas a mano por empleados del censo y estudiantes de instituto de Estados Unidos (11 MB).

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | Nuestra, montada y entrenada desde cero con [`minia`](../../minia/README.md) en unos cuatro minutos. |
| ¿Con qué aprendió? | Con cifras escritas a mano por otras personas, de una colección pública llamada MNIST. De las tuyas no aprende. |
| ¿Qué sabe hacer? | Repartir el 100 % entre las diez cifras, del 0 al 9. |
| ¿Por qué falla? | Si dibujas una letra o una cara, dirá un número. Y si tu cifra no se parece a las que vio, también falla. |

## Cómo funciona

Es una red convolucional ([módulo 3](../../modulos/03-arquitecturas-clasicas/README.md)) con 19.306 parámetros:

1. Doce filtros de 5×5 recorren la imagen de 28×28 y dejan doce mapas de 14×14. En el laboratorio se ven: unos responden a bordes verticales, otros a curvas.
2. Otros 24 filtros recorren esos mapas y los reducen a 7×7.
3. Una capa final da una nota a cada cifra.

`minia` no trae convoluciones, así que aquí se construye una con lo que hay. Una convolución es multiplicar cada ventana por los mismos pesos, y basta con saber qué casillas mira cada ventana ([`cifras.py`](cifras.py)):

```python
ventanas = concatenar([x, borde], eje=1)[:, self.indices]
return self.filtro(ventanas.reshape(n, len(self.indices), -1)).relu()
```

Al entrenar, cada imagen se gira, se inclina y se estira un poco. La red no ve dos veces la misma, y aprende que un 7 torcido sigue siendo un 7.

## Qué tal lo hace

| Prueba, con 10.000 cifras que no ha visto | Acierto |
|---|---|
| Tal cual | 99,2 % |
| Movidas 4 píxeles a un lado | 97,6 % |
| Del revés | 45,1 % |
| En negativo (negro por blanco) | 12,0 % |

Las dos últimas filas son la lección. Para una persona, una cifra en negativo es igual de fácil. Para la red es algo que no ha visto nunca, y acierta poco más que al azar.

## Dónde falla

**Tu dibujo no es MNIST.** Aquellas cifras se encogieron a 20×20 y se centraron por su peso. Quita esa preparación en el laboratorio, dibuja pequeño en una esquina y mira cómo empeora. Es el fallo más común al llevar un modelo a la realidad: los datos de fuera no se parecen a los de dentro.

**No sabe decir «esto no es una cifra».** Dibuja una cara. Contestará con un número, a veces con mucha seguridad.

**Se equivoca convencida.** Entre sus errores hay varios con un 99 % de confianza.

## Para seguir

- **Sin programar.** En la página, dibuja un 7 que ella lea como un 1. ¿Qué trazo lo decide?
- Entrena sin `deformar` y compara el acierto con las cifras movidas.
- Añade una clase «nada de esto» con garabatos hechos por ti.
- Quita filtros hasta que baje del 98 %. ¿Cuántos parámetros hacen falta de verdad?

Los datos son de [MNIST](https://en.wikipedia.org/wiki/MNIST_database), preparados por Yann LeCun, Corinna Cortes y Christopher Burges. No se incluyen en el repositorio: se descargan al usarlos.
