// Dibujar una cifra y ver qué lee la red de proyectos/lee-tu-letra.
import { lamina, segmentos, boton, fila, lienzo, el, pct, limitar, mezclar } from "./base.js";
import { leerCifra, ejemplos } from "../js/modelo-cifras.js";
const L = lamina("letra", "Escribe una cifra");
let trazos = [], ejemplo = null, imagen = new Float32Array(784), r = null;
const zona = el("div", { className: "dos" }), A = el("div"), B = el("div"), ul = el("ul", { className: "barras" }); L.vista.append(zona); zona.append(A, B);
const V = lienzo(A, { proporcion: 1, maximo: 340, etiqueta: "Zona para dibujar una cifra con el ratón o con el dedo" }, (g, W, H, T) => {
  g.fillStyle = T.fondo; g.fillRect(0, 0, W, H);
  if (ejemplo) { const k = W / 28; for (let i = 0; i < 784; i++) if (ejemplo.imagen[i]) { g.fillStyle = mezclar(T.fondo, T.tinta, ejemplo.imagen[i]); g.fillRect(i % 28 * k, Math.floor(i / 28) * k, k + .5, k + .5); } }
  trazar(g, W, T.tinta); g.strokeStyle = T.fuerte; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, H - 2);
  if (!ejemplo && !trazos.length) { g.fillStyle = T.suave; g.font = "500 18px Gabarito, sans-serif"; g.textAlign = "center"; g.fillText("Dibuja aquí", W / 2, H / 2); }
});
function trazar(g, W, c) { g.strokeStyle = g.fillStyle = c; g.lineWidth = W * .075; g.lineCap = g.lineJoin = "round"; for (const t of trazos) { g.beginPath(); t.forEach(([x, y]) => g.lineTo(x * W, y * W)); if (t.length === 1) g.lineTo(t[0][0] * W + .1, t[0][1] * W); g.stroke(); } }
// Lo que lleva la clase detalle no sale en la versión corta de la portada (.mini).
const detalle = titulo => el("div", { className: "detalle" }, el("p", { className: "rotulo", textContent: titulo })), D1 = detalle("Lo que recibe la red: 28 × 28 números"), D2 = detalle("Lo que responde cada filtro de la primera capa");
const V2 = lienzo(D1, { proporcion: 1, maximo: 140, etiqueta: "La cifra reducida a 28 por 28 casillas" }, (g, W, H, T) => { const k = W / 28; for (let i = 0; i < 784; i++) { g.fillStyle = mezclar(T.fondo, T.tinta, imagen[i]); g.fillRect(i % 28 * k, Math.floor(i / 28) * k, k + .5, k + .5); } });
B.append(D1, ul); L.vista.append(D2);
const COL = innerWidth < 640 ? 6 : 12, V3 = lienzo(D2, { proporcion: COL === 6 ? .33 : .078, maximo: 760, etiqueta: "Doce mapas de 14 por 14, uno por filtro" }, (g, W, H, T) => {
  const l = (W - (COL - 1) * 6) / COL, k = l / 14, m = r ? Math.max(...r.mapas, .01) : 1;
  for (let f = 0; f < 12; f++) for (let i = 0; i < 196; i++) { g.fillStyle = mezclar(T.fondo, T.d2, r ? limitar(r.mapas[i * 12 + f] / m * 1.4, 0, 1) : 0); g.fillRect(f % COL * (l + 6) + i % 14 * k, Math.floor(f / COL) * (l + 6) + Math.floor(i / 14) * k, k + .4, k + .4); }
});
const ajuste = segmentos("Preparación", [["si", "Centrar y ajustar el tamaño"], ["no", "Tal como la dibujo"]], "si", () => leer());
// MNIST se hizo así: la cifra encogida a 20 × 20 y colocada con su centro de masa en el centro.
function preparar() {
  if (ejemplo) return ejemplo.imagen;
  const S = 224, c = el("canvas", { width: S, height: S }), g = c.getContext("2d", { willReadFrequently: true }); trazar(g, S, "#000");
  const a = g.getImageData(0, 0, S, S).data, alfa = (x, y) => x < 0 || y < 0 || x >= S || y >= S ? 0 : a[(y * S + x) * 4 + 3] / 255;
  let x0 = S, x1 = 0, y0 = S, y1 = 0, m = 0, mx = 0, my = 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const v = alfa(x, y); if (v) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); m += v; mx += v * x; my += v * y; } }
  const sale = new Float32Array(784); if (!m) return sale;
  const k = ajuste.valor === "si" ? Math.max(x1 - x0, y1 - y0, 40) / 20 : S / 28, cx = ajuste.valor === "si" ? mx / m : S / 2, cy = ajuste.valor === "si" ? my / m : S / 2, n = 6;
  for (let i = 0; i < 784; i++) { let v = 0; for (let j = 0; j < n * n; j++) v += alfa(Math.round(cx + (i % 28 - 14 + (j % n + .5) / n) * k), Math.round(cy + (Math.floor(i / 28) - 14 + (Math.floor(j / n) + .5) / n) * k)); sale[i] = v / n / n; }
  return sale;
}
function leer() {
  imagen = preparar(); const hay = imagen.some(v => v > 0); r = hay ? leerCifra(imagen) : null;
  const p = r?.p ?? Array(10).fill(0), orden = p.map((v, i) => i).sort((a, b) => p[b] - p[a]);
  ul.replaceChildren(...p.map((v, i) => { const b = el("i"); b.style.width = v * 100 + "%"; b.style.background = `var(--dato-${hay && i === orden[0] ? 5 : 1})`; return el("li", {}, el("span", { className: "letra", textContent: i }), el("span", { className: "pista-barra" }, b), el("span", { className: "valor", textContent: hay ? pct(v) : "" })); }));
  const mal = ejemplo && ejemplo.cifra !== orden[0];
  L.leer(!hay ? "Dibuja una cifra del 0 al 9, o elige un ejemplo." : mal ? `Lee un ${orden[0]} con un ${pct(p[orden[0]])}, y quien lo escribió quiso poner un ${ejemplo.cifra}. Estar segura no es tener razón.` : p[orden[0]] > .9 ? `Lee un ${orden[0]}, con un ${pct(p[orden[0]])}.${ejemplo ? "" : " Prueba a dibujar una letra o una cara: también contestará con una cifra, porque no conoce otra cosa."}` : `Duda entre ${orden[0]} (${pct(p[orden[0]])}) y ${orden[1]} (${pct(p[orden[1]])}).`);
  V.pintar(); V2.pintar(); V3.pintar();
}
let activo = false; V.c.style.touchAction = "none"; V.c.style.cursor = "crosshair";
V.c.addEventListener("pointerdown", e => { if (ejemplo) { ejemplo = null; trazos = []; } activo = true; V.c.setPointerCapture(e.pointerId); trazos.push([V.punto(e)]); leer(); });
V.c.addEventListener("pointermove", e => { if (activo) { trazos.at(-1).push(V.punto(e)); leer(); } });
for (const t of ["pointerup", "pointercancel"]) V.c.addEventListener(t, () => activo = false);
let bien = 0, mal = 0; const poner = i => { trazos = []; ejemplo = ejemplos[i]; leer(); };
L.controles.append(el("div", { className: "control ancho-total detalle" }, "Preparación", ajuste.nodo), fila(boton("Borrar", () => { trazos = []; ejemplo = null; leer(); }, true), boton("Ver una cifra de otra persona", () => poner(bien++ % 10)), Object.assign(boton("Ver un error", () => poner(10 + mal++ % (ejemplos.length - 10))), { className: "boton detalle" })));
leer();
