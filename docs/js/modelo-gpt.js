// El GPT del módulo 7, con los mismos pesos que datos/gpt-quijote.npz.
import { abrirGPT } from "./leer-gpt.js";
export { softmax } from "./leer-gpt.js";
export const { letras, d, cabezas, capas, CONTEXTO, V, Lectura, codificar, letra, lectura, distribucion } = await abrirGPT("gpt");
