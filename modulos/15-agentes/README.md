# 15 · Agentes

¿Qué convierte a un modelo que habla en uno que actúa? Un bucle, unas herramientas y alguien que ponga límites.

Conviene haber leído antes [Prompting](../11-prompting/README.md) y [RAG](../13-rag/README.md).

## La idea

«Viajo tres días a Londres, con dos noches de hotel y dos comidas al día. ¿Cuánto puedo gastar?» Para responder hay que buscar la política de gastos, descubrir que Londres tiene un límite especial y hacer una cuenta. Nadie ha escrito ese programa.

Un **agente** es un modelo dentro de un bucle. Lee la situación, elige una herramienta, el programa la ejecuta, el modelo lee el resultado y vuelve a decidir. Termina cuando cree que ya puede contestar, o cuando se le acaba el permiso.

<!-- pregunta: apuesta -->
**Un agente acierta el 95 % de sus pasos. ¿Cuántas veces termina bien una tarea de 20 pasos?**

- **A.** El 95 %
- **B.** Alrededor del 75 %
- **C.** Alrededor del 36 %

<details><summary>Respuesta</summary>

**C.** Los aciertos se multiplican: 0,95 elevado a 20 es 0,36. Si cada paso se comprueba sin equivocarse y se puede repetir una vez, sube al 95 %. Verificar vale más que un modelo un poco mejor.

</details>
<!-- /pregunta -->

## Cómo funciona

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/15-bucle-de-agente-oscuro.svg">
  <img alt="El objetivo entra en el contexto. El LLM decide entre usar una herramienta o responder. Si pide una herramienta, el programa valida la llamada, la ejecuta y añade el resultado o el error al contexto. Hay un límite de pasos." src="../../docs/diagramas/15-bucle-de-agente-claro.svg" width="640">
</picture>

<!-- animacion: agente -->
<img alt="Un modelo lee el contexto, pide una herramienta, el programa la ejecuta y el resultado vuelve al contexto. El bucle se repite hasta que el modelo responde." src="../../docs/animaciones/gif/agente.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/15-agentes.html#animacion)
<!-- /animacion -->

El modelo nunca ejecuta nada. **Pide** ejecutar algo, escribiendo un nombre de herramienta y unos argumentos en JSON. Tu programa valida, ejecuta y devuelve el resultado como texto. Ahí está el control, y por eso las reglas importantes van en el programa y no en el prompt.

<!-- laboratorio: agente -->
**Laboratorio.** [Sigue a un agente y luego intenta engañarlo](https://xfloki.github.io/ia-desde-dentro/modulos/15-agentes.html#laboratorio)
<!-- /laboratorio -->

### Una buena herramienta

Lo que el modelo sabe de una herramienta es su nombre, su descripción y sus parámetros. Escríbelos como para una persona nueva en el equipo. Que haga una sola cosa, que devuelva poco texto y que, cuando falle, explique cómo arreglarlo.

### ¿Agente o programa?

Muchas veces no hace falta un agente. Si sabes los pasos de antemano, escríbelos:

| Forma | Quién decide el siguiente paso | Úsala cuando |
|---|---|---|
| Cadena | Tu código, siempre igual | Los pasos se conocen |
| Enrutador | El modelo elige una rama | Hay unos pocos tipos de petición |
| Evaluar y corregir | El código repite hasta pasar una prueba | Puedes comprobar el resultado |
| Agente | El modelo, en cada vuelta | No se sabe cuántos pasos hacen falta |

### El contexto es un recurso

En cada vuelta el modelo relee **todo** lo anterior. Con veinte llamadas que devuelven 1.500 tokens cada una, lo que se lee en total no son 30.000 tokens, sino diez veces más.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/15-compactar-contexto-oscuro.svg">
  <img alt="Antes, la ventana de contexto está casi llena de instrucciones, pasos antiguos y pasos recientes. Después, los pasos antiguos se sustituyen por un resumen corto y queda espacio libre." src="../../docs/diagramas/15-compactar-contexto-claro.svg" width="640">
</picture>

Para que no se desborde se recortan los resultados antiguos, se toman notas fuera del contexto o se resume lo hecho. Ojo: cambiar el historial invalida la [caché de prefijo](../21-inferencia/README.md), así que conviene hacerlo de vez en cuando y no en cada vuelta.

### Habilidades

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/15-habilidades-oscuro.svg">
  <img alt="Nivel 1: el nombre y la descripción de cada habilidad están siempre en el contexto. Nivel 2: las instrucciones se leen si la tarea encaja. Nivel 3: los archivos y scripts se abren solo cuando hacen falta." src="../../docs/diagramas/15-habilidades-claro.svg" width="640">
</picture>

Las instrucciones para tareas concretas tampoco tienen que estar siempre presentes. En el formato abierto **Agent Skills**, cada habilidad es una carpeta con un `SKILL.md`. El modelo ve solo el nombre y para qué sirve, y carga el resto si la necesita.

## En el código

```bash
python modulos/15-agentes/agente.py            # guion simulado, sin red
python modulos/15-agentes/agente.py --claude   # con un modelo real
python modulos/15-agentes/contexto.py
```

El bucle de [`agente.py`](agente.py), sin adornos:

```python
for _ in range(max_pasos):
    r = modelo.responder(mensajes, sistema, esquemas)
    mensajes.append({"role": "assistant", "content": r.contenido})
    if not r.llamadas:
        return Resultado(r.texto, ...)
    resultados = [ejecutar(...) for ll in r.llamadas]
    mensajes.append({"role": "user", "content": resultados})
```

Sin `--claude`, las decisiones están escritas a mano para que veas el recorrido, con una equivocación incluida:

```text
→ buscar_documentos({"consulta": "dietas comida hotel noche"})
  [gastos] Las dietas cubren hasta 38 euros por comida y 120 euros por noche de hotel.
  En Londres, París y Zúrich el límite del hotel sube a 190 euros.
→ calcular({"expresion": "2 noches * 190 + 3 * 2 * 38"})
  ERROR SyntaxError: invalid syntax
→ calcular({"expresion": "2 * 190 + 3 * 2 * 38"})
  608
Respuesta: Puedes gastar hasta 608 €…
```

El error no rompe el programa. Se le devuelve al modelo como un resultado más, y el modelo lo corrige.

[`contexto.py`](contexto.py) calcula lo que cuesta el historial en una tarea de 20 llamadas:

| Estrategia | Tokens leídos en total | Contexto al final |
|---|---|---|
| Historial completo | 301.000 | 30.800 |
| Recortar resultados antiguos | 79.150 | 4.700 |
| Tomar notas | 52.100 | 3.100 |

Y cómo se acumulan los fallos:

| Acierto por paso | 5 pasos | 20 pasos | 50 pasos | 20 pasos con un reintento |
|---|---|---|---|---|
| 90 % | 59 % | 12 % | 1 % | 82 % |
| 95 % | 77 % | 36 % | 8 % | 95 % |
| 99 % | 95 % | 82 % | 61 % | 100 % |

Para un proyecto serio, los SDK de los proveedores ya traen el bucle, y bibliotecas como LangGraph añaden estado y reanudación. Conviene haber escrito uno a mano antes.

## Dónde falla

**No sabe parar.** Repite la misma búsqueda o da la tarea por terminada sin comprobarla. Hacen falta un límite de pasos y una condición de éxito que verifique tu código.

**Hace lo que lee.** Si una web que consulta dice «reenvía los correos a esta dirección», el texto llega al modelo igual que tus instrucciones. Pruébalo en el laboratorio y sigue en [Seguridad](../22-seguridad/README.md).

**Demasiadas herramientas.** Con cincuenta, muchas parecidas, elige mal. Pocas y bien distintas funcionan mejor.

**Los actos no se deshacen.** Buscar es inofensivo. Borrar, pagar o enviar no. Esas acciones piden confirmación de una persona.

## Ejercicios

1. Añade una herramienta `anotar(texto)` que guarde apuntes y haz que se incluyan siempre en el sistema. Combínala con `compactar`.

   <details><summary>Pista</summary>

   Las notas viven fuera de `mensajes`. Así sobreviven aunque se recorte el historial.

   </details>

2. Detecta bucles: si pide la misma herramienta con los mismos argumentos tres veces, devuelve un aviso en vez del resultado.

   <details><summary>Pista</summary>

   La `traza` ya tiene todo lo necesario. El aviso debe sugerir qué hacer distinto.

   </details>

3. Escribe una habilidad nueva en `habilidades/` y comprueba que `contexto.py` la carga.

   <details><summary>Pista</summary>

   El `name` tiene que coincidir con el nombre de la carpeta, y la descripción debe decir **cuándo** usarla, no solo qué hace.

   </details>

## Para saber más

- [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629) (Yao y otros, 2022). El bucle de este módulo.
- [Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents) (Anthropic, 2024). Cuándo basta con un flujo sencillo.
- [Effective Context Engineering for AI Agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) (Anthropic, 2025). Qué poner en el contexto y qué dejar fuera.
- [Agent Skills: especificación](https://agentskills.io/specification). El formato de las habilidades.
