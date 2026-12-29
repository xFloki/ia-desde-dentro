// Un filtro de 3×3 que recorre un dibujo de 16×16.
import { lamina, lista, segmentos, boton, fila, lienzo, mezclar, el, num, plural } from "./base.js";
const N = 16;
const DIBUJOS = {
  casa: (x, y) => (y >= 8 && y <= 13 && x >= 4 && x <= 11 && !(x >= 7 && x <= 8 && y >= 10)) || (y >= 3 && y < 8 && Math.abs(x - 7.5) <= y - 2.5),
  circulo: (x, y) => Math.hypot(x - 7.5, y - 7.5) < 5.2,
  rayas: (x, y) => x > 1 && x < 14 && y > 1 && y < 14 && x % 4 < 2,
  letra: (x, y) => (y >= 2 && y <= 13 && ((x >= 3 && x <= 4) || (x >= 10 && x <= 11))) || (x > 4 && x < 10 && y >= 7 && y <= 8),
  vacio: () => false,
};
const FILTROS = {
  vertical: ["Bordes verticales", [-1, 0, 1, -1, 0, 1, -1, 0, 1], "responde donde cambia el tono de izquierda a derecha"],
  horizontal: ["Bordes horizontales", [-1, -1, -1, 0, 0, 0, 1, 1, 1], "responde donde cambia el tono de arriba abajo"],
  contorno: ["Contorno", [-1, -1, -1, -1, 8, -1, -1, -1, -1], "responde donde una casilla no se parece a sus vecinas"],
  suave: ["Desenfoque", Array(9).fill(1 / 9), "hace la media de cada casilla con sus vecinas"],
  propio: ["El tuyo", null, "hace lo que tú le digas con esos nueve números"],
};
const L = lamina("convolucion", "¿Qué ve este filtro?");
let imagen = [], K = [...FILTROS.vertical[1]], sel = [4, 9], pintando = null;
const dos = el("div", { className: "dos" }), A = el("div"), B = el("div"); L.vista.append(dos); dos.append(A, B);
A.append(el("p", { className: "rotulo", textContent: "Entrada. Dibuja encima." })); B.append(el("p", { className: "rotulo", textContent: "Lo que sale" }));
const en = (x, y) => x < 0 || y < 0 || x >= N || y >= N ? 0 : imagen[y * N + x];
const conv = (x, y) => { let s = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) s += K[j * 3 + i] * en(x + i - 1, y + j - 1); return s; };
const VA = lienzo(A, { proporcion: 1, maximo: 340, etiqueta: "Dibujo de entrada de 16 por 16 casillas" }, (g, W, H, T) => {
  const q = W / N; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { g.fillStyle = en(x, y) ? T.d1 : T.fondo; g.fillRect(x * q + .5, y * q + .5, q - 1, q - 1); }
  g.lineWidth = 4; g.strokeStyle = T.marcador; g.strokeRect((sel[0] - 1) * q, (sel[1] - 1) * q, 3 * q, 3 * q); g.lineWidth = 1.5; g.strokeStyle = T.tinta; g.strokeRect((sel[0] - 1) * q - 2.5, (sel[1] - 1) * q - 2.5, 3 * q + 5, 3 * q + 5);
});
const VB = lienzo(B, { proporcion: 1, maximo: 340, etiqueta: "Resultado del filtro en cada casilla" }, (g, W, H, T) => {
  const q = W / N, m = Math.max(1e-6, ...K.reduce((a, k) => (k > 0 ? [a[0] + k, a[1]] : [a[0], a[1] - k]), [0, 0]));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = conv(x, y) / m; g.fillStyle = mezclar(T.fondo, v > 0 ? T.d5 : T.d4, Math.min(1, Math.abs(v))); g.fillRect(x * q + .5, y * q + .5, q - 1, q - 1); }
  g.lineWidth = 4; g.strokeStyle = T.marcador; g.strokeRect(sel[0] * q, sel[1] * q, q, q); g.lineWidth = 1.5; g.strokeStyle = T.tinta; g.strokeRect(sel[0] * q - 2.5, sel[1] * q - 2.5, q + 5, q + 5);
});
const casilla = (V, e) => V.punto(e).map(v => Math.min(N - 1, Math.floor(v * N)));
VA.c.style.touchAction = "none"; VA.c.style.cursor = "crosshair";
VA.c.addEventListener("pointerdown", e => { VA.c.setPointerCapture(e.pointerId); const [x, y] = casilla(VA, e); pintando = en(x, y) ? 0 : 1; trazar(e); });
VA.c.addEventListener("pointermove", e => { if (pintando !== null) trazar(e); });
VA.c.addEventListener("pointerup", () => pintando = null); VA.c.addEventListener("pointercancel", () => pintando = null);
function trazar(e) { sel = casilla(VA, e); imagen[sel[1] * N + sel[0]] = pintando; pintar(); }
VB.c.addEventListener("pointermove", e => { sel = casilla(VB, e); pintar(); }); VB.c.addEventListener("pointerdown", e => { sel = casilla(VB, e); pintar(); });
// Con teclado: flechas para mover la casilla y espacio para pintarla.
VA.c.tabIndex = 0; VA.c.setAttribute("role", "application"); VA.c.setAttribute("aria-label", "Dibujo de entrada. Flechas para moverte y espacio para pintar o borrar.");
VA.c.addEventListener("keydown", e => {
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (d) sel = sel.map((v, i) => Math.min(N - 1, Math.max(0, v + d[i]))); else if (e.key === " ") imagen[sel[1] * N + sel[0]] ^= 1; else return;
  e.preventDefault(); pintar();
});
const cual = lista("Dibujo", [["casa", "Casa"], ["circulo", "Círculo"], ["rayas", "Rayas"], ["letra", "Letra H"], ["vacio", "En blanco"]], cargar);
const filtro = segmentos("Filtro", Object.entries(FILTROS).map(([k, [t]]) => [k, t]), "vertical", k => { if (FILTROS[k][1]) K = [...FILTROS[k][1]]; mostrarK(); pintar(); });
const rejilla = el("div", { className: "filtro" }); rejilla.setAttribute("role", "group"); rejilla.setAttribute("aria-label", "Los nueve números del filtro");
const cajas = K.map((_, i) => { const c = el("input", { type: "number", step: "any" }); c.setAttribute("aria-label", `Fila ${Math.floor(i / 3) + 1}, columna ${i % 3 + 1}`); c.addEventListener("input", () => { K[i] = +c.value || 0; filtro.valor = "propio"; pintar(); }); return c; });
rejilla.append(...cajas);
const mostrarK = () => cajas.forEach((c, i) => c.value = +K[i].toFixed(2));
function cargar() { imagen = Array.from({ length: N * N }, (_, i) => +DIBUJOS[cual.valor](i % N, Math.floor(i / N))); pintar(); }
function pintar() {
  const [x, y] = sel, v = conv(x, y), max = K.reduce((a, k) => a + Math.max(k, 0), 0);
  const nueve = K.filter((_, i) => en(x + i % 3 - 1, y + Math.floor(i / 3) - 1)).map(k => num(k, k % 1 ? 2 : 0).replace("-", "−"));
  L.leer(`Este filtro ${FILTROS[filtro.valor][2]}. En la ventana señalada hay ${plural(nueve.length, "casilla pintada", "casillas pintadas")}${nueve.length === 1 ? `, con peso ${nueve[0]}` : nueve.length ? `, y sus pesos suman ${nueve.join(" + ").replaceAll("+ −", "− ")} = ${num(v, v % 1 ? 2 : 0).replace("-", "−")}` : ", así que la suma es 0"}. ${v > 0 && v >= max * .99 ? "Es lo máximo que puede dar." : ""}`);
  VA.pintar(); VB.pintar();
}
L.controles.append(fila(filtro.nodo), cual.nodo, el("div", { className: "control" }, "Pesos del filtro", rejilla), fila(boton("Borrar el dibujo", () => { cual.valor = "vacio"; cargar(); })));
mostrarK(); cargar();
