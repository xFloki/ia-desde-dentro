# 16 · MCP and multi-agent systems

How are models connected to tools and to each other? With a common plug for the first, and by sharing out the work for the second, only when it pays off.

It helps to have read [Agents](../15-agentes/README.en.md) first.

## The idea

You have three AI applications and ten services you want to connect to them: the calendar, the database, the warehouse. Built by hand, that is thirty connectors. With a common protocol it is thirteen: each application learns to speak it once, and so does each service. That is **MCP**, the *Model Context Protocol*.

The other half of the module is about sharing out work. If there are eight documents to read, one agent can read them all and end up with its head full, or it can hand each one to a helper and receive only the conclusions.

<!-- pregunta: apuesta -->
**How many more tokens than a normal conversation did the multi-agent system measured by Anthropic in 2025 use?**

- **A.** Twice as many
- **B.** About 4 times as many
- **C.** About 15 times as many

<details><summary>Answer</summary>

**C.** About 4 times as many is what a single agent used. Several at once, about 15. It has to be worth it.

</details>
<!-- /pregunta -->

## How it works

### MCP

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/16-mcp-arquitectura-oscuro.svg">
  <img alt="A host application contains the LLM and two MCP clients. One client talks over stdio to a local file server and the other over Streamable HTTP to a remote server. Each server offers tools, resources and prompts." src="../../docs/en/diagramas/16-mcp-arquitectura-claro.svg" width="640">
</picture>

The application that contains the model is the **host**, and it opens one **client** for each **server**. A server offers tools (actions), resources (data to read) and prompts (templates). They talk over standard input and output if the server is local, or over HTTP if it is remote. The messages are JSON-RPC: a method, some parameters and a number to match up the reply.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/16-mcp-llamada-oscuro.svg">
  <img alt="Sequence between client and server: server/discover, optional; tools/list, which returns the list of tools; and tools/call, which returns the result. Each request carries its protocol version and the client's capabilities." src="../../docs/en/diagramas/16-mcp-llamada-claro.svg" width="640">
</picture>

<!-- animacion: mcp -->
<img alt="First, three applications and four services are all connected to one another. With MCP each one speaks a single protocol. Then you see the exchange of messages needed to use a tool." src="../../docs/animaciones/gif/mcp.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/16-mcp-y-multiagente.html#animacion)
<!-- /animacion -->

<!-- laboratorio: mcp -->
**Lab.** [Write the request yourself and see what the server replies](https://xfloki.github.io/ia-desde-dentro/en/modulos/16-mcp-y-multiagente.html#laboratorio)
<!-- /laboratorio -->

> [!IMPORTANT]
> The revision of 28 July 2026 changed quite a lot. There is no opening handshake (`initialize`) and there are no sessions any more: each request carries its version and its capabilities in `_meta`. Many tutorials explain the old way. The code in this module uses the new one.

### Several agents

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/16-orquestador-oscuro.svg">
  <img alt="The orchestrator splits the task into three parts and assigns them to three workers that work in parallel, each with its own context. Then a synthesis step gathers their results into the answer." src="../../docs/en/diagramas/16-orquestador-claro.svg" width="640">
</picture>

A widely used pattern is **orchestrator and workers**. One splits the task; the others work in parallel with their own clean context and return a summary. They do not talk to each other.

| Sharing out pays off if… | A single agent is better if… |
|---|---|
| The parts are independent | Each step depends on the previous one |
| There is a lot to read and little to report | Everyone needs to see the same thing |
| The result is worth what it costs | The task is short |

Searching twenty sources splits up well. Five agents writing one program usually turns out worse than one writing it alone, because every decision affects the others.

## In the code

```bash
python modulos/16-mcp-y-multiagente/cliente_mcp.py     # arranca el servidor y le habla
python modulos/16-mcp-y-multiagente/multiagente.py
```

The client prints every message. This is one call, asking who is responsible for a team, without the metadata or the `"jsonrpc": "2.0"` field that every message carries:

```text
→ {"id": 3, "method": "tools/call", "params": {"name": "responsable_de", "arguments": {"equipo": "Rocinante"}}}
← {"id": 3, "result": {"resultType": "complete", "content": [{"type": "text", "text": "Sansón Carrasco"}], "isError": false}}
```

With a team that does not exist, it replies with `"isError": true` and the text "No existe el equipo 'babieca'. Equipos: rocinante, rucio, yelmo" (that team does not exist, and these are the ones that do). It is an error in the **tool**, not in the protocol, and that is why it arrives as text: so that the model can read it and correct itself.

The server, in [`servidor_mcp.py`](servidor_mcp.py), uses only the standard library, so that you can see the messages. For a real one, the official MCP SDK reduces it to decorating functions.

In [`multiagente.py`](multiagente.py), eight workers read one document each and extract the deadlines. Between them they read 4,290 characters, and 1,438 reach the orchestrator. Its context ends up 66% smaller. Sharing out the work takes two lines:

```python
with ThreadPoolExecutor(paralelo) as grupo:
    return list(grupo.map(lambda d: trabajador(modelo, *d), documentos.items()))
```

## Where it fails

**Installing a server means running someone else's code.** A local server has your user's permissions. And the descriptions of its tools are read by the model, so they can carry hidden orders.

**The telephone game.** Every summary loses details. If a worker misreads its assignment, the orchestrator receives a clean, wrong conclusion.

**Vague assignments.** "Research the topic" makes three workers look for the same thing. Each one needs a goal, an output format and some limits.

**Debugging is much harder.** With five agents in parallel you need traces of each one to understand what happened.

## Exercises

1. Add the tool `buscar_politica(consulta)` to the server, using the search engine from [module 13](../13-rag/README.en.md).

   <details><summary>Hint</summary>

   One more entry in `HERRAMIENTAS` and one more branch in `atender`. To import the search engine, add the module 13 folder to `sys.path`, as `agente.py` does. Take care over the description: it is all the model will see.

   </details>

2. Connect the agent from [module 15](../15-agentes/README.en.md) to the MCP server: let it discover the tools instead of having them written in.

   <details><summary>Hint</summary>

   `para_el_modelo` already translates the description. What is missing is creating one function per tool that calls `c.pedir("tools/call", ...)`.

   </details>

3. Make the orchestrator detect contradictions: two workers giving different deadlines for the same thing.

   <details><summary>Hint</summary>

   You need each finding to say what it refers to in comparable words. Ask the workers for a stricter format.

   </details>

## Further reading

- [MCP changes 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog). What has changed and why.
- [How We Built Our Multi-Agent Research System](https://www.anthropic.com/engineering/multi-agent-research-system) (Anthropic, 2025). The usage figures come from here.
- [Why Do Multi-Agent LLM Systems Fail?](https://arxiv.org/abs/2503.13657) (Cemri et al., 2025). A catalogue of real failures.
