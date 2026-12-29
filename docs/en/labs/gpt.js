// El GPT del módulo 7 por dentro: a qué letras mira cada cabeza y qué escribiría después.
import { lamina, rango, segmentos, boton, fila, el, num, motor, limitar } from "./base.js";
import { barras, ajustar, sortear, visible } from "./barras.js";
import { lectura, softmax, letra, codificar, capas, cabezas, CONTEXTO } from "../js/modelo-gpt.js";
const L = lamina("gpt", "Which letters does it look at to write the next one?");
const zona = el("p", { className: "texto-gpt" }), ul = el("ul", { className: "barras" });
zona.setAttribute("role", "group"); zona.setAttribute("aria-label", "Text read. Press a letter to see which ones it looks at.");
L.vista.append(zona, el("p", { className: "rotulo", textContent: "What it would write now" }), ul);
let texto = "—Señor —respondió Sancho—, que yo no soy caballero, sino escudero de don Quij", sel = null, M;
const entrada = el("input", { type: "text", value: texto, spellcheck: false, autocomplete: "off" });
entrada.addEventListener("input", () => { M.parar(); texto = entrada.value; sel = null; pintar(); });
const capa = segmentos("Layer", Array.from({ length: capas }, (_, i) => [String(i), `Layer ${i + 1}`]), String(capas - 1), pintar);
const cabeza = segmentos("Head", Array.from({ length: cabezas }, (_, i) => [String(i), `Head ${i + 1}`]), "0", pintar);
const T = rango("Temperature", { min: .1, max: 1.5, paso: .1, valor: .7, formato: x => num(x, 1) }, pintar);
function pintar() {
  const l = lectura(texto), n = l.ids.length, i = limitar(sel ?? n - 1, 0, n - 1), foco = [...zona.children].indexOf(document.activeElement);
  const w = l.atencion[i][+capa.valor][+cabeza.valor], max = Math.max(...w);
  zona.replaceChildren(...l.ids.map((id, j) => {
    const b = el("span", { textContent: letra(id) === "\n" ? "⏎\n" : letra(id) }); b.setAttribute("role", "button"); // span y no button: un button corta la línea en mitad de palabra
    if (j <= i) b.style.backgroundColor = `color-mix(in srgb, var(--dato-2) ${Math.round(Math.sqrt(w[j] / max) * 62 * (w[j] > .01))}%, transparent)`;
    if (j === i) b.setAttribute("aria-current", "true");
    b.setAttribute("aria-label", `${visible(letra(id))}${j <= i ? `, ${Math.round(w[j] * 100)}%` : ""}`);
    b.tabIndex = j === i ? 0 : -1;
    b.addEventListener("click", () => { M.parar(); sel = j; pintar(); }); return b;
  }));
  if (foco >= 0) zona.children[i].focus({ preventScroll: true });
  if (sel === null) zona.scrollTop = zona.scrollHeight;
  const p = [...softmax(l.logits)].map((v, j) => [letra(j), v]).sort((a, b) => b[1] - a[1]);
  barras(ul, ajustar(p, { temperatura: T.valor }), { visibles: 6, marca: false });
  const tres = [...w].map((v, j) => [v, j]).sort((a, b) => b[0] - a[0]).slice(0, 3);
  const nombre = id => letra(id) === " " ? "the space" : letra(id) === "\n" ? "the line break" : `the "${letra(id)}"`;
  const donde = j => j === i ? "itself" : `${nombre(l.ids[j])} ${i - j === 1 ? "just before" : `${i - j} places back`}`;
  L.leer(`In layer ${+capa.valor + 1}, head ${+cabeza.valor + 1} looks from ${nombre(l.ids[i])} mostly towards ${tres.filter(t => t[0] > .03).map(([v, j]) => `${donde(j)} (${Math.round(v * 100)}%)`).join(", ")}.${codificar(texto).length > CONTEXTO ? ` It only sees the last ${n} letters: it has already forgotten what came before.` : ""}`);
  return p;
}
zona.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); return document.activeElement.click(); } const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); sel = limitar((sel ?? zona.children.length - 1) + d, 0, zona.children.length - 1); pintar(); });
function escribir() { const l = lectura(texto), p = [...softmax(l.logits)].map((v, j) => [letra(j), v]).sort((a, b) => b[1] - a[1]); texto += sortear(ajustar(p, { temperatura: T.valor })); entrada.value = texto; sel = null; pintar(); return texto.length < 1500; }
const solo = boton("Let it write on its own", () => {}, true);
const caja = el("label", { className: "control ancho-total" }, "Your text (in Spanish)", entrada);
L.controles.append(caja, el("div", { className: "control" }, "Layer", capa.nodo), el("div", { className: "control" }, "Head", cabeza.nodo), T.nodo, fila(solo, boton("One more letter", () => { M.parar(); escribir(); })));
M = motor(solo, ["Let it write on its own", "Stop"], escribir, 90);
pintar();
