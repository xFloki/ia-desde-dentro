// Una red de difusión que inventa cifras: del ruido a un número, a la vista y paso a paso.
import { lamina, segmentos, rango, boton, fila, lienzo, azar, el, num, mezclar, limitar, quieto } from "./base.js";
import { paso, senal } from "../js/inventar.js";
import { leerCifra } from "../js/modelo-cifras.js";
const L = lamina("inventar", "Ask for a number and it comes out of the noise");
let grupos = [], guion = [], k = 0, corre = 0, semilla = 7, trazos = [], base = null, modo = "numero";
const HUECO = .06, total = () => pasos.valor;
const V = lienzo(L.vista, { proporcion: innerWidth < 640 ? .62 : .42, maximo: 860, etiqueta: "The digits the network is bringing out of the noise" }, (g, W, H, T) => {
  g.fillStyle = T.panel2; g.fillRect(0, 0, W, H);
  if (modo === "dibujo" && !guion.length) { const l = lado(W, H); g.fillStyle = T.fondo; g.fillRect(l.x, l.y, l.l, l.l); trazar(g, l.x, l.y, l.l, T.tinta); if (!trazos.length) { g.fillStyle = T.suave; g.font = "600 17px Gabarito, sans-serif"; g.textAlign = "center"; g.fillText("Draw here", W / 2, H / 2); } return; }
  const f = guion[mira()]; if (!f) return; const n = f.length, l = Math.min((W * .96) / (n + (n - 1) * HUECO), H * .92), x0 = (W - l * (n + (n - 1) * HUECO)) / 2, y0 = (H - l) / 2;
  f.forEach((q, i) => pinta(g, vista.valor === "cree" ? q.limpia : q.x, x0 + i * l * (1 + HUECO), y0, l, T));
});
V.c.classList.add("cuadro-inventar");
const lado = (W, H) => { const l = H * .92; return { x: (W - l) / 2, y: H * .04, l }; };
const copia = document.createElement("canvas"); copia.width = copia.height = 28;
function pinta(g, x, a, b, l, T) { const c = copia.getContext("2d"), d = c.createImageData(28, 28), h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), f = h(T.fondo), t = h(T.tinta); for (let i = 0; i < 784; i++) { const v = limitar((x[i] + 1) / 2, 0, 1); for (let j = 0; j < 3; j++) d.data[i * 4 + j] = f[j] + (t[j] - f[j]) * v; d.data[i * 4 + 3] = 255; } c.putImageData(d, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(copia, a, b, l, l); }
function trazar(g, x, y, l, color) { g.strokeStyle = color; g.lineWidth = l * .085; g.lineCap = g.lineJoin = "round"; for (const t of trazos) { g.beginPath(); t.forEach(([a, b]) => g.lineTo(x + a * l, y + b * l)); if (t.length === 1) g.lineTo(x + t[0][0] * l + .1, y + t[0][1] * l); g.stroke(); } }

const cual = segmentos("What you want to do", [["numero", "A number"], ["mezcla", "Mix two digits"], ["dibujo", "Fix my drawing"]], "numero", v => { modo = v; preparar(); });
const numero = el("input", { type: "text", inputMode: "numeric", maxLength: 4, value: "2027", autocomplete: "off", className: "numero-inventar" });
numero.addEventListener("input", () => { numero.value = numero.value.replace(/\D/g, ""); }); numero.addEventListener("keydown", e => { if (e.key === "Enter") inventar(); });
const opcion = (t, v) => { const s = el("select", {}, ...Array.from({ length: 10 }, (_, i) => el("option", { value: i, textContent: i }))); s.value = v; s.addEventListener("change", () => modo === "dibujo" ? 0 : inventar()); return [el("label", { className: "control" }, t, s), s]; };
const [nodoA, cifraA] = opcion("One", 3), [nodoB, cifraB] = opcion("And another", 8), [nodoC, cifraC] = opcion("I want it to be a", 5);
const cajaN = el("label", { className: "control" }, "Number, from one to four digits", numero), cajaM = el("div", { className: "fila" }, nodoA, nodoB), cajaD = el("div", { className: "fila" }, nodoC, boton("Clear", () => { trazos = []; guion = []; preparar(); }));
const ya = boton("Invent", () => corre ? parar() : inventar(), true);
const atras = rango("The path, step by step", { min: 0, max: 1, valor: 1, formato: i => i ? `step ${i}` : "just noise" }, i => { parar(); k = i; pintar(); });
const vista = segmentos("What is shown", [["hay", "What there is"], ["cree", "What it thinks will come out"]], "hay", () => V.pintar());
const pasos = rango("In how many steps", { min: 1, max: 50, valor: 30, ayuda: "With just one it has to guess everything at once." }, () => inventar());
const empuje = rango("How much it insists on the digit", { min: 0, max: 8, paso: .5, valor: 2, formato: v => num(v, 1), ayuda: "At 0 it draws whichever it likes. Very high: clear, but all alike." }, () => inventar());
const respeto = rango("How much it respects your drawing", { min: .1, max: .9, paso: .05, valor: .2, formato: v => num(v), ayuda: "A little: it only uses it as an idea. A lot: it hardly touches it." }, () => { if (trazos.length) inventar(); });
L.controles.append(el("div", { className: "ancho-total" }, cual.nodo), cajaN, cajaM, cajaD, fila(ya), atras.nodo, el("div", { className: "control" }, "What is shown", vista.nodo), el("div", { className: "detalle" }, pasos.nodo), el("div", { className: "detalle" }, empuje.nodo), respeto.nodo);

const mira = () => limitar(k, 0, guion.length - 1), parar = () => { cancelAnimationFrame(corre); corre = 0; ya.textContent = guion.length ? "Invent again" : "Invent"; };
function preparar() {
  parar(); guion = []; cajaN.hidden = modo !== "numero"; cajaM.hidden = modo !== "mezcla"; cajaD.hidden = respeto.nodo.hidden = modo !== "dibujo"; V.c.classList.toggle("dibuja", modo === "dibujo"); atras.nodo.hidden = true; V.pintar();
  if (modo === "dibujo") L.leer("Draw a digit, even if it comes out ugly. The network will dirty it with noise and clean it again in its own way."); else inventar();
}
function inventar() {
  parar(); const R = azar(semilla++), n = pasos.valor; let desde = 1, pide;
  if (modo === "numero") { if (!numero.value) { numero.focus(); return L.leer("Write a number, from one to four digits."); } pide = [...numero.value].map(c => [[+c, 1]]); }
  else if (modo === "mezcla") pide = Array(3).fill([[+cifraA.value, .5], [+cifraB.value, .5]]);
  else { if (!trazos.length) return L.leer("First draw a digit in the box."); pide = Array(3).fill([[+cifraC.value, 1]]); desde = 1 - respeto.valor; base = deDibujo(); }
  const s = senal(desde); let xs = pide.map(() => Float32Array.from({ length: 784 }, (_, i) => modo === "dibujo" ? s * base[i] + Math.sqrt(1 - s * s) * R.normal() : R.normal()));
  guion = [xs.map(x => ({ x, limpia: new Float32Array(784).fill(-1) }))]; k = 0; const da = () => { const i = guion.length - 1; if (i >= n) return false; guion.push(guion[i].map((q, j) => paso(q.x, desde * (n - i) / n, desde * (n - i - 1) / n, pide[j], empuje.valor))); k = guion.length - 1; return true; };
  if (quieto()) { while (da()); return acabar(); }
  ya.textContent = "Stop"; let t0 = 0; const tic = t => { if (t - t0 > 900 / n) { t0 = t; if (!da()) { corre = 0; return acabar(); } pintar(); } corre = requestAnimationFrame(tic); }; pintar(); corre = requestAnimationFrame(tic);
}
function acabar() { ya.textContent = "Invent again"; pintar(); }
function pintar() {
  atras.nodo.hidden = guion.length < 2; atras.entrada.max = Math.max(1, guion.length - 1); atras.valor = mira(); V.pintar(); if (corre) return L.leer("Removing noise…");
  const f = guion[mira()], q = f.map(p => Float32Array.from(p.x, v => limitar((v + 1) / 2, 0, 1))), lee = q.map(x => { const p = leerCifra(x).p; return p.indexOf(Math.max(...p)); });
  if (mira() < guion.length - 1) return L.leer(mira() ? `Step ${mira()} of ${guion.length - 1}. The network does not paint strokes: it decides for each dot how much of what is there is noise, and removes a little.` : modo === "dibujo" ? "Your drawing, with noise on top." : "This is how it starts: pure noise, with no number hidden in it.");
  const visto = `Another network, the one that reads digits, sees ${lee.length > 1 ? lee.slice(0, -1).join(", ") + " and " + lee.at(-1) : `a ${lee[0]}`}.`;
  if (modo === "mezcla") return L.leer(`Three attempts halfway between a ${cifraA.value} and a ${cifraB.value}. ${visto}`);
  if (modo === "dibujo") return L.leer(`Three versions of your drawing, in someone else's handwriting. ${visto}${lee.every(c => c === +cifraC.value) ? "" : ` You had asked for a ${cifraC.value}: if your drawing looks like a different digit, lower "How much it respects your drawing".`}`);
  const bien = lee.join("") === numero.value; L.leer(bien || !empuje.valor ? `Nobody has ever written these digits. ${visto}` : `${visto} You had asked for ${numero.value}: it makes mistakes when drawing too.`);
}
function deDibujo() {
  const S = 224, c = el("canvas", { width: S, height: S }), g = c.getContext("2d", { willReadFrequently: true }); trazar(g, 0, 0, S, "#000"); const a = g.getImageData(0, 0, S, S).data, s = new Float32Array(784);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) s[(y >> 3) * 28 + (x >> 3)] += a[(y * S + x) * 4 + 3] / 255 / 64; return s.map(v => v * 2 - 1);
}
const sitio = e => { const r = V.c.getBoundingClientRect(), l = lado(r.width, r.height); return [(e.clientX - r.left - l.x) / l.l, (e.clientY - r.top - l.y) / l.l]; }; let pinto = false;
V.c.addEventListener("pointerdown", e => { if (modo !== "dibujo") return; e.preventDefault(); parar(); if (guion.length) { guion = []; trazos = []; atras.nodo.hidden = true; } pinto = true; V.c.setPointerCapture(e.pointerId); trazos.push([sitio(e)]); V.pintar(); });
V.c.addEventListener("pointermove", e => { if (pinto) { trazos.at(-1).push(sitio(e)); V.pintar(); } }); for (const n of ["pointerup", "pointercancel"]) V.c.addEventListener(n, () => { if (pinto) { pinto = false; L.leer("When it is ready, press \"Invent\" and the network will draw it in its own way."); } });
numero.value = "2027"; cajaM.hidden = cajaD.hidden = respeto.nodo.hidden = atras.nodo.hidden = true;
{ const R = azar(3); guion = [Array.from({ length: 4 }, () => ({ x: Float32Array.from({ length: 784 }, () => R.normal()), limpia: new Float32Array(784).fill(-1) }))]; V.pintar(); L.leer("This is pure noise. Press \"Invent\" and watch the number come out."); }
