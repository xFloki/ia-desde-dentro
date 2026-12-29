// Ablación en el GPT del Quijote: apagar cabezas de atención y ver qué letras deja de acertar.
import { lamina, boton, fila, el, num, pct, plural } from "./base.js";
import { visible } from "./barras.js";
import { Lectura, codificar, letra, softmax, capas, cabezas, CONTEXTO } from "../js/modelo-gpt.js";
const L = lamina("cabezas", "Switch off a head and see what breaks");
const apagadas = new Set(), zona = el("p", { className: "texto-gpt" }); zona.setAttribute("aria-label", "Letters of the text. The more colour, the higher the probability of getting that letter right."); zona.setAttribute("role", "group");
L.vista.append(zona, el("p", { className: "leyenda-lab" }, el("span", { className: "papel p5", textContent: "It expected it" }), el("span", { textContent: "Underlined: its first choice was a different one" })));
const texto = el("input", { type: "text", spellcheck: false, value: "En un lugar de la Mancha estaba don Quijote de la Mancha con Sancho Panza" });
function medir(ids, sin) {
  const l = new Lectura({ apagadas: sin }), filas = []; let suma = 0;
  ids.forEach((id, i) => { if (i) { const p = softmax(l.logits); suma -= Math.log(Math.max(p[id], 1e-9)); const m = p.indexOf(Math.max(...p)); filas.push([id, p[id], m]); } l.leer(id); });
  return { filas, perdida: suma / filas.length };
}
const rejilla = el("div", { className: "cabezas" });
const botones = Array.from({ length: capas }, (_, c) => { const f = el("div", { className: "fila" }, el("span", { className: "rotulo", textContent: `Layer ${c + 1}` })); const bs = Array.from({ length: cabezas }, (_, h) => { const k = `${c},${h}`, b = boton(String(h + 1), () => { apagadas.has(k) ? apagadas.delete(k) : apagadas.add(k); pintar(); }); b.dataset.k = k; f.append(b); return b; }); rejilla.append(f); return bs; }).flat();
function pintar() {
  const ids = codificar(texto.value).slice(0, CONTEXTO);
  botones.forEach(b => { const no = apagadas.has(b.dataset.k), [c, h] = b.dataset.k.split(",").map(Number); b.classList.toggle("off", no); b.setAttribute("aria-pressed", !no); b.setAttribute("aria-label", `Layer ${c + 1}, head ${h + 1}: ${no ? "off" : "on"}`); });
  if (ids.length < 2) { zona.replaceChildren(); return L.leer("Type at least two letters."); }
  const raras = [...new Set([...texto.value].filter(c => !codificar(c).length))], nota = raras.length ? ` It skips ${raras.map(c => `"${c}"`).join(" and ")}, because it only knows the letters in Don Quixote.` : "";
  const base = medir(ids, new Set()), r = apagadas.size ? medir(ids, apagadas) : base;
  zona.replaceChildren(letra(ids[0]), ...r.filas.map(([id, p, m]) => { const s = el("span", { textContent: letra(id) === "\n" ? "⏎\n" : letra(id), title: `${visible(letra(id))}: ${pct(p)}. Its favourite: ${visible(letra(m))}` }); s.style.backgroundColor = `color-mix(in srgb, var(--dato-5) ${Math.round(p * 60)}%, transparent)`; if (m !== id) s.className = "fallo"; return s; }));
  const ok = x => x.filas.filter(f => f[0] === f[2]).length, dif = r.perdida - base.perdida;
  L.leer(!apagadas.size ? `With everything on it guesses ${ok(base)} of ${plural(base.filas.length, "letter", "letters")} first time, with a loss of ${num(base.perdida)}.${nota}` : `With ${plural(apagadas.size, "head off", "heads off")} it guesses ${ok(r)} letters instead of ${ok(base)}. The loss goes from ${num(base.perdida)} to ${num(r.perdida)}. ${dif > .6 ? "It was badly needed." : dif > .15 ? "You can tell." : dif < -.02 ? "With this text it actually does better without it." : "You can hardly tell: other pieces cover for it."}${nota}`);
}
texto.addEventListener("input", pintar);
L.controles.append(el("label", { className: "control ancho-total" }, "Your text (in Spanish: it learned from Don Quixote)", texto), el("div", { className: "control ancho-total" }, "Heads switched on", rejilla), fila(boton("Find the most important one", () => {
  const ids = codificar(texto.value).slice(0, CONTEXTO); if (ids.length < 2) return;
  const k = botones.map(b => b.dataset.k).map(k => [medir(ids, new Set([k])).perdida, k]).sort((a, b) => b[0] - a[0])[0][1]; apagadas.clear(); apagadas.add(k); pintar();
}, true), boton("Switch them all on", () => { apagadas.clear(); pintar(); })));
pintar();
