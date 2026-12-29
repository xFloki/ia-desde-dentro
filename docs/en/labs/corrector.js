// Escribe con faltas y mira cómo las corrige: candidatas, lo frecuente que es cada una y lo probable que es el error.
import { lamina, segmentos, rango, el, miles } from "./base.js";
import { Corrector, PALABRA } from "../js/corrector.js";
const L = lamina("corrector", "Write in Spanish with mistakes and see how it corrects them");
const cuentas = await (await fetch(new URL("../../datos/corrector.json", import.meta.url))).json();
const FIA = [0, 1e-8, 1e-7, 1e-6, 1e-5];
let corrector = new Corrector(cuentas);
let mira = "", cache = new Map(), espera = 0;
const escribe = el("textarea", { className: "correo-inyeccion texto-idiomas", rows: 3, value: "Tambien quiero aprobechar el tienpo y hechar una siesta asta las cinco, que lo nesecito" });
escribe.setAttribute("aria-label", "Write a sentence in Spanish with mistakes");
escribe.addEventListener("input", () => { clearTimeout(espera); espera = setTimeout(pintar, 200); });
const salida = el("p", { className: "corregido" }), tabla = el("div", { className: "detalle-rag" });
L.vista.append(escribe, el("p", { className: "pide-rag", textContent: "Corrected. Touch a word to see what it is based on:" }), salida, tabla);
const rehacer = () => { corrector = new Corrector(cuentas, oido.valor === "si", FIA[fia.valor]); cache = new Map(); pintar(); };
const oido = segmentos("It knows which letters sound the same", [["si", "Yes"], ["no", "No"]], "si", rehacer);
const fia = rango("How much it trusts the words it has not read", { min: 0, max: 4, valor: 2, formato: i => ["Not at all", "Very little", "A little", "Quite a lot", "A lot"][i], ayuda: "A little: it corrects almost everything, even good words it does not know. A lot: it hardly corrects at all." }, rehacer);
L.controles.append(el("div", { className: "control" }, "It knows which letters sound the same (b and v, the h, ll and y…)", oido.nodo), fia.nodo);
const QUE = { "new word": "none: it is a word it has not read", "spelled correctly": "it is already right", "tilde": "change an accent", "sounds the same": "sounds the same", "one letter": "change one letter", "two letters": "change two letters" };
const PROB = { "new word": "depends on \"How much it trusts\"", "spelled correctly": "95 %", "tilde": "10 %", "sounds the same": "5 %", "one letter": "1 %", "two letters": "0,01 %" };
function candidatas(p) { if (!cache.has(p)) cache.set(p, corrector.candidatas(p)); return cache.get(p); }
function pintar() {
  const t = escribe.value, partes = [], cambios = [], raras = new Set();
  let ultimo = 0;
  for (const m of t.matchAll(/[\p{L}]+/gu)) {
    partes.push(t.slice(ultimo, m.index)); ultimo = m.index + m[0].length;
    const p = m[0].toLowerCase(), ok = /^[a-záéíóúüñ]+$/.test(p), cs = ok ? candidatas(p) : [], nueva = cs[0]?.[0] ?? p;
    const b = el("button", { type: "button", className: "palabra-corregida" + (nueva !== p ? " cambia" : !cs.length || cs[0][1] === "new word" ? " rara" : ""), textContent: nueva !== p ? (m[0].length > 1 && m[0] === m[0].toUpperCase() ? nueva.toUpperCase() : m[0][0] !== p[0] ? nueva[0].toUpperCase() + nueva.slice(1) : nueva) : m[0] });
    b.setAttribute("aria-pressed", p === mira); b.addEventListener("click", () => { mira = p; pintar(); salida.querySelector("[aria-pressed=true]")?.focus({ preventScroll: true }); });
    if (nueva !== p) { b.title = `Before: ${m[0]}`; cambios.push([p, nueva]); } else if (!cs.length || cs[0][1] === "new word") raras.add(p);
    partes.push(b);
  }
  partes.push(t.slice(ultimo)); salida.replaceChildren(...partes);
  if (!mira || !t.toLowerCase().match(PALABRA)?.includes(mira)) mira = cambios[0]?.[0] ?? "";
  const cs = mira ? candidatas(mira).slice(0, 5) : [];
  tabla.replaceChildren(...(mira ? [el("p", { className: "pide-rag" }, "For \"", el("b", { textContent: mira }), cs.length ? "\" it thinks of:" : "\" it finds nothing similar among the words it has read."),
    cs.length ? el("table", { className: "tabla-inyeccion" }, el("tr", {}, ...["Word", "Times read", "What mistake it would be", "How likely the mistake is"].map(x => el("th", { textContent: x }))),
      ...cs.map(([w, tipo], k) => el("tr", { className: k ? "" : "gana" }, el("td", { textContent: w }), el("td", { textContent: miles(cuentas[w] ?? 0) }), el("td", { textContent: QUE[tipo] }), el("td", { textContent: PROB[tipo] })))) : ""] : []));
  if (!/[\p{L}]/u.test(t)) return L.leer("Write something with mistakes: it only looks at words.");
  const dice = cambios.length ? `It has changed ${cambios.length === 1 ? "one word" : `${cambios.length} words`}: ${cambios.map(([a, b]) => `${a} to ${b}`).join(", ")}.` : "It has not changed anything.";
  L.leer(`${dice}${raras.size ? ` It leaves ${[...raras].map(r => `"${r}"`).join(", ")} as ${raras.size === 1 ? "it is: it has never read it" : "they are: it has never read them"}.` : ""} The winner is the word it has read most often multiplied by how likely that mistake is.`);
}
pintar();
