// El diccionario blando del módulo 6: una consulta que se arrastra, tres claves y sus valores.
import { lamina, rango, lista, lienzo, boton, fila, el, num, pct, limitar, disco } from "./base.js";
const CLAVES = [["animal", 90, 10, "d1"], ["comida", 210, 20, "d3"], ["lugar", 330, 30, "d5"]].map(([n, a, v, c]) => ({ n, v, c, x: Math.cos(a * Math.PI / 180), y: Math.sin(a * Math.PI / 180) }));
const L = lamina("atencion", "Whom does this query listen to?");
let q = [.35, .8];
const dos = el("div", { className: "dos" }), A = el("div"), ul = el("ul", { className: "barras" }); L.vista.append(dos); dos.append(A, el("div", {}, el("p", { className: "rotulo", textContent: "Weight of each key" }), ul));
const flecha = (g, x0, y0, x, y, c, w) => { const a = Math.atan2(y - y0, x - x0); g.strokeStyle = g.fillStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x - 8 * Math.cos(a), y - 8 * Math.sin(a)); g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 14 * Math.cos(a - .4), y - 14 * Math.sin(a - .4)); g.lineTo(x - 14 * Math.cos(a + .4), y - 14 * Math.sin(a + .4)); g.fill(); };
const V = lienzo(A, { proporcion: 1, maximo: 380, etiqueta: "Three keys drawn as arrows and a query you can drag" }, (g, W, H, T) => {
  const e = W * .36, X = x => W / 2 + x * e, Y = y => H / 2 - y * e;
  g.strokeStyle = T.fuerte; g.setLineDash([3, 6]); g.lineWidth = 1.5; g.beginPath(); g.arc(W / 2, H / 2, e, 0, 7); g.stroke(); g.setLineDash([]);
  const w = pesos(); g.font = "600 17px Gabarito, sans-serif"; g.textAlign = "center";
  CLAVES.forEach((k, i) => { flecha(g, W / 2, H / 2, X(k.x), Y(k.y), T[k.c], 2 + 9 * w[i]); g.fillStyle = T.tinta; g.fillText(k.n, limitar(X(k.x * 1.24), 34, W - 34), Y(k.y * 1.2) + 6); });
  flecha(g, W / 2, H / 2, X(q[0]), Y(q[1]), T.tinta, 3); g.lineWidth = 2.5; disco(g, X(q[0]), Y(q[1]), 10, T.marcador, T.tinta);
});
const fuerza = rango("Length of the vectors", { min: 1, max: 12, valor: 4, ayuda: "Long vectors give large products, and the softmax puts everything on a single key." }, pintar);
const divide = lista("Divide by the square root of d", [["si", "Yes"], ["no", "No"]], pintar);
const notas = () => CLAVES.map(k => (k.x * q[0] + k.y * q[1]) * fuerza.valor ** 2 / (divide.valor === "si" ? fuerza.valor : 1));
function pesos() { const z = notas(), m = Math.max(...z), p = z.map(v => Math.exp(v - m)), t = p.reduce((a, b) => a + b, 0); return p.map(v => v / t); }
const mover = e => { const [u, v] = V.punto(e); let x = (u - .5) / .36, y = (.5 - v) / .36; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } q = [x, y]; pintar(); };
let activo = false; V.c.style.touchAction = "none"; V.c.style.cursor = "grab";
V.c.addEventListener("pointerdown", e => { activo = true; V.c.setPointerCapture(e.pointerId); mover(e); }); V.c.addEventListener("pointermove", e => { if (activo) mover(e); });
for (const t of ["pointerup", "pointercancel"]) V.c.addEventListener(t, () => activo = false);
V.c.tabIndex = 0; V.c.setAttribute("role", "application"); V.c.setAttribute("aria-label", "Query. Move it with the arrow keys.");
V.c.addEventListener("keydown", e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return; e.preventDefault(); q = q.map((v, i) => v + d[i] * .08); const m = Math.hypot(...q); if (m > 1) q = q.map(v => v / m); pintar(); });
function pintar() {
  const w = pesos(), z = notas(), sale = w.reduce((a, p, i) => a + p * CLAVES[i].v, 0), g = w.indexOf(Math.max(...w));
  ul.replaceChildren(...CLAVES.map((k, i) => { const b = el("i"); b.style.width = w[i] * 100 + "%"; b.style.background = `var(--dato-${k.c[1]})`; return el("li", {}, el("span", { className: "letra", textContent: k.n }), el("span", { className: "pista-barra" }, b), el("span", { className: "valor", textContent: pct(w[i]) })); }));
  const nada = Math.hypot(...q) < .12;
  L.leer(`${nada ? "The query does not point anywhere and all three keys weigh the same." : w[g] > .97 ? `Almost all the weight goes to "${CLAVES[g].n}". It is no longer a mixture: it is a choice, and then the gradient hardly reaches the others.` : w.filter(p => w[g] - p < .02).length > 1 ? "There is a tie, so the answer mixes the two values in equal parts." : `The most similar key is "${CLAVES[g].n}".`} The products are ${z.map(v => num(v, 1).replace("-", "−")).join(", ")}. The output is ${w.map((p, i) => `${num(p)}·${CLAVES[i].v}`).join(" + ")} = ${num(sale, 1)}.`);
  V.pintar();
}
L.controles.append(fuerza.nodo, divide.nodo, fila(boton("Ask about \"animal\"", () => { q = [0, 1]; pintar(); }), boton("Half food, half place", () => { q = [0, -1]; pintar(); }), boton("Ask for nothing", () => { q = [0, 0]; pintar(); })));
pintar();
