// Pinta una figura de 10 × 10 y mira qué frase queda más cerca en el espacio que comparten imágenes y textos.
import { lamina, boton, fila, lienzo, el, pct, segmentos } from "./base.js";
import { vocab, colores, figuras, retenidas, lado, imagen, frase, parecido, temperatura, dibujar } from "../js/clip.js";
const L = lamina("clip", "¿Qué frase describe tu dibujo?");
// El modelo lee «un cruz rojo»: sus frases de entrenamiento no tenían género. Aquí se enseñan en buen español.
// Y al revés: lo que escribes en femenino se le pasa como él lo aprendió.
const neutro = t => t.toLowerCase().replace(/\buna\b/g, "un").replace(/\b(roj|amarill)a\b/g, "$1o");
const FEM = { "cruz": true }, bonito = (c, f) => FEM[f] ? `una ${f} ${c.replace(/o$/, "a")}` : `un ${f} ${c}`;
const NOMBRES = Object.keys(colores), FRASES = NOMBRES.flatMap(c => figuras.map(f => [`un ${f} ${c}`, c, f])), nueva = (c, f) => retenidas.some(([a, b]) => a === c && b === f);
let x = dibujar("amarillo", "triángulo"), pincel = "rojo", pinto = false;
const A = el("div"), B = el("div"); L.vista.append(el("div", { className: "dos" }, A, B));
const V = lienzo(A, { proporcion: 1, maximo: 340, etiqueta: "Lienzo de 10 por 10 cuadros para pintar" }, (g, W, H, T) => {
  const k = W / lado; g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < lado * lado; i++) { const [r, gr, b] = x.slice(i * 3, i * 3 + 3); if (r + gr + b) { g.fillStyle = `rgb(${r * 255},${gr * 255},${b * 255})`; g.fillRect(i % lado * k, (i / lado | 0) * k, k + .5, k + .5); } }
  g.strokeStyle = "rgba(255,255,255,.12)"; g.lineWidth = 1; for (let i = 1; i < lado; i++) { g.beginPath(); g.moveTo(i * k, 0); g.lineTo(i * k, H); g.moveTo(0, i * k); g.lineTo(W, i * k); g.stroke(); }
});
V.c.classList.add("papel-dibujo");
const ul = el("ul", { className: "barras etiquetas" }), escrita = el("input", { type: "text", value: "se ve un cuadrado azul", className: "entrada-lora", autocomplete: "off" }), dice = el("p", { className: "dice-clip" });
B.append(el("p", { className: "rotulo", textContent: "Las 5 frases más cercanas, de 16" }), ul, el("label", { className: "control" }, "O escribe tú una frase", escrita), dice);
const color = segmentos("Pincel", [...NOMBRES.map(c => [c, c[0].toUpperCase() + c.slice(1)]), ["negro", "Borrar"]], "rojo", v => { pincel = v; });
L.controles.append(el("div", { className: "ancho-total" }, color.nodo), fila(boton("Una figura al azar", () => { const c = NOMBRES[Math.random() * 4 | 0], f = figuras[Math.random() * 4 | 0]; x = dibujar(c, f); mirar(); }, true), boton("Una que nunca vio", () => { const [c, f] = retenidas[Math.random() * retenidas.length | 0]; x = dibujar(c, f); mirar(); }), boton("Borrarlo todo", () => { x = new Float32Array(lado * lado * 3); mirar(); })));
function mirar() {
  V.pintar(); const vacia = !x.some(Boolean), v = imagen(x), s = FRASES.map(([t, c, f]) => [parecido(v, frase(t).v), t, c, f]), z = s.map(([p]) => Math.exp(p * temperatura)), suma = z.reduce((a, b) => a + b, 0);
  const orden = s.map((q, i) => [z[i] / suma, ...q]).sort((a, b) => b[0] - a[0]).slice(0, 5);
  if (vacia) ul.replaceChildren(); else ul.replaceChildren(...orden.map(([p, , t, c, f], n) => { const b = el("i"); b.style.width = p * 100 + "%"; return el("li", { className: n ? "resto" : "" }, el("span", { className: "nombre", textContent: bonito(c, f) + (nueva(c, f) ? " *" : "") }), el("span", { className: "pista-barra" }, b), el("span", { className: "valor", textContent: pct(p) })); }));
  const { v: w, raras } = frase(neutro(escrita.value));
  dice.textContent = (vacia ? "" : `Parecido con tu frase: ${parecido(v, w).toFixed(2).replace(".", ",").replace("-", "−")} (de −1 a 1).`) + (raras.length ? ` No conoce ${raras.map(r => `«${r}»`).join(", ")}: solo sabe ${vocab.length} palabras, y esas no cuentan.` : "");
  const [, , , c, f] = orden[0];
  L.leer(vacia ? "Pinta algo: el fondo negro no se parece a nada." : nueva(c, f) ? `Dice «${bonito(c, f)}», una combinación que nunca vio junta (marcada con *). Había visto ese color y esa forma, pero nunca juntos.` : `Para él es «${bonito(c, f)}». Las marcadas con * son combinaciones que no vio al entrenar: rojo y cruz, azul y círculo, verde y triángulo. Prueba a dibujarlas: si dice otra cosa, no es un error del laboratorio, es justo donde falla. Con lo que no vio junto acierta menos de la mitad de las veces.`);
}
const sitio = e => { const r = V.c.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * lado), Math.floor((e.clientY - r.top) / r.height * lado)]; };
const pintar = e => { const [c, f] = sitio(e); if (c < 0 || f < 0 || c >= lado || f >= lado) return; x.set(pincel === "negro" ? [0, 0, 0] : colores[pincel], (f * lado + c) * 3); mirar(); };
V.c.addEventListener("pointerdown", e => { e.preventDefault(); V.c.setPointerCapture(e.pointerId); pinto = true; pintar(e); });
V.c.addEventListener("pointermove", e => pinto && pintar(e)); for (const n of ["pointerup", "pointercancel"]) V.c.addEventListener(n, () => { pinto = false; });
escrita.addEventListener("input", mirar);
mirar();
