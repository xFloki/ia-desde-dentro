// Temperatura, top-k y top-p sobre las probabilidades del GPT del Quijote.
import { lamina, rango, lista, boton, fila, el, num, azar } from "./base.js";
import { barras, ajustar, sortear, visible } from "./barras.js";
import { distribucion } from "../js/modelo-gpt.js";
const INICIOS = ["En un lugar de la ", "Sancho ", "—respondió ", "la señora ", "dijo don "];
const L = lamina("generacion", "Which letter comes next?");
const ul = el("ul", { className: "barras" }); L.vista.append(ul);
const inicio = lista("Beginning", INICIOS.map(t => [t, t]), pintar);
const T = rango("Temperature", { min: .1, max: 2, paso: .1, valor: 1, formato: x => num(x, 1) }, pintar);
const K = rango("Top-k", { min: 1, max: 11, valor: 11, formato: x => x > 10 ? "todas" : String(x) }, pintar);
const P = rango("Top-p", { min: .1, max: 1, paso: .05, valor: 1, formato: x => num(x) }, pintar);
const ajustes = () => ({ temperatura: T.valor, topK: K.valor > 10 ? Infinity : K.valor, topP: P.valor });
const salida = el("p", { className: "lamina-lectura", textContent: "The text that comes out with your settings will appear here." }); salida.setAttribute("aria-live", "polite");
let tirada = 1;
function pintar() {
  const filas = ajustar(distribucion(inicio.valor), ajustes()), d = filas.filter(f => f.dentro), v = visible(d[0].letra);
  barras(ul, filas);
  L.leer(d.length === 1 ? `Only "${v}" is left: there is no draw, it will always come out.` : `The line marks what the model said and the bar what is left. ${d.length} of ${filas.length} letters are still in play. The favourite, "${v}", would come out ${Math.round(d[0].final * 100)} times out of 100.`);
}
L.controles.append(inicio.nodo, T.nodo, K.nodo, P.nodo, fila(
  boton("Write 150 letters", () => { const r = azar(tirada++); let t = inicio.valor; for (let i = 0; i < 150; i++) t += sortear(ajustar(distribucion(t), ajustes()), r); salida.textContent = t; }, true),
  boton("Reset", () => { inicio.valor = INICIOS[0]; T.valor = 1; K.valor = 11; P.valor = 1; pintar(); })));
L.controles.after(salida);
pintar();
