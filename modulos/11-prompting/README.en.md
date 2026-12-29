# 11 · Prompting and structured outputs

How do you get an answer that a program can read? You ask clearly, you check with code and, if need be, you stop the model from writing anything invalid.

It helps to have read [Text generation](../08-generacion/README.en.md) first.

## The idea

You have thousands of reviews and want a table with product, sentiment and score. You ask the model for JSON and it answers:

> Sure, here you go: {"producto": "auriculares", "sentimiento": "malo", "puntuacion": 9}

(The course's program works in Spanish: product "headphones", sentiment "bad", score 9.) It is polite and useless. Your program is not expecting "Sure, here you go", the sentiment "malo" is not on the list, and the maximum score was 5. A person would understand it. A program breaks or, worse, saves it.

<!-- pregunta: apuesta -->
**The model is forced to choose between "Sancho", "Rocinante" and "Figura", and cannot write anything else. What does that guarantee?**

- **A.** That the answer is correct
- **B.** That the answer is one of the three
- **C.** That the model understands the question

<details><summary>Answer</summary>

**B.** It only guarantees the form. In this module's program, it completes "Subió sobre " ("He climbed onto ") with "Sancho", the squire, instead of "Rocinante", the horse. It is a valid option, and it is wrong.

</details>
<!-- /pregunta -->

## How it works

### A prompt is a specification

What works best looks like a good briefing to someone clever who has just arrived:

1. **What you want and what for.** "You extract data from reviews for a quality dashboard".
2. **The exact format**, with the schema up front.
3. **One or more examples**, including a borderline case.
4. **The data, kept apart from the instructions**, for example between `<resena>` (review) tags.

What stays the same goes first, and what changes goes at the end. It is clearer and also cheaper, because many providers charge less for a repeated beginning (you will see this in [Inference](../21-inferencia/README.en.md)).

### Validate and retry

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/11-validar-y-reintentar-oscuro.svg">
  <img alt="The template with the data goes to the LLM. A validator checks the answer against a schema. If it is valid, the JSON comes out; if not, the error message goes back to the LLM; after several attempts a plan B is used." src="../../docs/en/diagramas/11-validar-y-reintentar-claro.svg" width="640">
</picture>

The model proposes and the code decides. If the answer does not match the schema, the specific error is sent back. "The sentiment must be positive, neutral or negative" gets fixed first time. "That is wrong" does not.

### Constrained decoding

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/en/diagramas/11-decodificacion-restringida-oscuro.svg">
  <img alt="After writing the key for age in a JSON, the model proposes the word thirty, 30, a quotation mark and 3. The grammar only allows numbers: the other options drop to zero and the probability is shared between 30 and 3." src="../../docs/en/diagramas/11-decodificacion-restringida-claro.svg" width="640">
</picture>

You can go further. At each step, the program knows which letters would keep the JSON valid. The probability of the others is set to zero and the draw is made among those that remain. The format cannot be broken, unless the answer is cut short by the length limit. This is what goes on inside the structured outputs that many providers offer.

<!-- animacion: salida-estructurada -->
<img alt="Before each choice the model makes, a schema crosses out the tokens that would break the format. The model picks from those that remain and the JSON is completed token by token." src="../../docs/animaciones/gif/salida-estructurada.gif" width="640">

[Watch it step by step, at your own pace](https://xfloki.github.io/ia-desde-dentro/en/modulos/11-prompting.html#animacion)
<!-- /animacion -->

<!-- laboratorio: restringida -->
**Lab.** [Force the *Don Quixote* GPT to choose from your options](https://xfloki.github.io/ia-desde-dentro/en/modulos/11-prompting.html#laboratorio)
<!-- /laboratorio -->

### Thinking before answering

For tasks with several steps it helps to ask for the reasoning before the result, not after: the model writes from left to right, and what is already written supports what comes next. Many current models do this on their own. [Module 23](../23-razonamiento/README.en.md) measures why it works.

## In the code

```bash
python modulos/11-prompting/prompting.py            # modelo simulado, sin red
python modulos/11-prompting/prompting.py --claude   # con un modelo real
```

The simulated model gets it wrong on purpose the first time, to show the cycle ([`prompting.py`](prompting.py)). The messages are in Spanish: the first attempt has a sentiment that is not on the list and a score out of range, and the second is valid.

```text
intento 1: Claro, aquí tienes: {"producto": "auriculares", "sentimiento": "malo", "puntuacion": 9}
   -> 'sentimiento' debe ser uno de ['positivo', 'neutro', 'negativo']; 'puntuacion' fuera de rango
intento 2: {"producto": "auriculares", "sentimiento": "negativo", "puntuacion": 2}
   -> válido
```

Restricting the letters is an addition. Whatever is forbidden gets $-\infty$:

```python
mascara = np.full(len(logits), -np.inf)
for c in permitidos:
    mascara[vocab.a_id[c]] = 0
escrito += vocab.letras[int(np.argmax(logits + mascara))]
```

Applied to the *Don Quixote* GPT, choosing from three words:

| Opening | It chooses | Does it make sense? |
|---|---|---|
| —Señor —respondió ("Sir," replied) | Sancho | Yes |
| el Caballero de la Triste (the Knight of the Sorrowful) | Figura (Face) | Yes |
| Subió sobre (He climbed onto) | Sancho | No: it should be Rocinante |

In production, use your provider's structured outputs or a library such as Outlines, and Pydantic to validate. The [main README](../../README.en.md#con-un-modelo-de-verdad) explains how to connect a real model.

## Where it fails

**Valid JSON can be a lie.** The schema checks types, not facts. You have to evaluate separately whether the content is correct.

**Forcing the format can make the answer worse.** If the first field is `resultado` (result), the model has to decide before it thinks. Put the reasoning first.

**Prompts break on their own.** When you change models, what used to work stops working. Keep the prompt in the repository, with its version and its test cases.

**Marking the edges is not armour.** Tags help the model tell data from orders, but a malicious text can fool it all the same. See [Security](../22-seguridad/README.en.md).

## Exercises

1. Add a `cita` (quote) field to the schema and validate that the text appears word for word in the review. What kind of invention does it catch?

   <details><summary>Hint</summary>

   It is a one-line check, `dato["cita"] in resena`, and it catches a good part of what is made up.

   </details>

2. Make `elegir_opcion` also return the probability of each option. How much was it hesitating with "Subió sobre"?

   <details><summary>Hint</summary>

   The probability of a word is the product of those of its letters. When you compare words of different lengths, think about whether you want the sum or the average of the logarithms.

   </details>

3. Write ten difficult reviews (ironic, mixed, with no product) and measure how many a real model gets right with zero, two and five examples in the prompt.

   <details><summary>Hint</summary>

   Ten cases give you an idea, not a conclusion. [Module 20](../20-evaluacion/README.en.md) shows how far you can trust it.

   </details>

## Further reading

- [Chain-of-Thought Prompting](https://arxiv.org/abs/2201.11903) (Wei et al., 2022). Asking for the intermediate steps.
- [Efficient Guided Generation for Large Language Models](https://arxiv.org/abs/2307.09702) (Willard and Louf, 2023). How to constrain the output without losing speed.
- [GEPA](https://arxiv.org/abs/2507.19457) (Agrawal et al., 2025). Prompts that improve automatically against an evaluation.
