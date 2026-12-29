# AI from the inside

[Leer en español](README.md)

An open course for understanding artificial intelligence by building it: 33 modules, eighteen projects to use with your own data and a website where you can touch everything. The code is written from scratch and the results are measured.

**[Open the interactive website](https://xfloki.github.io/ia-desde-dentro/en/)** · [Projects](#projects) · [Syllabus](#syllabus) · [Routes](#where-to-start) · [Labs](https://xfloki.github.io/ia-desde-dentro/en/laboratorios.html) · [Glossary](https://xfloki.github.io/ia-desde-dentro/en/glosario.html)

The course was written in Spanish and this is its translation. The explanations, the website and the labs are in English. The Python programs, their comments and the example texts, such as *Don Quixote*, are still in Spanish, with a translation beside them where you need it.

## Projects

Eighteen complete programs that bring several modules together. You can try them [on the website](https://xfloki.github.io/ia-desde-dentro/en/#proyectos), without installing anything and without your data leaving the browser. The Python version is the serious one: real files, long texts and, if you like, a real language model.

<img alt="The projects on the website: eighty cars learn to go round a track, a network guesses that the drawing is a house before it is finished, a snake goes from knowing nothing to eating again and again, a program guesses that you are thinking of a giraffe with eight questions, four digits slowly emerge from an image of noise, some surfers roam a hand-drawn website and discover its most important page, even if someone tries to cheat, a sunset is reduced to six colours nobody has chosen, and then to three, ten and sixteen, and an encrypted letter gradually reads itself without knowing the key." src="docs/proyectos.gif" width="800">

<!-- proyectos -->

| Project | What it does |
|---|---|
| [Cars that learn to drive](proyectos/coche-que-aprende/README.en.md) | Eighty cars that start out crashing and within a few generations go round the track on their own, without anyone explaining anything to them. |
| [Draw and it guesses](proyectos/adivina-mi-dibujo/README.en.md) | It asks you to draw a cat and you have twenty seconds for a small network to recognise it. It looks at every stroke as you make it and keeps changing its mind. |
| [The snake that learns](proyectos/serpiente-que-aprende/README.en.md) | A snake that cannot play. Nobody tells it the rules: it only gets a reward when it eats and a punishment when it dies. Game by game, it fills in a table of 216 numbers, and with it ends up playing as well as a rule written by hand. |
| [Compose a melody](proyectos/compone-una-melodia/README.en.md) | Play four notes on the piano and a small network carries on with the tune, chords included. It also composes on its own. It is the same GPT that in this course writes letter by letter like *Don Quixote*, without a single line changed. |
| [Teach it your gestures](proyectos/ensena-tus-gestos/README.en.md) | Make a gesture in front of the camera, press a button, and in a second and a half it has learned it. With three gestures you can play without touching the keyboard. |
| [Invent digits](proyectos/inventa-cifras/README.en.md) | You ask for a number and a network brings it out of an image of pure noise. It is the idea behind the programs that draw from a sentence, small and complete. |
| [Read your handwriting](proyectos/lee-tu-letra/README.en.md) | A small network that recognises the digits you draw, trained with the course's engine. |
| [Connect Four](proyectos/cuatro-en-raya/README.en.md) | A network that has learned to play on its own, without seeing human games or any strategy advice. Play against it. |
| [Chat with your documents](proyectos/chat-con-documentos/README.en.md) | You ask questions to a folder of texts, and each answer comes with the exact sentence that backs it up, checked by the program. |
| [Your own GPT](proyectos/tu-propio-gpt/README.en.md) | Train a language model on any text you like and find out whether it learns or copies. |
| [Message classifier](proyectos/clasificador-de-mensajes/README.en.md) | It shares out customer messages among five teams, explains why and warns you when it is unsure. |
| [Guess the language](proyectos/adivina-el-idioma/README.en.md) | Type a sentence and it guesses which language it is in, out of 17, as you type. It does not know a single word of any of them: it only counts which bits of letters are typical of each one. "th" sounds English, "ñ" Spanish and "ää" Finnish. If it gets one wrong, you teach it and it learns on the spot. |
| [Fix my spelling](proyectos/corrige-mis-faltas/README.en.md) | You write with spelling mistakes, in Spanish, and it corrects them as you type. It knows no grammar and has no dictionary: it has read *Don Quixote* and this course, has counted how many times each word appears and knows how people tend to get things wrong. With that it fixes "tambien", "aprobechar" and "hechar". |
| [The palette of your photo](proyectos/paleta-de-tu-foto/README.en.md) | Give it a photo and it extracts its main colours. Then it paints it again using only those. Nobody tells it which colours to look for: it groups the pixels that look alike, round after round, and in the lab you can see how it does it. |
| [Guess your animal](proyectos/adivina-tu-animal/README.en.md) | Think of an animal and answer yes or no. The program guesses it in about nine questions, and nobody has told it in what order to ask them: each time it chooses the one it expects to learn most from. If it fails, you tell it which one it was and it learns it. |
| [The most important page](proyectos/pagina-mas-importante/README.en.md) | Give it a folder of pages that link to each other, such as a website, a wiki or your notes, and it tells you which are the most important. It does not read what they say: it only looks at who links to whom. It is the idea Google started with, PageRank. |
| [Crack the message](proyectos/descifra-el-mensaje/README.en.md) | Write a secret message and encrypt it by swapping each letter for another: a for q, b for m... There are more possible keys than stars in the observable universe, and even so this program cracks it in a couple of seconds without knowing the key. All it knows about Spanish is which letter usually follows which, so write your message in Spanish. |
| [File agent](proyectos/agente-de-archivos/README.en.md) | An agent that tidies a folder without being able to leave it, that asks for permission and knows how to undo what it has done. |

<!-- /proyectos -->

## What makes it different

- **It works on any computer.** No GPU, no keys and nothing to pay. Almost everything depends only on NumPy, and nearly all the programs finish in under a minute.
- **There are no black boxes.** The engine that trains the networks is in [`minia/`](minia), in fewer than 400 lines. It is used to train a GPT that has read *Don Quixote*, and that same model reappears in five other modules and on the website.
- **You program on the page.** Each module has two Python exercises that are checked automatically in the browser, with nothing to install.
- **It has a story mode.** In [eleven chapters](historia/README.en.md) you program your own assistant, part by part. In each one you talk to it and give it the same exam again.
- **The numbers are real.** The tables come from running the programs, even when the result is awkward. In the RAG module, for example, hybrid search loses.
- **You can touch it.** Each module has its step-by-step animation, and there are labs where you can move the controls.
- **Each module says where it fails.** It is the part that tutorials usually leave out.

## Getting started

You need Python 3.10 or later.

```bash
git clone https://github.com/xFloki/ia-desde-dentro.git
cd ia-desde-dentro
python -m venv .venv
source .venv/bin/activate        # on Windows: .venv\Scripts\activate
pip install -e .
python modulos/08-generacion/muestreo.py
```

On Windows, saving the output to a file (`python programa.py > salida.txt`) works from `cmd`. In PowerShell 5, first run `[Console]::OutputEncoding = [Text.Encoding]::UTF8` in that window, or the accents and symbols will come out wrong.

The last command sets the *Don Quixote* GPT writing.

To see the website on your computer, without internet, double-click [`abrir.py`](abrir.py) or run `python abrir.py`, and then choose EN at the top. You need nothing installed but Python.

## Syllabus

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/en/diagramas/00-mapa-del-curso-oscuro.svg">
  <img alt="Map of the 33 modules in seven blocks: Foundations, Language, Building with LLMs, Beyond text, Taking it to production, Frontiers and Other data." src="docs/en/diagramas/00-mapa-del-curso-claro.svg" width="640">
</picture>

<!-- temario -->

### Foundations

How a machine learns, from a straight line to a network with memory.

| | Module | Question |
|---|---|---|
| 1 | [Learning from data](modulos/01-aprender-de-datos/README.en.md) | What does it mean for a machine to learn? |
| 2 | [Neural networks](modulos/02-redes-neuronales/README.en.md) | How does each weight in a network know which way to move? |
| 3 | [Classic architectures](modulos/03-arquitecturas-clasicas/README.en.md) | Why do an image and a sentence call for different networks? |

### Language

A language model taken apart piece by piece, and put back together.

| | Module | Question |
|---|---|---|
| 4 | [Tokenization](modulos/04-tokenizacion/README.en.md) | What pieces does a language model read in, and why do some languages cost it more than others? |
| 5 | [Embeddings](modulos/05-embeddings/README.en.md) | How does meaning become coordinates? |
| 6 | [Attention](modulos/06-atencion/README.en.md) | How does a word decide which of the others to look at? |
| 7 | [Transformer](modulos/07-transformer/README.en.md) | What does it take for a GPT to work from start to finish? |
| 8 | [Text generation](modulos/08-generacion/README.en.md) | How do you get from probabilities to a sentence? |
| 9 | [Fine-tuning](modulos/09-ajuste-fino/README.en.md) | How do you specialise a model without training it from scratch? |
| 10 | [Modern architectures](modulos/10-arquitecturas-modernas/README.en.md) | What has changed since the first transformer? |

### Building with LLMs

From calling a model to giving it documents, tools and teammates.

| | Module | Question |
|---|---|---|
| 11 | [Prompting and structured outputs](modulos/11-prompting/README.en.md) | How do you get an answer that a program can read? |
| 12 | [Vector search](modulos/12-busqueda-vectorial/README.en.md) | How do you find similar things among millions without looking at everything? |
| 13 | [RAG](modulos/13-rag/README.en.md) | How does a model answer using documents it has never seen? |
| 14 | [Advanced RAG](modulos/14-rag-avanzado/README.en.md) | What do you do when the answer is spread over several places, or when the search engine brings back the wrong thing? |
| 15 | [Agents](modulos/15-agentes/README.en.md) | What turns a model that talks into one that acts? |
| 16 | [MCP and multi-agent systems](modulos/16-mcp-y-multiagente/README.en.md) | How are models connected to tools and to each other? |

### Beyond text

Images, several senses at once, and learning from rewards.

| | Module | Question |
|---|---|---|
| 17 | [Diffusion and generative models](modulos/17-difusion/README.en.md) | How does an image come out of noise? |
| 18 | [Multimodal models](modulos/18-multimodal/README.en.md) | How do a photo and its description share a space? |
| 19 | [Reinforcement learning](modulos/19-refuerzo/README.en.md) | How do you learn when nobody gives you the correct answer? |

### Taking it to production

Measuring it, making it cheaper, and not getting fooled.

| | Module | Question |
|---|---|---|
| 20 | [Evaluation](modulos/20-evaluacion/README.en.md) | How do you know whether a change has improved anything? |
| 21 | [Efficient inference](modulos/21-inferencia/README.en.md) | Where does the time go when generating, and how do you get it back? |
| 22 | [Security](modulos/22-seguridad/README.en.md) | What can go wrong when a model reads other people's text? |

### Frontiers

What is moving fastest: reasoning, looking inside, listening and scaling up.

| | Module | Question |
|---|---|---|
| 23 | [Models that reason](modulos/23-razonamiento/README.en.md) | Why does a model answer better if you let it think? |
| 24 | [Interpretability](modulos/24-interpretabilidad/README.en.md) | What is going on in there? |
| 25 | [Speech and audio](modulos/25-audio/README.en.md) | How does a voice become text? |
| 26 | [Pretraining and scale](modulos/26-preentrenamiento-y-escala/README.en.md) | Where does a large model come from? |

### Other kinds of data

Networks of friends, catalogues, scenes, calendars, spreadsheets and imagined worlds.

| | Module | Question |
|---|---|---|
| 27 | [Graph networks](modulos/27-redes-de-grafos/README.en.md) | How does a network learn from something that is neither a row nor a grid, like a network of friends or a molecule? |
| 28 | [Recommender systems](modulos/28-recomendacion/README.en.md) | How does a website know which film you will like, if you have never spoken to it? |
| 29 | [Detection and segmentation](modulos/29-deteccion-y-segmentacion/README.en.md) | How does a network go from saying "there is a cat" to pointing out where it is? |
| 30 | [Time series](modulos/30-series-temporales/README.en.md) | How much bread should you bake next Saturday? |
| 31 | [Trees and tabular data](modulos/31-arboles-y-tablas/README.en.md) | What do you use when the data is not text or images, but a spreadsheet? |
| 32 | [Clustering and reduction](modulos/32-agrupar-y-reducir/README.en.md) | What can you learn from data if nobody has said what it means? |
| 33 | [World models](modulos/33-modelos-del-mundo/README.en.md) | Can you learn to do something almost without practising it? |

<!-- /temario -->

There is also a guide to [impact and regulation](guias/impacto-y-regulacion.en.md) and a [final project](guias/proyecto-final.en.md) that brings several modules together.

## Where to start

| You want to… | Modules |
|---|---|
| Understand how a chatbot works | 1, 2, 4, 5, 6, 7, 8, 9 |
| Search your documents | 5, 11, 12, 13, 14, 20 |
| Build agents | 8, 11, 13, 15, 16, 20, 22 |
| Work with images | 1, 2, 3, 29, 17, 18 |
| Predict and recommend in a company | 1, 2, 5, 31, 32, 20, 28, 30 |
| Take a look at research | 7, 10, 19, 33, 23, 24, 26 |

The routes go to the essentials. If a module mentions something you do not know, each one says at the beginning which others it helps to have read first.

If you know nothing, start with number 1 and follow the order. Some Python and secondary-school mathematics are taken for granted. Every formula is explained symbol by symbol.

All the modules have the same shape: an idea with an example, a bet so that you commit yourself, how it works, the code with its results, where it fails, exercises with hints and the original sources.

## With a real model

Modules 11, 13, 15 and 16 use a language model. By default it is a **simulated** one: handwritten rules that follow the script, so that everything works offline. With `--claude` they use a real one.

```bash
pip install -e ".[llm]"
ant auth login   # or set ANTHROPIC_API_KEY. ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
python modulos/15-agentes/agente.py --claude
```

Each run costs money, normally a few cents. The default model is `claude-opus-5-6` and you can change it with the variable `IA_MODELO`. If a safety filter rejects the request, the API automatically tries another model.

You can also use a free local one with [Ollama](https://ollama.com), which offers a compatible API:

```bash
export ANTHROPIC_BASE_URL=http://localhost:11434 ANTHROPIC_AUTH_TOKEN=ollama IA_MODELO=qwen3-coder
```

## How it is organised

| Folder | Contents |
|---|---|
| [`modulos/`](modulos) | One directory per module, with its explanation and its programs |
| [`proyectos/`](proyectos) | Eighteen complete programs to use with your own data |
| [`historia/`](historia) | Story mode: eleven chapters, with their exercises and solutions |
| [`minia/`](minia) | The engine: tensors with gradients, layers, optimiser and access to models |
| [`datos/`](datos) | *Don Quixote*, the documents of a made-up company, vectors and weights |
| [`guias/`](guias) | Texts that cut across several modules |
| [`docs/`](docs) | The website, generated from the READMEs |
| [`herramientas/`](herramientas) | What generates the website, the diagrams and the data |
| [`tests/`](tests) | Tests that check what the modules claim |

Each `README.md` has its English version beside it, `README.en.md`.

## Contributing

An explanation that cannot be understood is a mistake, just like a bug in the code. [Tell us about it](https://github.com/xFloki/ia-desde-dentro/issues), in English or Spanish, or see how to [propose a change](CONTRIBUTING.md) (in Spanish).

## Licences

The code and the texts, under the [MIT licence](LICENSE). The text of *Don Quixote* is in the public domain, taken from Project Gutenberg. The vectors in `datos/` were computed with [multilingual-e5-small](https://huggingface.co/intfloat/multilingual-e5-small) (MIT) and [paraphrase-multilingual-MiniLM-L12-v2](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2) (Apache 2.0). The typefaces Gabarito, Andada Pro and Spline Sans Mono, under SIL OFL. Ínsula Barataria and its employees are made up.
