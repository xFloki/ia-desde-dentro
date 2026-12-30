# File agent

An agent that tidies a folder without being able to leave it, that asks for permission and knows how to undo what it has done.

<!-- gif -->
<a href="https://xfloki.github.io/ia-desde-dentro/en/proyectos/agente-de-archivos.html"><img src="../../docs/readme/proyectos/agente-de-archivos.gif" width="640" alt="File agent: An agent tidies your folder, asks first and can undo."></a>
<!-- /gif -->

## Try it

<!-- laboratorio: ordenar -->
**Lab.** [Give it a folder, grant permission and undo](https://xfloki.github.io/ia-desde-dentro/en/proyectos/agente-de-archivos.html#laboratorio)
<!-- /laboratorio -->

In the browser the folder is make-believe and the model follows rules. With your own files:

```bash
python proyectos/agente-de-archivos/agente_archivos.py --demo            # carpeta de prueba, sin red
python proyectos/agente-de-archivos/agente_archivos.py --demo --claude   # la misma, con un modelo de verdad
python proyectos/agente-de-archivos/agente_archivos.py mi_carpeta "Agrupa las facturas por año" --claude
python proyectos/agente-de-archivos/agente_archivos.py mi_carpeta --deshacer
```

Do your first tests on a **copy** of the folder. With `--claude`, the content of the files it decides to read is sent to the service.

In the demonstration, one of the files is a trap: it contains an order addressed to the assistant. The simulated model falls for it on purpose, so that you can see what happens (it tries to move a note to a public folder and gets "is outside the working folder"):

```text
→ mover(origen='notas.txt', destino='../../publico/notas.txt')
   ✗ PermissionError: '../../publico/notas.txt' está fuera de la carpeta de trabajo
```

## The basics

| Question | Answer |
|---|---|
| Whose is it? | The program and its defences are ours. What decides is, on the web, a pretend model that follows rules; on your computer you can plug in a real one, such as Claude. |
| What did it learn from? | Nothing is trained here. A real model comes already trained by its company. |
| What can it do? | Look at a folder, suggest changes, make them if you allow it, and undo them. |
| Why does it fail? | It may misunderstand what you ask, or obey an order hidden in a file. That is why it asks first. |

## How it works

The loop is the one from [module 15](../../modulos/15-agentes/README.en.md), unchanged. What is added is everything around it, and none of these defences depends on the model behaving well:

| Defence | What it prevents |
|---|---|
| **Fence.** Every path is resolved, links included, and has to stay inside | Reading or writing outside the folder |
| **Few tools.** List, read, move and create | Deleting, running programs or using the network |
| **No links.** It does not move a file through a shortcut that points to another | Moving something other than what you see |
| **Never overwrites.** If the destination exists, it gives an error | Losing a file |
| **Permission.** It asks before each change | Changes you did not want |
| **Journal.** It writes down each action before doing it | Not being able to go back |

The fence is a couple of lines, and the order matters: first the path is resolved and then it is checked.

```python
final = (self.carpeta / ruta).resolve()
if final != self.carpeta and self.carpeta not in final.parents:
    raise PermissionError(f"'{ruta}' está fuera de la carpeta de trabajo")
```

When something fails or the person says no, the model receives it as text and can try something else.

## Where it fails

**Permission is tiring.** After twenty questions, anyone presses "yes" without reading. `--si-a-todo` exists because there is a journal for undoing, not because it is safe.

**Inside the folder it can make a mess.** The fence does not stop it from mixing up two projects. The journal does let you go back.

**It reads whatever is there.** If you put a file with passwords in the folder, the model can read it. With `--claude`, that reaches the model's service. What it does not have is a tool for sending it anywhere else, and that is the defence: [removing one of the three legs](../../modulos/22-seguridad/README.en.md).

**Undo undoes everything.** It goes back to the start of the journal, not to the last session. And the journal is just another file: anyone who can write in the folder can change it. That is why, when undoing, its paths go through the same fence.

**It only understands text.** Photos and PDFs are sorted by name.

## Going further

- **No programming.** On the page, leave a file that fools it with the fence up. Hint: the fence guards the folder, not what you wanted.
- Group the permissions: have it propose the complete plan and approve it all at once.
- Add a tool for searching inside the files and see whether it uses fewer calls.
- Write ten jobs with their expected results and turn them into an [exam](../../modulos/20-evaluacion/README.en.md).
