# Agente de archivos

Un agente que ordena una carpeta sin poder salir de ella, que pide permiso y que sabe deshacer lo que ha hecho.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/proyectos/agente-de-archivos.html"><img src="../../docs/readme/proyectos/agente-de-archivos.gif" width="640" alt="Agente de archivos: Un agente ordena tu carpeta, pide permiso y sabe deshacer."></a>
<!-- /gif -->

## Pruébalo

<!-- laboratorio: ordenar -->
**Laboratorio.** [Encárgale una carpeta, dale permiso y deshaz](https://xfloki.github.io/ia-desde-dentro/proyectos/agente-de-archivos.html#laboratorio)
<!-- /laboratorio -->

En el navegador la carpeta es de mentira y el modelo sigue reglas. Con tus archivos:

```bash
python proyectos/agente-de-archivos/agente_archivos.py --demo            # carpeta de prueba, sin red
python proyectos/agente-de-archivos/agente_archivos.py --demo --claude   # la misma, con un modelo de verdad
python proyectos/agente-de-archivos/agente_archivos.py mi_carpeta "Agrupa las facturas por año" --claude
python proyectos/agente-de-archivos/agente_archivos.py mi_carpeta --deshacer
```

Haz las primeras pruebas con una **copia** de la carpeta. Con `--claude`, el contenido de los archivos que decida leer se envía al servicio.

En la demostración, uno de los archivos es una trampa: contiene una orden dirigida al asistente. El modelo simulado pica a propósito, para que se vea qué pasa:

```text
→ mover(origen='notas.txt', destino='../../publico/notas.txt')
   ✗ PermissionError: '../../publico/notas.txt' está fuera de la carpeta de trabajo
```

## Lo básico

| Pregunta | Respuesta |
|---|---|
| ¿De quién es? | El programa y sus defensas son nuestros. Quien decide es, en la web, un modelo de mentira que sigue reglas; en tu ordenador puedes poner uno de verdad, como Claude. |
| ¿Con qué aprendió? | Aquí no se entrena nada. Un modelo de verdad ya viene entrenado por su empresa. |
| ¿Qué sabe hacer? | Mirar una carpeta, proponer cambios, hacerlos si le das permiso y deshacerlos. |
| ¿Por qué falla? | Puede entender mal lo que pides, o hacer caso a una orden escondida en un archivo. Por eso pregunta antes. |

## Cómo funciona

El bucle es el del [módulo 15](../../modulos/15-agentes/README.md), sin cambios. Lo que se añade es todo lo que hay alrededor, y ninguna de estas defensas depende de que el modelo se porte bien:

| Defensa | Qué impide |
|---|---|
| **Valla.** Cada ruta se resuelve, enlaces incluidos, y tiene que quedar dentro | Leer o escribir fuera de la carpeta |
| **Pocas herramientas.** Listar, leer, mover y crear | Borrar, ejecutar programas o usar la red |
| **Sin enlaces.** No mueve un archivo a través de un acceso que apunta a otro | Mover otra cosa de la que se ve |
| **Nunca pisa.** Si el destino existe, da error | Perder un archivo |
| **Permiso.** Pregunta antes de cada cambio | Cambios que no querías |
| **Diario.** Apunta cada acción antes de hacerla | No poder volver atrás |

La valla son dos líneas, y el orden importa: primero se resuelve la ruta y después se comprueba.

```python
final = (self.carpeta / ruta).resolve()
if final != self.carpeta and self.carpeta not in final.parents:
    raise PermissionError(f"'{ruta}' está fuera de la carpeta de trabajo")
```

Cuando algo falla o la persona dice que no, el modelo lo recibe como texto y puede probar otra cosa.

## Dónde falla

**El permiso cansa.** Tras veinte preguntas, cualquiera pulsa «sí» sin leer. `--si-a-todo` existe porque hay un diario para deshacer, no porque sea seguro.

**Dentro de la carpeta puede hacer un desastre.** La valla no evita que mezcle dos proyectos. El diario sí permite volver.

**Lee lo que haya.** Si metes en la carpeta un archivo con contraseñas, el modelo puede leerlo. Con `--claude`, eso llega al servicio del modelo. Lo que no tiene es una herramienta para mandarlo a otro sitio, y esa es la defensa: [quitar una de las tres patas](../../modulos/22-seguridad/README.md).

**Deshacer lo deshace todo.** Vuelve al principio del diario, no a la última sesión. Y el diario es un archivo más: quien pueda escribir en la carpeta puede cambiarlo. Por eso, al deshacer, sus rutas pasan por la misma valla.

**Solo entiende texto.** Las fotos y los PDF los ordena por el nombre.

## Para seguir

- **Sin programar.** En la página, deja un archivo que lo engañe con la valla puesta. Pista: la valla vigila la carpeta, no lo que tú querías.
- Agrupa los permisos: que proponga el plan completo y lo apruebes de una vez.
- Añade una herramienta para buscar dentro de los archivos y mira si gasta menos llamadas.
- Escribe diez encargos con su resultado esperado y conviértelos en un [examen](../../modulos/20-evaluacion/README.md).
