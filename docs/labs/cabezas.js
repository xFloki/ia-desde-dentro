// Ablación en el GPT del Quijote: apagar cabezas de atención y ver qué letras deja de acertar.
import { lamina, boton, fila, el, num, pct, plural } from "./base.js";
import { visible } from "./barras.js";
import { Lectura, codificar, letra, softmax, capas, cabezas, CONTEXTO } from "../js/modelo-gpt.js";
const L = lamina("cabezas", "Apaga una cabeza y mira qué se rompe");
const apagadas = new Set(), zona = el("p", { className: "texto-gpt" }); zona.setAttribute("aria-label", "Letras del texto. Más color, más probabilidad de acertar esa letra."); zona.setAttribute("role", "group");
L.vista.append(zona, el("p", { className: "leyenda-lab" }, el("span", { className: "papel p5", textContent: "La esperaba" }), el("span", { textContent: "Subrayada: su primera opción era otra" })));
const texto = el("input", { type: "text", spellcheck: false, value: "En un lugar de la Mancha estaba don Quijote de la Mancha con Sancho Panza" });
function medir(ids, sin) {
  const l = new Lectura({ apagadas: sin }), filas = []; let suma = 0;
  ids.forEach((id, i) => { if (i) { const p = softmax(l.logits); suma -= Math.log(Math.max(p[id], 1e-9)); const m = p.indexOf(Math.max(...p)); filas.push([id, p[id], m]); } l.leer(id); });
  return { filas, perdida: suma / filas.length };
}
const rejilla = el("div", { className: "cabezas" });
const botones = Array.from({ length: capas }, (_, c) => { const f = el("div", { className: "fila" }, el("span", { className: "rotulo", textContent: `Capa ${c + 1}` })); const bs = Array.from({ length: cabezas }, (_, h) => { const k = `${c},${h}`, b = boton(String(h + 1), () => { apagadas.has(k) ? apagadas.delete(k) : apagadas.add(k); pintar(); }); b.dataset.k = k; f.append(b); return b; }); rejilla.append(f); return bs; }).flat();
function pintar() {
  const ids = codificar(texto.value).slice(0, CONTEXTO);
  botones.forEach(b => { const no = apagadas.has(b.dataset.k), [c, h] = b.dataset.k.split(",").map(Number); b.classList.toggle("apagada", no); b.setAttribute("aria-pressed", !no); b.setAttribute("aria-label", `Capa ${c + 1}, cabeza ${h + 1}: ${no ? "apagada" : "encendida"}`); });
  if (ids.length < 2) { zona.replaceChildren(); return L.leer("Escribe al menos dos letras."); }
  const raras = [...new Set([...texto.value].filter(c => !codificar(c).length))], nota = raras.length ? ` Se salta ${raras.map(c => `«${c}»`).join(" y ")}, porque solo conoce las letras del Quijote.` : "";
  const base = medir(ids, new Set()), r = apagadas.size ? medir(ids, apagadas) : base;
  zona.replaceChildren(letra(ids[0]), ...r.filas.map(([id, p, m]) => { const s = el("span", { textContent: letra(id) === "\n" ? "⏎\n" : letra(id), title: `${visible(letra(id))}: ${pct(p)}. Su favorita: ${visible(letra(m))}` }); s.style.backgroundColor = `color-mix(in srgb, var(--dato-5) ${Math.round(p * 60)}%, transparent)`; if (m !== id) s.className = "fallo"; return s; }));
  const ok = x => x.filas.filter(f => f[0] === f[2]).length, dif = r.perdida - base.perdida;
  L.leer(!apagadas.size ? `Con todo encendido adivina ${ok(base)} de ${plural(base.filas.length, "letra", "letras")} a la primera, con una pérdida de ${num(base.perdida)}.${nota}` : `Con ${plural(apagadas.size, "cabeza apagada", "cabezas apagadas")} adivina ${ok(r)} letras en lugar de ${ok(base)}. La pérdida pasa de ${num(base.perdida)} a ${num(r.perdida)}. ${dif > .6 ? "Hacía mucha falta." : dif > .15 ? "Se nota." : dif < -.02 ? "Con este texto le va incluso mejor sin ella." : "Casi no se nota: otras piezas la cubren."}${nota}`);
}
texto.addEventListener("input", pintar);
L.controles.append(el("label", { className: "control ancho-total" }, "Tu texto", texto), el("div", { className: "control ancho-total" }, "Cabezas encendidas", rejilla), fila(boton("Buscar la más importante", () => {
  const ids = codificar(texto.value).slice(0, CONTEXTO); if (ids.length < 2) return;
  const k = botones.map(b => b.dataset.k).map(k => [medir(ids, new Set([k])).perdida, k]).sort((a, b) => b[0] - a[0])[0][1]; apagadas.clear(); apagadas.add(k); pintar();
}, true), boton("Encender todas", () => { apagadas.clear(); pintar(); })));
pintar();
