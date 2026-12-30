# Coches que aprenden a conducir

Ochenta coches que empiezan estrellándose y en unas pocas generaciones dan la vuelta solos, sin que nadie les explique nada.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/coche-que-aprende.html"><img src="../../docs/readme/proyectos/coche-que-aprende.gif" width="640" alt="Coches que aprenden a conducir: Ochenta coches aprenden a dar la vuelta solos."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: coches -->
**Laboratorio.** [Dibuja tu circuito y míralos aprender](https://xfloki.github.io/ia-desde-dentro/proyectos/coche-que-aprende.html#laboratorio)
<!-- /laboratorio -->

```bash
python proyectos/coche-que-aprende/coche.py                              # aprende en un circuito, unos 10 segundos
python proyectos/coche-que-aprende/coche.py --circuitos ocho dientes     # aprende en dos a la vez
python proyectos/coche-que-aprende/coche.py --examen                     # ¿sabe conducir, o se sabe el circuito? Unos 3 minutos
```

```text
generación   0   el mejor da  0.63 vueltas   █████
generación   5   el mejor da  0.71 vueltas   ██████
generación  10   el mejor da  1.64 vueltas   █████████████
```

Entre la generación 5 y la 10 uno descubre cómo tomar la curva que los mataba a todos. En la siguiente, sus hijos ya la saben.

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | Nuestra, hecha desde cero. Cada coche es una red de 90 números, y no usa ningún modelo ni datos de nadie. |
| ¿Con qué aprendió? | Conduciendo. No ve ejemplos: ochenta coches lo intentan y se copian, con pequeños cambios, los que más lejos llegan. |
| ¿Qué sabe hacer? | Convertir ocho datos (siete distancias y su velocidad) en volante y pedal. |
| ¿Por qué falla? | Solo le importa llegar lejos, así que da volantazos. Y según cómo empiece, a veces se queda atascado en una curva. |

## Cómo funciona

**Qué ve.** Siete sensores miden cuánta carretera queda en siete direcciones. El octavo dato es su velocidad. No ve el circuito desde arriba ni sabe por dónde va.

**Qué decide.** Una red de ocho neuronas convierte esos ocho números en dos: cuánto gira el volante y cuánto pisa el pedal. Son 90 números en total. Un coche es esos 90 números, y nada más.

**Cómo aprende.** Aquí no hay gradiente, a diferencia de [casi todo el curso](../../modulos/02-redes-neuronales/README.md). Es evolución:

1. Ochenta coches al azar conducen hasta que se estrellan o se acaba el tiempo.
2. Los diez que más lejos llegan son los padres.
3. Los dos mejores pasan tal cual. Los otros 78 son copias de un padre con un 30 % de sus números cambiados un poco.
4. Vuelta a empezar.

En [`coche.py`](coche.py), criar una generación son cuatro líneas:

```python
mejores = genes[np.argsort(-notas)[:padres]]
hijos = mejores[rng.integers(0, padres, len(genes) - elite)]
toca = rng.random(hijos.shape) < 0.3
return np.vstack([mejores[:elite], hijos + toca * cambio * rng.normal(size=hijos.shape)])
```

Sirve cuando no se puede calcular hacia dónde mejorar, solo quién lo ha hecho mejor. Estrellarse no tiene derivada. El precio es que cada mejora hay que encontrarla a ciegas: con 90 números va bien; con los millones de una red grande, suele salir mucho más caro que el gradiente.

## ¿Sabe conducir, o se sabe el circuito?

Cinco campeones de cada circuito, examinados en los cuatro («Curvas» es el circuito `ocho` del programa). La tabla cuenta cuántos completan una vuelta:

| Aprendió en | Óvalo | Habichuela | Curvas | Dientes |
|---|---|---|---|---|
| Óvalo | 5 | 0 | 0 | 0 |
| Habichuela | 5 | 3 | 2 | 0 |
| Curvas | 5 | 0 | 5 | 0 |
| **Dientes** | 5 | 3 | 5 | **5** |
| Curvas y dientes | 5 | 4 | 4 | 4 |

Quien se cría en el óvalo no sabe conducir: sabe girar siempre hacia el mismo lado. Quien se cría en el circuito difícil se las arregla casi en cualquiera, sin haberlos visto. Es el [sobreajuste](../../modulos/01-aprender-de-datos/README.md) de siempre, y la solución también: **la variedad con la que aprende importa más que las horas que le dedica**.

Son cinco campeones por fila. Un 3 y un 4 son lo mismo; un 0 y un 5, no.

## Dónde falla

**La suerte cuenta mucho.** De cinco intentos en la habichuela, dos se quedaron atascados en la misma curva 40 generaciones. Todos descienden del que mejor lo hizo al principio, y si ese iba por mal camino, no hay variedad para salir. Subir «cuánto cambian los hijos» ayuda a escapar y estropea lo que ya funcionaba.

**Premia lo que mide.** Solo cuenta la distancia. Nadie le ha pedido que vaya suave, y por eso da volantazos ([módulo 19](../../modulos/19-refuerzo/README.md)).

**No es un coche.** No hay más coches, ni peatones, ni lluvia, ni derrapes. Los sensores nunca se equivocan. Pasar de un simulador al mundo es la parte difícil.

## Para seguir

- **Sin programar.** En la página, dibuja un circuito fácil y, cuando lo dominen, cámbialo por «Dientes de sierra». Hazlo después al revés.
- Quita sensores en `RAYOS`. ¿Con cuántos deja de aprender?
- Resta un poco de premio por cada volantazo y mira si conduce mejor o solo más despacio.
- Añade cruce: que cada hijo tome la mitad de los números de un padre y la mitad de otro. ¿Aprende antes?
