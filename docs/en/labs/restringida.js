// Decodificación restringida con el GPT del Quijote: solo puede escribir una de tus opciones.
import { lamina, boton, fila, el, pct } from "./base.js";
import { visible } from "./barras.js";
import { distribucion, codificar } from "../js/modelo-gpt.js";
const L = lamina("restringida", "Force the model to choose");
const t = el("table"), caja = el("div", { className: "tabla", tabIndex: 0 }, t); caja.setAttribute("role", "group"); caja.setAttribute("aria-label", "Letter by letter"); L.vista.append(caja);
const texto = el("input", { type: "text", spellcheck: false }), ops = el("input", { type: "text", spellcheck: false });
const casos = [["—Señor —respondió ", "Sancho, Rocinante, Dulcinea"], ["el Caballero de la Triste ", "Figura, Sancho, Rocinante"], ["Subió sobre ", "Rocinante, Sancho, Figura"], ["Respuesta: ", "positivo, neutro, negativo"]];
const cel = (e, ...h) => el(e, {}, ...h);
function pintar() {
  const lista = [...new Set(ops.value.split(",").map(s => s.trim()).filter(Boolean))], raras = lista.filter(o => codificar(o).length !== [...o].length);
  if (!lista.length || raras.length) { t.replaceChildren(); return L.leer(raras.length ? `The model does not know all the letters in "${raras[0]}". It has only seen the ones that appear in Don Quixote.` : "Write at least one option."); }
  let escrito = "", libre = texto.value; const filas = [];
  while (filas.length < 40) {
    const d = distribucion(texto.value + escrito), ok = new Set(lista.filter(o => o.startsWith(escrito) && o !== escrito).map(o => [...o][[...escrito].length])), [quiere, pq] = d[0], [pone, pp] = d.find(([l]) => ok.has(l)) ?? [], suma = d.filter(([l]) => ok.has(l)).reduce((a, x) => a + x[1], 0);
    if (lista.includes(escrito) && suma < .5) break; // «Sancho» puede seguir hasta «Sancho Panza» si el modelo lo ve más probable que parar
    filas.push([quiere, pq, [...ok], pone, pp / suma]); escrito += pone;
  }
  for (let i = 0; i < 24; i++) libre += distribucion(libre)[0][0];
  t.replaceChildren(el("thead", {}, el("tr", {}, ...["It wanted to write", "It is allowed", "It writes", "Confidence"].map(x => cel("th", x)))), el("tbody", {}, ...filas.map(([a, p, ok, b, c]) => el("tr", {}, cel("td", `${visible(a)} (${pct(p)})`), cel("td", ok.map(visible).join(", ")), cel("td", el("strong", { textContent: visible(b) })), cel("td", ok.length === 1 ? "no choice" : pct(c))))));
  const forzadas = filas.filter(f => f[0] !== f[3]).length;
  L.leer(`It chooses "${escrito}". ${forzadas ? `For ${forzadas} of ${filas.length} letters it wanted to write something else and could not.` : "It is exactly what it wanted to write: here the limits did nothing."} Without limits it would have continued like this: "${libre.slice(texto.value.length).replace(/\n/g, " ")}…". The format is guaranteed. That the choice makes sense is not.`);
}
[texto, ops].forEach(c => c.addEventListener("input", pintar));
const poner = i => { [texto.value, ops.value] = casos[i]; pintar(); };
L.controles.append(el("label", { className: "control" }, "Beginning", texto), el("label", { className: "control" }, "Options, separated by commas", ops), fila(...["Sancho", "The Sorrowful Face", "Rocinante", "A review"].map((n, i) => boton(n, () => poner(i)))));
poner(2);
