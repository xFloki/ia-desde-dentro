// k-medias paso a paso: los centros los pone quien mira.
import { lamina, segmentos, rango, boton, fila, lienzo, azar, limitar, el, num, plural } from "./base.js";
const L = lamina("grupos", "Coloca los centros y mira dónde acaban"), COLOR = ["d1", "d4", "d3", "d2", "d5"], R = azar(8);
let P = [], C = [], de = [], elegido = 0, turno = 0, rastro = [], quietos = false, veces = 0, mejor = Infinity;
const FORMAS = {
  nubes: () => [[.25, .25], [.75, .22], [.28, .75], [.72, .76]].flatMap(([x, y]) => Array.from({ length: 35 }, () => [x + R.normal() * .055, y + R.normal() * .055])),
  lunas: () => Array.from({ length: 140 }, (_, i) => { const t = R() * Math.PI, a = i % 2; return [(a ? .62 - .26 * Math.cos(t) : .38 + .26 * Math.cos(t)) + R.normal() * .018, (a ? .42 + .3 * Math.sin(t) : .58 - .3 * Math.sin(t)) + R.normal() * .018]; }),
  azar: () => Array.from({ length: 140 }, () => [.05 + R() * .9, .05 + R() * .9]),
};
const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2, cerca = p => C.reduce((m, c, j) => d2(p, c) < d2(p, C[m]) ? j : m, 0);
const V = lienzo(L.vista, { proporcion: .8, maximo: 540, etiqueta: "Puntos y centros de los grupos" }, (g, W, H, T) => {
  const X = p => p[0] * W, Y = p => p[1] * H; g.lineWidth = 1.5;
  if (de.length) P.forEach((p, i) => { g.globalAlpha = .3; g.strokeStyle = T[COLOR[de[i]]]; g.beginPath(); g.moveTo(X(p), Y(p)); g.lineTo(X(C[de[i]]), Y(C[de[i]])); g.stroke(); }); g.globalAlpha = 1;
  P.forEach((p, i) => { g.fillStyle = de.length ? T[COLOR[de[i]]] : T.suave; g.beginPath(); g.arc(X(p), Y(p), 5, 0, 7); g.fill(); });
  rastro.forEach((r, j) => { g.strokeStyle = T[COLOR[j]]; g.lineWidth = 3; g.beginPath(); r.forEach(c => g.lineTo(X(c), Y(c))); g.stroke(); });
  C.forEach((c, j) => { g.fillStyle = T[COLOR[j]]; g.strokeStyle = T.tinta; g.lineWidth = 3; g.beginPath(); g.rect(X(c) - 11, Y(c) - 11, 22, 22); g.fill(); g.stroke(); g.fillStyle = T.fondo; g.font = "700 14px Gabarito, sans-serif"; g.textAlign = "center"; g.fillText(j + 1, X(c), Y(c) + 5);
    if (j === Math.min(elegido, C.length - 1) && V.c.matches(":focus-visible")) { g.setLineDash([5, 4]); g.strokeStyle = T.tinta; g.strokeRect(X(c) - 18, Y(c) - 18, 36, 36); g.setLineDash([]); } });
});
L.vista.append(el("p", { className: "ayuda-lab", id: "ayuda-grupos", textContent: "Arrastra los centros. Con teclado: Intro elige otro y las flechas lo mueven." }));
const forma = segmentos("Los datos", [["nubes", "Cuatro nubes"], ["lunas", "Dos lunas"], ["azar", "Puro azar"]], "nubes", () => datos()), k = rango("Cuántos grupos pido", { min: 2, max: 5, valor: 4 }, () => { mejor = Infinity; empezar(); });
const error = () => P.reduce((s, p, i) => s + d2(p, C[de[i]]), 0) * 100;
function datos() { P = FORMAS[forma.valor](); mejor = Infinity; empezar(); }
function empezar(fijos) { C = fijos ?? Array.from({ length: k.valor }, () => [...P[Math.floor(R() * P.length)]].map(v => limitar(v + R.normal() * .01, .03, .97))); de = []; rastro = C.map(c => [c]); quietos = false; veces = 0; turno = 0; L.leer("Los centros están puestos al azar. Arrástralos si quieres, y da el primer paso."); V.pintar(); }
function paso(calla) {
  if (quietos) return false;
  if (!turno) { const n = P.map(cerca); quietos = de.length > 0 && n.every((v, i) => v === de[i]); de = n; turno = 1; if (!quietos && !calla) L.leer("Cada punto se ha ido con el centro más cercano. Ahora les toca moverse a los centros."); }
  else { C = C.map((c, j) => { const m = P.filter((_, i) => de[i] === j); return m.length ? [0, 1].map(q => m.reduce((s, p) => s + p[q], 0) / m.length) : c; }); rastro.forEach((r, j) => r.push(C[j])); turno = 0; veces++; if (!calla) L.leer("Cada centro se ha movido a la media de sus puntos. ¿Alguno queda ahora más cerca de otro?"); }
  if (quietos) { const e = error(), peor = e > mejor * 1.05; mejor = Math.min(mejor, e); L.leer(`Nadie cambia de grupo tras ${plural(veces, "vuelta", "vueltas")}. Error total: ${num(e, 1)}. ${forma.valor === "azar" ? "Aquí no hay grupos, y aun así ha encontrado los que le has pedido." : forma.valor === "lunas" ? "Corta con líneas rectas, así que no puede separar las lunas." : peor ? `Se ha atascado: otro comienzo llegó a ${num(mejor, 1)}.` : k.valor === 4 && e < 100 ? "Prueba a empezar varias veces: no siempre acaba igual." : "Prueba con otro comienzo y compara el error."}`); }
  V.pintar(); return !quietos;
}
const FLECHAS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
V.c.tabIndex = 0; V.c.setAttribute("role", "application"); V.c.setAttribute("aria-describedby", "ayuda-grupos"); for (const t of ["focus", "blur"]) V.c.addEventListener(t, () => V.pintar());
const llevar = (j, p) => { C[j] = p; elegido = j; de = []; turno = 0; veces = 0; quietos = false; rastro = C.map(c => [c]); V.pintar(); };
V.c.addEventListener("keydown", e => {
  const m = FLECHAS[e.key]; if (e.ctrlKey || e.metaKey || e.altKey || !m && e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); elegido = Math.min(elegido, C.length - 1);
  if (m) llevar(elegido, C[elegido].map((v, i) => limitar(v + m[i] * .025, .03, .97))); else { elegido = (elegido + 1) % C.length; L.leer(`Mueves el centro ${elegido + 1} de ${C.length}.`); V.pintar(); }
});
let tengo = -1; V.c.style.cursor = "grab"; const en = e => { const [x, y] = V.punto(e); return C.findIndex(c => Math.hypot(c[0] - x, c[1] - y) < .06); };
V.c.addEventListener("pointerdown", e => { tengo = en(e); if (tengo >= 0) V.c.setPointerCapture(e.pointerId); });
V.c.addEventListener("touchstart", e => { const r = V.c.getBoundingClientRect(), t = e.touches[0]; if (C.some(c => Math.hypot(c[0] - (t.clientX - r.left) / r.width, c[1] - (t.clientY - r.top) / r.height) < .06)) e.preventDefault(); }, { passive: false });
V.c.addEventListener("pointermove", e => { if (tengo < 0) return; llevar(tengo, V.punto(e)); });
for (const t of ["pointerup", "pointercancel"]) V.c.addEventListener(t, () => tengo = -1);
L.controles.append(el("div", { className: "control ancho-total" }, "Los datos", forma.nodo), k.nodo, fila(boton("Dar un paso", () => paso(), true), boton("Hasta el final", () => { for (let i = 0; i < 200 && paso(true); i++); }), boton("Otro comienzo", () => empezar()), boton("Un mal comienzo", () => { forma.valor = "nubes"; k.valor = 4; P = FORMAS.nubes(); empezar([[.2, .2], [.3, .3], [.25, .28], [.75, .5]]); })));
datos();
