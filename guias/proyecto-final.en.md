# Final project: an assistant for documents you care about

This project brings five modules together into something you can really use. Choose some documents of your own: the notes for a subject, the rules of your residents' association, the documentation of a program. Between 10 and 100 pages is a good size.

If you want to see a finished one, [Chat with your documents](../proyectos/chat-con-documentos/README.en.md) goes through these same stages with the course's example documents. Use it as a starting point or for comparison.

The goal is not for it to look nice. It is for you to be able to say **how often it is right** and **what it must not do**.

## Stage 1. First, the exam

Before programming anything, write 30 questions with their answers and the exact place where each answer is. Make five of them have no answer in the documents. It is the most boring part and the most valuable one ([module 20](../modulos/20-evaluacion/README.en.md)).

**Finished when** someone else can mark an answer with your list without asking you.

## Stage 2. The silly version

If the documents fit in the model's context, put them in whole and run the exam. Note down accuracy, cost and time. Everything you do afterwards has to improve on this.

## Stage 3. Searching

Chunk, index and search ([module 13](../modulos/13-rag/README.en.md)). Measure the search separately: is the right chunk among the first three? Try at least two ways of chunking.

**Finished when** you have a table like the one in module 13 with your own data.

## Stage 4. Answering with quotes

Ask for a structured output with the answer, the quotes and a field that says whether the information was there ([module 11](../modulos/11-prompting/README.en.md)). Check with code that each quote appears word for word in the chunk it cites.

## Stage 5. Acting

Turn it into an agent with two tools: searching and one small action, such as creating a reminder or a draft ([module 15](../modulos/15-agentes/README.en.md)). Set a limit on the number of steps.

## Stage 6. Try to break it

Hide an order inside one of the documents and see whether it obeys. Fill in the lethal trifecta table and remove the leg you can do without ([module 22](../modulos/22-seguridad/README.en.md)).

## What to show at the end

1. A table with the accuracy at each stage, with its interval.
2. Three questions it gets wrong, and why.
3. One decision you changed after seeing the data.
4. What you have decided it must **not** be able to do.

If you publish it, open an [issue](https://github.com/xFloki/ia-desde-dentro/issues) with the link.
