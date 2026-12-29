// Coloca figuras y mira qué cajas propone el detector y qué píxeles marca la U-Net del módulo 29.
import { lamina, segmentos, rango, boton, fila, lienzo, azar, el, num, plural, pct, limitar, mezclar, leyenda } from "./base.js";
import { detectar, sinRepetir, segmentar, solape, CLASES } from "../js/modelo-vision.js";
const L = lamina("deteccion", "Place shapes and see what the network sees");
const PAPEL = ["d1", "d4", "d3"], R = azar(7); let figuras = [], imagen = new Float32Array(1024), cajas = [], crudas = [], mapa = null, ruido = 0, agarrada = -1, elegida = 0;
const V = lienzo(L.vista, { proporcion: 1, maximo: 440, etiqueta: "32 by 32 pixel image with shapes you can drag" }, (g, W, H, T) => {
  const k = W / 32, colores = PAPEL.map(p => T[p]);
  for (let i = 0; i < 1024; i++) { const v = limitar(imagen[i], 0, 1), m = mapa?.[i]; g.fillStyle = m ? mezclar(T.fondo, colores[m - 1], .55 + .45 * v) : mezclar(T.fondo, T.tinta, v * .75); g.fillRect(i % 32 * k, Math.floor(i / 32) * k, k + .5, k + .5); }
  g.lineWidth = 3; g.font = "600 14px Gabarito, sans-serif"; g.textBaseline = "bottom";
  if (!mapa) for (const c of [...cajas].reverse()) {
    const [x0, y0, x1, y1] = c.caja.map(v => limitar(v, .2, 31.8) * k), t = `${CLASES[c.clase]} ${num(c.seguro)}`, y = y0 < 20 ? y0 + 20 : y0;
    g.strokeStyle = colores[c.clase]; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
    if (cajas.length < 9) { const w = g.measureText(t).width + 8, x = Math.min(x0 - 1.5, W - w); g.fillStyle = colores[c.clase]; g.fillRect(x, y - 19, w, 19); g.fillStyle = T.fondo; g.fillText(t, x + 4, y - 2); }
  }
  const f = figuras[elegida]; // la que mueven las flechas
  if (f && V.c.matches(":focus-visible")) { g.setLineDash([5, 4]); g.lineWidth = 3; g.strokeStyle = T.tinta; g.strokeRect((f.x - f.r - 1.5) * k, (f.y - f.r - 1.5) * k, (2 * f.r + 3) * k, (2 * f.r + 3) * k); g.setLineDash([]); }
  g.strokeStyle = T.fuerte; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, H - 2);
});
L.vista.append(leyenda([[1, "Circle"], [4, "Square"], [3, "Cross"]]), el("p", { className: "ayuda-lab", id: "ayuda-deteccion", textContent: "Drag the shapes. With the keyboard: Enter chooses another, the arrows move it and Delete removes it." }));
const toca = (f, x, y, r = f.r) => { const a = Math.abs(x - f.x), b = Math.abs(y - f.y); return f.clase === 0 ? a * a + b * b < r * r : f.clase === 1 ? Math.max(a, b) < r : Math.max(a, b) < r && Math.min(a, b) < r / 3; };
const modo = segmentos("What the network does", [["boxes", "Detect: boxes"], ["pixeles", "Segment: pixels"]], "boxes", () => ver());
const quien = segmentos("How it was trained", [["todas", "Every cell speaks up"], ["centro", "Only the centre one speaks up"]], "todas", () => ver());
const limpiar = segmentos("Repeated boxes", [["no", "Leave them"], ["si", "Remove them with NMS"]], "no", () => ver());
const minimo = rango("Minimum confidence", { min: .1, max: .95, paso: .05, valor: .5, formato: v => num(v) }, () => ver());
const tope = rango("Overlap to count as repeated", { min: .1, max: .9, paso: .05, valor: .5, formato: v => num(v) }, () => ver());
const nieve = rango("Noise in the image", { min: 0, max: .6, paso: .05, valor: .15, formato: v => num(v) }, v => { ruido = v; ver(); }); ruido = nieve.valor;
const granos = Float32Array.from({ length: 1024 }, () => R.normal());
function ver() {
  for (let i = 0; i < 1024; i++) { const f = figuras.findLast(f => toca(f, i % 32 + .5, Math.floor(i / 32) + .5)); imagen[i] = (f ? f.brillo : 0) + granos[i] * ruido; }
  const porPixel = modo.valor === "pixeles";
  for (const c of [quien, limpiar, minimo, tope]) c.nodo.closest(".control").hidden = porPixel;
  tope.nodo.hidden = porPixel || limpiar.valor === "no";
  const n = figuras.length;
  if (porPixel) {
    mapa = segmentar(imagen); let bien = 0, total = 0;
    for (let i = 0; i < 1024; i++) { const f = figuras.findLast(f => toca(f, i % 32 + .5, Math.floor(i / 32) + .5)), v = f ? f.clase + 1 : 0; if (v || mapa[i]) { total++; bien += v === mapa[i]; } }
    L.leer(!n ? total ? `There are no shapes and even so it has marked ${plural(total, "pixel", "pixels")}.` : "There is nothing there, and it marks nothing. Add a shape." : `Every pixel has its answer. Of the ones that are part of a shape or were marked as such, it gets ${pct(bien / total)} right. ${n > 1 ? "If you put two identical shapes together they merge into one patch: it knows what each pixel is, not which of the two it belongs to." : "Try raising the noise."}`);
  } else {
    mapa = null; crudas = detectar(imagen, quien.valor, minimo.valor); cajas = limpiar.valor === "si" ? sinRepetir(crudas, tope.valor) : crudas;
    const ve = new Set(); let buenas = 0;
    for (const c of [...cajas].sort((a, b) => b.seguro - a.seguro)) { const j = figuras.findIndex((f, i) => !ve.has(i) && f.clase === c.clase && solape(c.caja, [f.x - f.r, f.y - f.r, f.x + f.r, f.y + f.r]) >= .5); if (j >= 0) { ve.add(j); buenas++; } }
    const sobran = cajas.length - buenas, faltan = n - ve.size;
    L.leer(!n ? cajas.length ? `There are no shapes and it proposes ${plural(cajas.length, "box", "boxes")}.` : "There is nothing there, and it says nothing. Add a shape." : `${plural(n, "shape", "shapes")} and ${plural(cajas.length, "box", "boxes")}. ${faltan ? `It misses ${faltan === 1 ? "one" : faltan}. ` : "It finds them all. "}${sobran ? `${sobran === 1 ? "One is" : `${sobran} are`} wrong: ${limpiar.valor === "no" ? "try removing the repeated ones." : "the shape or the place is mistaken."}` : "There are no extra boxes."}`);
  }
  V.pintar();
}
const nuevaFigura = clase => { const r = 4 + Math.floor(R() * 3); return { clase, r, x: r + Math.floor(R() * (33 - 2 * r)), y: r + Math.floor(R() * (33 - 2 * r)), brillo: .6 + R() * .4 }; };
const choca = f => figuras.some(g => solape([f.x - f.r, f.y - f.r, f.x + f.r, f.y + f.r], [g.x - g.r, g.y - g.r, g.x + g.r, g.y + g.r]) > .05);
function anadir(clase) { let f; for (let i = 0; i < 40; i++) if (!choca(f = nuevaFigura(clase))) break; if (figuras.length > 5) figuras.shift(); figuras.push(f); ver(); }
function escena() { figuras = []; const n = 2 + Math.floor(R() * 2); for (let i = 0; i < n; i++) { let f; for (let k = 0; k < 40; k++) if (!choca(f = nuevaFigura(Math.floor(R() * 3)))) break; figuras.push(f); } ver(); }
V.c.addEventListener("pointerdown", e => { const [x, y] = V.punto(e).map(v => v * 32); agarrada = figuras.findLastIndex(f => Math.max(Math.abs(x - f.x), Math.abs(y - f.y)) < f.r + 1); if (agarrada >= 0) { elegida = agarrada; V.c.setPointerCapture(e.pointerId); e.preventDefault(); } });
V.c.addEventListener("touchstart", e => { const r = V.c.getBoundingClientRect(), t = e.touches[0], x = (t.clientX - r.left) / r.width * 32, y = (t.clientY - r.top) / r.height * 32; if (figuras.some(f => Math.max(Math.abs(x - f.x), Math.abs(y - f.y)) < f.r + 1)) e.preventDefault(); }, { passive: false });
V.c.addEventListener("pointermove", e => { if (agarrada < 0) return; mover(figuras[agarrada], ...V.punto(e).map(v => v * 32)); });
for (const t of ["pointerup", "pointercancel"]) V.c.addEventListener(t, () => agarrada = -1);
V.c.style.cursor = "grab";
const mover = (f, x, y) => { f.x = limitar(Math.round(x), Math.ceil(f.r), Math.floor(32 - f.r)); f.y = limitar(Math.round(y), Math.ceil(f.r), Math.floor(32 - f.r)); ver(); };
V.c.tabIndex = 0; V.c.setAttribute("role", "application"); V.c.setAttribute("aria-describedby", "ayuda-deteccion");
for (const t of ["focus", "blur"]) V.c.addEventListener(t, () => V.pintar());
V.c.addEventListener("keydown", e => {
  const paso = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!figuras.length || e.ctrlKey || e.metaKey || e.altKey) return;
  elegida = Math.min(elegida, figuras.length - 1); const f = figuras[elegida];
  if (paso) mover(f, f.x + paso[0], f.y + paso[1]);
  else if (e.key === "Enter" || e.key === " ") { elegida = (elegida + 1) % figuras.length; L.leer(`You are moving shape ${elegida + 1} of ${figuras.length}: ${CLASES[figuras[elegida].clase]}.`); V.pintar(); }
  else if (e.key === "Delete" || e.key === "Backspace") { figuras.splice(elegida, 1); elegida = 0; ver(); }
  else return;
  e.preventDefault();
});
const con = (t, c) => el("div", { className: "control ancho-total" }, t, c.nodo);
L.controles.append(con("What the network does", modo), con("How it was trained", quien), con("Repeated boxes", limpiar), minimo.nodo, tope.nodo, nieve.nodo,
  fila(boton("Another scene", escena, true), ...CLASES.map((c, i) => boton(`Add ${c}`, () => anadir(i))), boton("Remove them all", () => { figuras = []; ver(); })));
figuras = [{ clase: 0, r: 6, x: 9, y: 10, brillo: .9 }, { clase: 2, r: 6, x: 23, y: 12, brillo: .8 }, { clase: 1, r: 5, x: 14, y: 25, brillo: .7 }]; ver();
