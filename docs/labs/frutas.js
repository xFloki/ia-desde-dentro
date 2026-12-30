// Un clasificador de tres frutas: de dos medidas a tres notas, y de las notas a porcentajes.
import { lamina, rango, boton, fila, lienzo, disco, mezclar, num, pct, el, limitar } from "./base.js";
import { softmax } from "../js/pesos.js";
const L = lamina("frutas", "Cambia la fruta y mira cómo se reparten los porcentajes");
const { W, b, ejemplos } = await fetch(new URL("../datos/frutas.json", import.meta.url)).then(r => r.json()); // lo escribe exportar_modelos.py
const NOMBRES = ["Limón", "Mandarina", "Naranja"], CON_UN = ["un limón", "una mandarina", "una naranja"], MIN = 3, MAX = 11, MINIMO = .8;
const notas = (x, y) => b.map((s, k) => x * W[0][k] + y * W[1][k] + s);
const color = (T, k) => [T.d3, T.d4, T.d1][k];
let arrastra = false;
const plano = el("div"), lado = el("div"), ul = el("ul", { className: "barras etiquetas" });
L.vista.append(el("div", { className: "dos" }, plano, lado));
const aX = (v, W) => (v - MIN) / (MAX - MIN) * W;
function marca(g, k, x, y, r) { // cada fruta, su forma: círculo, triángulo o cuadrado
  if (k === 0) return disco(g, x, y, r, g.fillStyle, g.strokeStyle);
  g.beginPath(); if (k === 1) { g.moveTo(x, y - r * 1.2); g.lineTo(x + r * 1.1, y + r * .9); g.lineTo(x - r * 1.1, y + r * .9); g.closePath(); } else g.rect(x - r * .9, y - r * .9, r * 1.8, r * 1.8);
  g.fill(); g.stroke();
}
const V = lienzo(plano, { proporcion: 1, maximo: 440, etiqueta: "Plano con el ancho y el largo de las frutas. El color del fondo es la fruta que elige en cada punto" }, (g, w, h, T) => {
  const N = 40, q = w / N;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const p = softmax(notas(MIN + (i + .5) / N * (MAX - MIN), MAX - (j + .5) / N * (MAX - MIN))), m = Math.max(...p), k = p.indexOf(m);
    g.fillStyle = duda.checked && m < MINIMO ? T.panel2 : mezclar(T.fondo, color(T, k), .08 + .3 * (m - 1 / 3)); g.fillRect(i * q, j * q, q + 1, q + 1);
  }
  g.lineWidth = 1; g.strokeStyle = T.fondo;
  for (const [x, y, k] of ejemplos) { g.fillStyle = color(T, k); marca(g, k, aX(x, w), h - aX(y, h), 4.5); }
  const x = aX(ancho.valor, w), y = h - aX(largo.valor, h); g.lineWidth = 3; disco(g, x, y, 12, T.marcador, T.tinta);
  g.fillStyle = T.tinta; g.font = "600 15px Gabarito, sans-serif"; g.textAlign = "right"; g.fillText("más ancha →", w - 8, h - 9); g.textAlign = "left"; g.fillText("↑ más larga", 8, 20);
});
V.c.style.cursor = "grab"; V.c.style.touchAction = "none";
const F = lienzo(lado, { proporcion: .5, maximo: 300, etiqueta: "La fruta, con su ancho y su largo" }, (g, w, h, T) => {
  const k = h / (MAX + 1), p = softmax(notas(ancho.valor, largo.valor)), c = p.indexOf(Math.max(...p));
  g.fillStyle = mezclar(T.fondo, color(T, c), .45); g.strokeStyle = T.tinta; g.lineWidth = 2.5; g.beginPath(); g.ellipse(w / 2, h / 2, ancho.valor * k / 2, largo.valor * k / 2, 0, 0, 7); g.fill(); g.stroke();
});
lado.append(ul);
const cm = x => `${num(x, 1)} cm`, cambia = () => { cosa = ""; pintar(); };
const ancho = rango("Ancho", { min: MIN, max: MAX, paso: .1, valor: 6.6, formato: cm }, cambia), largo = rango("Largo", { min: MIN, max: MAX, paso: .1, valor: 7, formato: cm }, cambia);
const duda = el("input", { type: "checkbox" }); duda.addEventListener("change", () => pintar());
let cosa = "";
const pon = (x, y, que = "") => { ancho.valor = x; largo.valor = y; cosa = que; pintar(); };
const mover = e => { const [x, y] = V.punto(e); pon(limitar(MIN + x * (MAX - MIN), MIN, MAX), limitar(MAX - y * (MAX - MIN), MIN, MAX)); };
V.c.addEventListener("pointerdown", e => { arrastra = true; V.c.setPointerCapture(e.pointerId); mover(e); });
V.c.addEventListener("pointermove", e => { if (arrastra) mover(e); });
for (const n of ["pointerup", "pointercancel"]) V.c.addEventListener(n, () => { arrastra = false; });
function pintar() {
  const z = notas(ancho.valor, largo.valor), p = softmax(z), k = p.indexOf(Math.max(...p)), calla = duda.checked && p[k] < MINIMO;
  ul.replaceChildren(...NOMBRES.map((n, i) => { const barra = el("i"); barra.style.width = p[i] * 100 + "%"; return el("li", { className: i === k ? "" : "resto" }, el("span", { className: "nombre", textContent: `${n} (${num(z[i], 1).replace("-", "−")})` }), el("span", { className: "pista-barra" }, barra), el("span", { className: "valor", textContent: pct(p[i]) })); }));
  L.leer(calla ? `No lo sé. Lo que más se parece es ${CON_UN[k]}, pero solo le da un ${pct(p[k])}, y le has pedido un 80 %.`
    : cosa === "huevo" ? `Es un huevo y dice ${CON_UN[k]}, con un ${pct(p[k])}. No tiene otra respuesta: solo conoce tres frutas.`
      : cosa === "pelota" ? `Es una pelota de tenis y dice ${CON_UN[k]}, con un ${pct(p[k])}. Duda, pero elige una igual.`
        : p[k] < .6 ? `Dice ${CON_UN[k]}, con solo un ${pct(p[k])}. Aquí las notas están muy igualadas.` : `Dice ${CON_UN[k]}, con un ${pct(p[k])}. Entre paréntesis está la nota de cada fruta: la que más saca se lleva casi todo.`);
  V.pintar(); F.pintar();
}
L.controles.append(ancho.nodo, largo.nodo,
  el("div", { className: "ancho-total" }, el("p", { className: "rotulo", textContent: "Dale otra cosa" }), fila(boton("Un limón", () => pon(5.4, 7.2)), boton("Una mandarina", () => pon(6.4, 5.2)), boton("Una naranja", () => pon(7.6, 7.4)), boton("Un huevo", () => pon(4.5, 6, "huevo"), true), boton("Una pelota de tenis", () => pon(6.7, 6.7, "pelota"), true))),
  el("label", { className: "casilla ancho-total" }, duda, "Si no llega al 80 %, que diga «no lo sé»"));
pintar();
