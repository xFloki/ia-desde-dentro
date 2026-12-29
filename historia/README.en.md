# Story mode

First day at Ínsula Barataria, a delivery company. Your job is to build its assistant from scratch. In each chapter you program one part, talk to it and give it the same exam again.

<!-- capitulos -->

| | Chapter | Part | Modules | Exam |
|---|---|---|---|---|
| 1 | [Make it talk](01-habla/README.en.md) | Voice | [Tokenization](../modulos/04-tokenizacion/README.en.md), [Text generation](../modulos/08-generacion/README.en.md) | 1 out of 20 |
| 2 | [Make it sit an exam](02-mide/README.en.md) | Exam | [Evaluation](../modulos/20-evaluacion/README.en.md) | 1 out of 20 |
| 3 | [Make it understand what you mean](03-compara/README.en.md) | Meaning | [Embeddings](../modulos/05-embeddings/README.en.md) | 0 out of 20 |
| 4 | [Make it get to the point](04-busca/README.en.md) | Search | [Vector search](../modulos/12-busqueda-vectorial/README.en.md), [RAG](../modulos/13-rag/README.en.md) | 3 out of 20 |
| 5 | [Make it notice the details](05-afina/README.en.md) | Aim | [Advanced RAG](../modulos/14-rag-avanzado/README.en.md) | 7 out of 20 |
| 6 | [Make it know when to keep quiet](06-cita/README.en.md) | Citations | [Prompting and structured outputs](../modulos/11-prompting/README.en.md) | 10 out of 20 |
| 7 | [Make it notice the tone](07-distingue/README.en.md) | Ear | [Learning from data](../modulos/01-aprender-de-datos/README.en.md) | 12 out of 20 |
| 8 | [Make it remember](08-recuerda/README.en.md) | Memory | [Attention](../modulos/06-atencion/README.en.md) | 14 out of 20 |
| 9 | [Make it do things](09-actua/README.en.md) | Hands | [Agents](../modulos/15-agentes/README.en.md) | 15 out of 20 |
| 10 | [Make it plug into everything](10-enchufa/README.en.md) | Socket | [MCP and multi-agent systems](../modulos/16-mcp-y-multiagente/README.en.md) | 16 out of 20 |
| 11 | [Make it wary](11-desconfia/README.en.md) | Lock | [Security](../modulos/22-seguridad/README.en.md) | 17 out of 20 |

<!-- /capitulos -->

> [!NOTE]
> The company, its documents and its assistant speak Spanish. The assistant searches with word vectors learned from Spanish, so it does not understand questions in English. In each chapter you will find what the suggested questions mean.

<a id="la-inspeccion"></a>

## The inspection

You have seen the exam eleven times. Perhaps your assistant is good, or perhaps you have been adjusting it to those twenty questions without meaning to. To find out there is another exam, with thirteen questions that have not come up until now.

<!-- inspeccion -->
<!-- /inspeccion -->

The version with all our solutions gets <!-- nota: inspeccion -->7<!-- /nota --> out of thirteen. It fails more than in its usual exam, and that is normal: the score that counts is the one on new questions.

## Take it with you

On the website you can download your assistant as a single file, with the parts you have written. It only needs Python and NumPy. In this repository you have the version with the solutions:

```bash
python historia/asistente.py                 # talk to it
python historia/asistente.py --capitulo 4    # as it was at the end of chapter 4
python historia/asistente.py --examen        # the score of each chapter
```

## What it is not

It does not have a large language model inside. The decisions are made by rules written by hand, and it answers by copying the paragraph it finds. Everything around that, which is searching, citing, remembering, using tools and being wary, works the same way with a real model.

To take that step with your own documents, carry on with the [final project](../guias/proyecto-final.en.md).
