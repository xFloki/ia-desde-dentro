// Temperatura, top-k y top-p sobre las probabilidades del GPT del Quijote.
import { lamina, rango, lista, boton, fila, el, num, azar } from "./base.js";
import { barras, ajustar, sortear, visible } from "./barras.js";
import { distribucion } from "../js/modelo-gpt.js";
const INICIOS = ["En un lugar de la ", "Sancho ", "—respondió ", "la señora ", "dijo don "];
const L = lamina("generacion", "¿Qué letra viene después?");
const ul = el("ul", { className: "barras" }); L.vista.append(ul);
const inicio = lista("Comienzo", INICIOS.map(t => [t, t]), pintar);
const T = rango("Temperatura", { min: .1, max: 2, paso: .1, valor: 1, formato: x => num(x, 1) }, pintar);
const K = rango("Top-k", { min: 1, max: 11, valor: 11, formato: x => x > 10 ? "todas" : String(x) }, pintar);
const P = rango("Top-p", { min: .1, max: 1, paso: .05, valor: 1, formato: x => num(x) }, pintar);
const ajustes = () => ({ temperatura: T.valor, topK: K.valor > 10 ? Infinity : K.valor, topP: P.valor });
const salida = el("p", { className: "lamina-lectura", textContent: "Aquí aparecerá el texto que salga con tus ajustes." }); salida.setAttribute("aria-live", "polite");
let tirada = 1;
function pintar() {
  const filas = ajustar(distribucion(inicio.valor), ajustes()), d = filas.filter(f => f.dentro), v = visible(d[0].letra);
  barras(ul, filas);
  L.leer(d.length === 1 ? `Solo queda la «${v}»: no hay sorteo, saldrá siempre.` : `La raya marca lo que dijo el modelo y la barra lo que queda. Siguen en juego ${d.length} de ${filas.length} letras. La favorita, «${v}», saldría ${Math.round(d[0].final * 100)} de cada 100 veces.`);
}
L.controles.append(inicio.nodo, T.nodo, K.nodo, P.nodo, fila(
  boton("Escribir 150 letras", () => { const r = azar(tirada++); let t = inicio.valor; for (let i = 0; i < 150; i++) t += sortear(ajustar(distribucion(t), ajustes()), r); salida.textContent = t; }, true),
  boton("Restablecer", () => { inicio.valor = INICIOS[0]; T.valor = 1; K.valor = 11; P.valor = 1; pintar(); })));
L.controles.after(salida);
pintar();
