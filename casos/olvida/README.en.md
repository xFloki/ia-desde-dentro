# The forgotten allergy

An assistant is as polite as can be to a customer and recommends the one thing she cannot eat.

<!-- aviso -->

**Darío, dining room manager:** A customer said in her very first message that she is allergic to walnuts. The assistant replied that it would keep it in mind. Ten messages later it recommended the walnut cake, and it did not even remember her name. What is the point of telling it?

<!-- arreglo -->

The assistant has no memory. Before each answer it reads the conversation again, and only 70 words fit. `lo_que_lee` puts in the latest messages and leaves out the oldest, which is where the allergy was.

Change it so that the warning stays in without going over the limit.

<!-- explicacion -->

Whatever is not in the text it reads does not exist for it. That space is called the **context window**, and when it fills up you have to decide what to leave out. Dropping the oldest is the easiest option, and sometimes it drops the most important thing.

Reading the exact text it received before answering gives it away. Many of an assistant's faults are explained there, and not in the model.

Here the important thing was in the first message. In general you do not know where it will be, which is why assistants write down the person's details separately or keep summarising the old part.

**In real life** the windows are far larger, but long conversations and documents fill them too. This assistant answers with simple rules, not with a language model. The space it reads from works the same way.

<!-- /explicacion -->
