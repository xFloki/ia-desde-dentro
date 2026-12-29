// Clasifica un mensaje mientras lo escribes, y aprende cuando le corriges.
import { lamina, boton, fila, elegirArchivo, leerTexto, soltarEn, el, pct, miles, plural } from "./base.js";
import { entrenar, examinar, leerCsv, palabras } from "../js/clasificar.js";
const L = lamina("clasificador", "Write a message and correct it if it gets it wrong");
const base = await fetch(new URL("../datos/mensajes.json", import.meta.url)).then(r => r.json());
let ejemplos = base.map(([texto, etiqueta]) => ({ texto, etiqueta })), modelo = entrenar(ejemplos), tuyos = 0, antes = null;
const SUGERIDOS = ["No me llega el paquete y quería cambiar la talla", "Me habéis cobrado dos veces este mes", "¿Hacéis descuento a estudiantes?", "Se cierra sola al abrir las fotos"];
const mensaje = el("textarea", { rows: 2, className: "mensaje", value: SUGERIDOS[0], maxLength: 400 }), marcado = el("p", { className: "marcado" }), ul = el("ul", { className: "barras etiquetas" });
mensaje.addEventListener("input", () => { antes = null; pintar(); });
L.vista.append(el("label", { className: "control" }, "A customer's message (in Spanish)", mensaje), el("div", { className: "fila ejemplos" }, ...SUGERIDOS.map(t => boton(t, () => { mensaje.value = t; antes = null; pintar(); }))), ul, el("div", { className: "detalle" }, el("p", { className: "rotulo", textContent: "What weighed most" }), marcado));
const correctas = el("div", { className: "segmentos" }), nueva = el("input", { type: "text", maxLength: 24, placeholder: "ventas", autocomplete: "off" });
const crear = boton("Create and teach", () => { const n = nueva.value.trim().toLowerCase(); if (n) { ensenar(n); nueva.value = ""; } });
nueva.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); crear.click(); } });
async function abrir([f]) {
  try { const n = leerCsv(await leerTexto(f)).slice(0, 3000); if (new Set(n.map(x => x.etiqueta)).size < 2) throw new Error("It needs at least two different labels."); ejemplos = n; tuyos = 0; reaprender(); pintar(); L.leer(`It has learned from ${plural(n.length, "message of yours", "messages of yours")}. Write a new one above.`);
  } catch (e) { L.leer(e.message); }
}
const archivo = elegirArchivo("Open a CSV of mine", { accept: ".csv,text/csv" }, abrir); soltarEn(L.figura, abrir);
const nota = boton("Give it an exam", () => { nota.disabled = true; L.leer("Testing it…"); setTimeout(() => { const a = examinar(ejemplos); nota.disabled = false; L.leer(`It gets ${pct(a)} of the messages it has not seen right. Chance would get ${pct(1 / modelo.clases.length)}. These are only ${miles(ejemplos.length)} examples, and by words: with more of them, or with embeddings, it improves.`); }, 30); });
const bajar = boton("Download the examples", () => { const c = s => `"${s.replaceAll('"', '""')}"`, a = el("a", { download: "mis_datos.csv", href: URL.createObjectURL(new Blob(["\ufefftexto,etiqueta\n" + ejemplos.map(e => `${c(e.texto)},${c(e.etiqueta)}`).join("\n")], { type: "text/csv" })) }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); });
const olvida = boton("Forget what I taught it", () => { ejemplos = base.map(([texto, etiqueta]) => ({ texto, etiqueta })); tuyos = 0; antes = null; reaprender(); pintar(); });
L.controles.append(el("div", { className: "control ancho-total" }, "It is really about…", correctas), el("div", { className: "control detalle apilado" }, el("label", {}, "Or give it a new label", nueva), fila(crear)), el("div", { className: "detalle ancho-total" }, el("p", { className: "rotulo", textContent: "Your own data: a CSV with the columns texto (text) and etiqueta (label)" }), fila(archivo, nota, bajar, olvida)));
function reaprender() { modelo = entrenar(ejemplos); }
const mejor = p => p.indexOf(Math.max(...p));
function ensenar(etiqueta) {
  const texto = mensaje.value.trim(); if (!palabras(texto).length) return L.leer("Write a message first.");
  const p = modelo.probabilidades(texto), i = modelo.clases.indexOf(etiqueta); antes = { etiqueta, p: i < 0 ? 0 : p[i] };
  ejemplos = ejemplos.filter(e => e.texto !== texto).concat({ texto, etiqueta, veces: 3 }); tuyos++; reaprender(); pintar();
}
function pintar() {
  const texto = mensaje.value, hay = palabras(texto).length, p = modelo.probabilidades(texto), i = mejor(p), orden = modelo.clases.map((c, k) => [c, p[k]]).sort((a, b) => b[1] - a[1]).slice(0, 7);
  ul.replaceChildren(...orden.map(([c, v], k) => { const barra = el("i"); barra.style.width = v * 100 + "%"; return el("li", { className: k || !hay ? "resto" : "" }, el("span", { className: "nombre", textContent: c }), el("span", { className: "pista-barra" }, barra), el("span", { className: "valor", textContent: pct(v) })); }));
  const foco = correctas.contains(document.activeElement) && document.activeElement.textContent;
  correctas.replaceChildren(...modelo.clases.map(c => boton(c, () => ensenar(c)))); if (foco) [...correctas.children].find(b => b.textContent === foco)?.focus({ preventScroll: true });
  const e = modelo.empujes(texto, i), max = Math.max(...e, 1e-9); let n = 0;
  marcado.replaceChildren(...texto.split(/(\s+)/).map(t => { const k = palabras(t).length; if (!k) return t; let v = 0; for (let j = 0; j < k; j++) v = Math.max(v, e[n++] ?? 0); const s = el("span", { textContent: t }); s.style.backgroundColor = `color-mix(in srgb, var(--marcador) ${Math.round(v / max > .5 ? 40 + 60 * v / max : Math.max(0, v / max) * 56)}%, transparent)`; if (v / max > .5) // salto a mitad: así el texto siempre se lee
    s.style.color = "var(--marcador-tinta)"; return s; }));
  if (!hay) return L.leer("Write a message and it will say which team it belongs to. The examples it learned from are in Spanish.");
  if (antes) { const k = modelo.clases.indexOf(antes.etiqueta), v = p[k]; return L.leer(`Learned. For this message, "${antes.etiqueta}" goes from ${pct(antes.p)} to ${pct(v)}. ${ejemplos.filter(e => e.etiqueta === antes.etiqueta).length < 5 ? "It has seen very few with that label: give it four or five different ones before asking it to recognise others." : "Now try another similar one, to see whether it generalises."} ${tuyos === 1 ? "You have taught it one message." : `You have taught it ${tuyos} messages.`}`); }
  L.leer(p[i] < .4 ? `I would say "${modelo.clases[i]}", but at ${pct(p[i])} it hesitates too much: a person should look at this one.` : `It is about "${modelo.clases[i]}", with ${pct(p[i])} confidence. If that is not true, correct it below.`);
}
pintar();
