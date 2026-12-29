// Pinta una figura de 10 × 10 y mira qué frase queda más cerca en el espacio que comparten imágenes y textos.
import { lamina, boton, fila, lienzo, el, pct, segmentos } from "./base.js";
import { vocab, colores, figuras, retenidas, lado, imagen, frase, parecido, temperatura, dibujar } from "../js/clip.js";
const L = lamina("clip", "Which sentence describes your drawing?");
// El modelo lee «un cruz rojo»: sus frases de entrenamiento no tenían género. Aquí se enseñan en buen español.
// Y al revés: lo que escribes en femenino se le pasa como él lo aprendió.
const neutro = t => t.toLowerCase().replace(/\buna\b/g, "un").replace(/\b(roj|amarill)a\b/g, "$1o");
const FEM = { "cruz": true }, bonito = (c, f) => FEM[f] ? `a ${c.replace(/o$/, "a")} ${f}` : `a ${c} ${f}`;
const NOMBRES = Object.keys(colores), FRASES = NOMBRES.flatMap(c => figuras.map(f => [`a ${c} ${f}`, c, f])), nueva = (c, f) => retenidas.some(([a, b]) => a === c && b === f);
let x = dibujar("yellow", "triangle"), pincel = "red", pinto = false;
const A = el("div"), B = el("div"); L.vista.append(el("div", { className: "dos" }, A, B));
const V = lienzo(A, { proporcion: 1, maximo: 340, etiqueta: "A 10 by 10 grid for painting" }, (g, W, H, T) => {
  const k = W / lado; g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < lado * lado; i++) { const [r, gr, b] = x.slice(i * 3, i * 3 + 3); if (r + gr + b) { g.fillStyle = `rgb(${r * 255},${gr * 255},${b * 255})`; g.fillRect(i % lado * k, (i / lado | 0) * k, k + .5, k + .5); } }
  g.strokeStyle = "rgba(255,255,255,.12)"; g.lineWidth = 1; for (let i = 1; i < lado; i++) { g.beginPath(); g.moveTo(i * k, 0); g.lineTo(i * k, H); g.moveTo(0, i * k); g.lineTo(W, i * k); g.stroke(); }
});
V.c.classList.add("papel-dibujo");
const ul = el("ul", { className: "barras etiquetas" }), escrita = el("input", { type: "text", value: "you can see a blue square", className: "entrada-lora", autocomplete: "off" }), dice = el("p", { className: "dice-clip" });
B.append(el("p", { className: "rotulo", textContent: "The 5 closest sentences, out of 16" }), ul, el("label", { className: "control" }, "Or write a sentence yourself", escrita), dice);
const color = segmentos("Brush", [...NOMBRES.map(c => [c, c[0].toUpperCase() + c.slice(1)]), ["negro", "Rubber"]], "red", v => { pincel = v; });
L.controles.append(el("div", { className: "ancho-total" }, color.nodo), fila(boton("A random shape", () => { const c = NOMBRES[Math.random() * 4 | 0], f = figuras[Math.random() * 4 | 0]; x = dibujar(c, f); mirar(); }, true), boton("One it never saw", () => { const [c, f] = retenidas[Math.random() * retenidas.length | 0]; x = dibujar(c, f); mirar(); }), boton("Clear it all", () => { x = new Float32Array(lado * lado * 3); mirar(); })));
function mirar() {
  V.pintar(); const vacia = !x.some(Boolean), v = imagen(x), s = FRASES.map(([t, c, f]) => [parecido(v, frase(t).v), t, c, f]), z = s.map(([p]) => Math.exp(p * temperatura)), suma = z.reduce((a, b) => a + b, 0);
  const orden = s.map((q, i) => [z[i] / suma, ...q]).sort((a, b) => b[0] - a[0]).slice(0, 5);
  if (vacia) ul.replaceChildren(); else ul.replaceChildren(...orden.map(([p, , t, c, f], n) => { const b = el("i"); b.style.width = p * 100 + "%"; return el("li", { className: n ? "resto" : "" }, el("span", { className: "nombre", textContent: bonito(c, f) + (nueva(c, f) ? " *" : "") }), el("span", { className: "pista-barra" }, b), el("span", { className: "valor", textContent: pct(p) })); }));
  const { v: w, raras } = frase(neutro(escrita.value));
  dice.textContent = (vacia ? "" : `Similarity to your sentence: ${parecido(v, w).toFixed(2).replace("-", "−")} (from −1 to 1).`) + (raras.length ? ` It does not know ${raras.map(r => `"${r}"`).join(", ")}: it only knows ${vocab.length} words, and those do not count.` : "");
  const [, , , c, f] = orden[0];
  L.leer(vacia ? "Paint something: a black background is not like anything." : nueva(c, f) ? `It says "${bonito(c, f)}", a combination it never saw together (marked with *). It had seen that colour and that shape, but never together.` : `To it, this is "${bonito(c, f)}". The ones marked with * are combinations it did not see in training: red and cross, blue and circle, green and triangle. Try drawing them: if it says something else, it is not a mistake in the lab, it is exactly where it fails. With what it did not see together, it is right less than half the time.`);
}
const sitio = e => { const r = V.c.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * lado), Math.floor((e.clientY - r.top) / r.height * lado)]; };
const pintar = e => { const [c, f] = sitio(e); if (c < 0 || f < 0 || c >= lado || f >= lado) return; x.set(pincel === "negro" ? [0, 0, 0] : colores[pincel], (f * lado + c) * 3); mirar(); };
V.c.addEventListener("pointerdown", e => { e.preventDefault(); V.c.setPointerCapture(e.pointerId); pinto = true; pintar(e); });
V.c.addEventListener("pointermove", e => pinto && pintar(e)); for (const n of ["pointerup", "pointercancel"]) V.c.addEventListener(n, () => { pinto = false; });
escrita.addEventListener("input", mirar);
mirar();
