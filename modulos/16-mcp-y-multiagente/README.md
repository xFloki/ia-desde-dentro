# 16 · MCP y sistemas multiagente

¿Cómo se conectan los modelos con herramientas y entre sí? Con un enchufe común para lo primero, y repartiendo el trabajo para lo segundo, solo cuando compensa.

Conviene haber leído antes [Agentes](../15-agentes/README.md).

## La idea

Tienes tres aplicaciones con IA y diez servicios que quieres conectarles: el calendario, la base de datos, el almacén. Hechos a mano son treinta conectores. Con un protocolo común son trece: cada aplicación aprende a hablarlo una vez, y cada servicio también. Eso es **MCP**, el *Model Context Protocol*.

La otra mitad del módulo trata de repartir. Si hay que leer ocho documentos, un agente puede leerlos todos y acabar con la cabeza llena, o puede encargar cada uno a un ayudante y recibir solo las conclusiones.

<!-- pregunta: apuesta -->
**¿Cuántos tokens más que una conversación normal gastaba el sistema multiagente que midió Anthropic en 2025?**

- **A.** El doble
- **B.** Unas 4 veces más
- **C.** Unas 15 veces más

<details><summary>Respuesta</summary>

**C.** Unas 4 veces más era lo que gastaba un solo agente. Varios a la vez, unas 15. Tiene que valer la pena.

</details>
<!-- /pregunta -->

## Cómo funciona

### MCP

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/16-mcp-arquitectura-oscuro.svg">
  <img alt="Una aplicación anfitriona contiene el LLM y dos clientes MCP. Un cliente habla por stdio con un servidor local de archivos y otro por Streamable HTTP con un servidor remoto. Cada servidor ofrece herramientas, recursos y prompts." src="../../docs/diagramas/16-mcp-arquitectura-claro.svg" width="640">
</picture>

La aplicación que contiene el modelo es el **anfitrión**, y abre un **cliente** por cada **servidor**. Un servidor ofrece herramientas (acciones), recursos (datos para leer) y prompts (plantillas). Se habla por la entrada y salida estándar si es local, o por HTTP si es remoto. Los mensajes son JSON-RPC: un método, unos parámetros y un número para emparejar la respuesta.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/16-mcp-llamada-oscuro.svg">
  <img alt="Secuencia entre cliente y servidor: server/discover, opcional; tools/list, que devuelve la lista de herramientas; y tools/call, que devuelve el resultado. Cada petición lleva su versión del protocolo y las capacidades del cliente." src="../../docs/diagramas/16-mcp-llamada-claro.svg" width="640">
</picture>

<!-- animacion: mcp -->
<img alt="Primero, tres aplicaciones y cuatro servicios se conectan todos con todos. Con MCP cada uno habla un solo protocolo. Después se ve el intercambio de mensajes para usar una herramienta." src="../../docs/animaciones/gif/mcp.gif" width="640">

[Verla paso a paso, a tu ritmo](https://xfloki.github.io/ia-desde-dentro/modulos/16-mcp-y-multiagente.html#animacion)
<!-- /animacion -->

<!-- laboratorio: mcp -->
**Laboratorio.** [Escribe tú la petición y mira qué contesta el servidor](https://xfloki.github.io/ia-desde-dentro/modulos/16-mcp-y-multiagente.html#laboratorio)
<!-- /laboratorio -->

> [!IMPORTANT]
> La revisión del 28 de julio de 2026 cambió bastante. Ya no hay saludo inicial (`initialize`) ni sesiones: cada petición lleva su versión y sus capacidades en `_meta`. Muchos tutoriales explican la forma antigua. El código de este módulo usa la nueva.

### Varios agentes

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/16-orquestador-oscuro.svg">
  <img alt="El orquestador divide la tarea en tres partes y las asigna a tres trabajadores que trabajan en paralelo, cada uno con su contexto. Después una síntesis reúne sus resultados en la respuesta." src="../../docs/diagramas/16-orquestador-claro.svg" width="640">
</picture>

Un patrón muy usado es el de **orquestador y trabajadores**. Uno divide la tarea, los demás trabajan en paralelo con su propio contexto limpio y devuelven un resumen. No se hablan entre ellos.

| Repartir compensa si… | Mejor un solo agente si… |
|---|---|
| Las partes son independientes | Cada paso depende del anterior |
| Hay mucho que leer y poco que contar | Todos necesitan ver lo mismo |
| El resultado vale lo que cuesta | La tarea es corta |

Buscar en veinte fuentes se reparte bien. Escribir un programa entre cinco suele salir peor que escribirlo uno, porque cada decisión afecta a las demás.

## En el código

```bash
python modulos/16-mcp-y-multiagente/cliente_mcp.py     # arranca el servidor y le habla
python modulos/16-mcp-y-multiagente/multiagente.py
```

El cliente imprime cada mensaje. Esta es una llamada, sin los metadatos ni el campo `"jsonrpc": "2.0"` que lleva todo mensaje:

```text
→ {"id": 3, "method": "tools/call", "params": {"name": "responsable_de", "arguments": {"equipo": "Rocinante"}}}
← {"id": 3, "result": {"resultType": "complete", "content": [{"type": "text", "text": "Sansón Carrasco"}], "isError": false}}
```

Con un equipo que no existe responde `"isError": true` y el texto «No existe el equipo 'babieca'. Equipos: rocinante, rucio, yelmo». Es un error de la **herramienta**, no del protocolo, y por eso llega como texto: para que el modelo lo lea y corrija.

El servidor, en [`servidor_mcp.py`](servidor_mcp.py), solo usa la biblioteca estándar, para que se vean los mensajes. Para uno de verdad, el SDK oficial de MCP lo reduce a decorar funciones.

En [`multiagente.py`](multiagente.py), ocho trabajadores leen un documento cada uno y extraen los plazos. Leen 4.290 caracteres entre todos y al orquestador le llegan 1.438. Su contexto queda un 66 % más pequeño. El reparto son dos líneas:

```python
with ThreadPoolExecutor(paralelo) as grupo:
    return list(grupo.map(lambda d: trabajador(modelo, *d), documentos.items()))
```

## Dónde falla

**Instalar un servidor es ejecutar código ajeno.** Un servidor local tiene los permisos de tu usuario. Y las descripciones de sus herramientas las lee el modelo, así que pueden llevar órdenes escondidas.

**El teléfono escacharrado.** Cada resumen pierde detalles. Si un trabajador malinterpreta su encargo, el orquestador recibe una conclusión limpia y equivocada.

**Encargos vagos.** «Investiga el tema» hace que tres trabajadores busquen lo mismo. Cada uno necesita un objetivo, un formato de salida y unos límites.

**Depurar cuesta mucho más.** Con cinco agentes en paralelo hacen falta trazas de cada uno para entender qué ha pasado.

## Ejercicios

1. Añade al servidor la herramienta `buscar_politica(consulta)` usando el buscador del [módulo 13](../13-rag/README.md).

   <details><summary>Pista</summary>

   Una entrada más en `HERRAMIENTAS` y una rama más en `atender`. Para importar el buscador, añade la carpeta del módulo 13 a `sys.path`, como hace `agente.py`. Cuida la descripción: es todo lo que verá el modelo.

   </details>

2. Conecta el agente del [módulo 15](../15-agentes/README.md) al servidor MCP: que descubra las herramientas en lugar de tenerlas escritas.

   <details><summary>Pista</summary>

   `para_el_modelo` ya traduce la descripción. Falta crear una función por herramienta que llame a `c.pedir("tools/call", ...)`.

   </details>

3. Haz que el orquestador detecte contradicciones: dos trabajadores que dan plazos distintos para lo mismo.

   <details><summary>Pista</summary>

   Necesitas que cada hallazgo diga a qué se refiere con palabras comparables. Pide un formato más estricto a los trabajadores.

   </details>

## Para saber más

- [Cambios de MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog). Lo que ha cambiado y por qué.
- [How We Built Our Multi-Agent Research System](https://www.anthropic.com/engineering/multi-agent-research-system) (Anthropic, 2025). De aquí salen las cifras de gasto.
- [Why Do Multi-Agent LLM Systems Fail?](https://arxiv.org/abs/2503.13657) (Cemri y otros, 2025). Un catálogo de fallos reales.
