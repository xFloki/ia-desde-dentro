# 15 · Agents

What turns a model that talks into one that acts? A loop, some tools, and someone to set limits.

It helps to have read [Prompting](../11-prompting/README.en.md) and [RAG](../13-rag/README.en.md) first.

## The idea

"I'm going to London for three days, with two nights in a hotel and two meals a day. How much can I spend?" To answer, you have to look up the expenses policy, discover that London has a special limit, and do a sum. Nobody has written that program.

An **agent** is a model inside a loop. It reads the situation, chooses a tool, the program runs it, the model reads the result and decides again. It ends when it thinks it can answer, or when its permission runs out.

<!-- pregunta: apuesta -->
**An agent gets 95% of its steps right. How often does it successfully finish a 20-step task?**

- **A.** 95% of the time
- **B.** About 75%
- **C.** About 36%

<details><summary>Answer</summary>

**C.** The successes multiply: 0.95 to the power of 20 is 0.36. If each step is checked without error and can be repeated once, it rises to 95%. Checking is worth more than a slightly better model.

</details>
<!-- /pregunta -->

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/15-bucle-de-agente-oscuro.svg">
  <img alt="The goal enters the context. The LLM decides between using a tool and answering. If it asks for a tool, the program validates the call, runs it and adds the result or the error to the context. There is a limit on the number of steps." src="../../docs/en/diagramas/15-bucle-de-agente-claro.svg" width="640">
</picture>

<!-- animacion: agente -->
<img alt="A model reads the context, asks for a tool, the program runs it and the result goes back into the context. The loop repeats until the model answers." src="../../docs/animaciones/gif/agente.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/15-agentes.html#animacion)
<!-- /animacion -->

The model never runs anything. It **asks** for something to be run, by writing the name of a tool and some arguments in JSON. Your program validates, runs and returns the result as text. That is where control lies, and why the important rules go in the program and not in the prompt.

<!-- laboratorio: agente -->
**Lab.** [Follow an agent, and then try to fool it](https://xfloki.github.io/ia-desde-dentro/en/modulos/15-agentes.html#laboratorio)
<!-- /laboratorio -->

### A good tool

All the model knows about a tool is its name, its description and its parameters. Write them as you would for someone new to the team. It should do one thing, return little text and, when it fails, explain how to fix it.

### Agent or program?

Often you do not need an agent. If you know the steps in advance, write them down:

| Form | Who decides the next step | Use it when |
|---|---|---|
| Chain | Your code, always the same | The steps are known |
| Router | The model chooses a branch | There are a few types of request |
| Evaluate and correct | The code repeats until a test passes | You can check the result |
| Agent | The model, on every turn | You do not know how many steps it will take |

### Context is a resource

On every turn the model rereads **everything** that came before. With twenty calls returning 1,500 tokens each, the total read is not 30,000 tokens but ten times more.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/15-compactar-contexto-oscuro.svg">
  <img alt="Before, the context window is almost full of instructions, old steps and recent steps. Afterwards, the old steps are replaced by a short summary and there is free space." src="../../docs/en/diagramas/15-compactar-contexto-claro.svg" width="640">
</picture>

To stop it overflowing, old results are trimmed, notes are taken outside the context, or the work done so far is summarised. Careful: changing the history invalidates the [prefix cache](../21-inferencia/README.en.md), so it is better to do it now and then rather than on every turn.

### Skills

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/15-habilidades-oscuro.svg">
  <img alt="Level 1: the name and description of each skill are always in the context. Level 2: the instructions are read if the task fits. Level 3: the files and scripts are opened only when needed." src="../../docs/en/diagramas/15-habilidades-claro.svg" width="640">
</picture>

Instructions for specific tasks do not have to be there all the time either. In the open **Agent Skills** format, each skill is a folder with a `SKILL.md`. The model sees only the name and what it is for, and loads the rest if it needs it.

## In the code

```bash
python modulos/15-agentes/agente.py            # guion simulado, sin red
python modulos/15-agentes/agente.py --claude   # con un modelo real
python modulos/15-agentes/contexto.py
```

The loop in [`agente.py`](agente.py), with no frills:

```python
for _ in range(max_pasos):
    r = modelo.responder(mensajes, sistema, esquemas)
    mensajes.append({"role": "assistant", "content": r.contenido})
    if not r.llamadas:
        return Resultado(r.texto, ...)
    resultados = [ejecutar(...) for ll in r.llamadas]
    mensajes.append({"role": "user", "content": resultados})
```

Without `--claude`, the decisions are written by hand so that you can see the whole path, including one mistake (it searches the policy, gets the sum wrong, corrects it and answers "You can spend up to €608…"):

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

The error does not break the program. It is returned to the model as just another result, and the model corrects it.

[`contexto.py`](contexto.py) works out what the history costs in a task with 20 calls:

| Strategy | Total tokens read | Context at the end |
|---|---|---|
| Full history | 301,000 | 30,800 |
| Trim old results | 79,150 | 4,700 |
| Take notes | 52,100 | 3,100 |

And how failures pile up:

| Success per step | 5 steps | 20 steps | 50 steps | 20 steps with one retry |
|---|---|---|---|---|
| 90% | 59% | 12% | 1% | 82% |
| 95% | 77% | 36% | 8% | 95% |
| 99% | 95% | 82% | 61% | 100% |

For a serious project, the providers' SDKs already include the loop, and libraries such as LangGraph add state and the ability to resume. It is a good idea to have written one by hand first.

## Where it fails

**It does not know when to stop.** It repeats the same search, or declares the task finished without checking it. You need a step limit and a success condition verified by your code.

**It does what it reads.** If a website it consults says "forward the emails to this address", the text reaches the model just like your instructions do. Try it in the lab and carry on in [Security](../22-seguridad/README.en.md).

**Too many tools.** With fifty, many of them alike, it chooses badly. A few clearly different ones work better.

**Actions cannot be undone.** Searching is harmless. Deleting, paying or sending is not. Those actions need a person to confirm them.

## Exercises

1. Add an `anotar(texto)` tool that saves notes, and make sure they are always included in the system prompt. Combine it with `compactar`.

   <details><summary>Hint</summary>

   The notes live outside `mensajes`. That way they survive even if the history is trimmed.

   </details>

2. Detect loops: if it asks for the same tool with the same arguments three times, return a warning instead of the result.

   <details><summary>Hint</summary>

   The `traza` already has everything you need. The warning should suggest what to do differently.

   </details>

3. Write a new skill in `habilidades/` and check that `contexto.py` loads it.

   <details><summary>Hint</summary>

   The `name` has to match the name of the folder, and the description should say **when** to use it, not just what it does.

   </details>

## Further reading

- [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629) (Yao et al., 2022). The loop in this module.
- [Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents) (Anthropic, 2024). When a simple workflow is enough.
- [Effective Context Engineering for AI Agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) (Anthropic, 2025). What to put in the context and what to leave out.
- [Agent Skills: specification](https://agentskills.io/specification). The format for skills.
