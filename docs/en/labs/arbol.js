// Un árbol, o muchos, cortando el plano para separar dos clases de puntos.
import { lamina, segmentos, rango, boton, fila, lienzo, azar, limitar, el, pct, plural, mezclar, disco, leyenda } from "./base.js";
const L = lamina("arbol", "Place points and see how it separates them"), R = azar(11);
let puntos = [], arboles = [], examen = [], mira = [.5, .5];
// Un círculo de clase 1 dentro de la clase 0, con algún punto cambiado.
const verdad = (x, y) => +((x - .45) ** 2 + (y - .55) ** 2 < .075 || x > .78 && y < .3), muestra = (n, ruido, r) => Array.from({ length: n }, () => { const x = .03 + r() * .94, y = .03 + r() * .94, v = verdad(x, y); return [x, y, r() < ruido ? 1 - v : v]; });
function crecer(P, queda, minimo, r) {
  const n = P.length, S = P.reduce((s, p) => s + p[2], 0), hoja = { v: S / n, n }; if (!queda || n < 2 * minimo || S === 0 || S === n) return hoja;
  let gana = 1e-9, c = -1, corte;
  for (const k of r ? [+(r() < .5)] : [0, 1]) { const Q = [...P].sort((a, b) => a[k] - b[k]); let s = 0; for (let i = 1; i < n; i++) { s += Q[i - 1][2]; if (i < minimo || n - i < minimo || Q[i][k] === Q[i - 1][k]) continue; const g = s * s / i + (S - s) ** 2 / (n - i) - S * S / n; if (g > gana) { gana = g; c = k; corte = (Q[i][k] + Q[i - 1][k]) / 2; } } }
  return c < 0 ? hoja : { c, corte, a: crecer(P.filter(p => p[c] <= corte), queda - 1, minimo, r), b: crecer(P.filter(p => p[c] > corte), queda - 1, minimo, r) };
}
const dice = (t, p) => { while (t.a) t = p[t.c] <= t.corte ? t.a : t.b; return t.v; }, media = p => arboles.reduce((s, t) => s + dice(t, p), 0) / arboles.length, hojas = t => t.a ? hojas(t.a) + hojas(t.b) : 1;
const tipo = segmentos("How many trees", [["1", "One"], ["40", "A forest of 40"]], "1", () => ver()), hondo = rango("Questions in a row, at most", { min: 1, max: 12, valor: 3 }, () => ver()), pone = segmentos("A click adds", [["0", "A blue point"], ["1", "A red point"]], "1", () => { });
const V = lienzo(L.vista, { proporcion: 1, maximo: 460, etiqueta: "Plane with points of two classes and the zones the tree assigns" }, (g, W, H, T) => {
  const n = 72, k = W / n; for (let i = 0; i < n * n; i++) { const v = media([(i % n + .5) / n, (Math.floor(i / n) + .5) / n]); g.fillStyle = mezclar(T.fondo, v > .5 ? T.d4 : T.d1, .12 + .5 * Math.abs(v - .5)); g.fillRect(i % n * k, Math.floor(i / n) * k, k + .5, k + .5); }
  if (arboles.length === 1) { g.strokeStyle = T.tinta; g.lineWidth = 2; (function linea(t, z) { if (!t.a) return; g.beginPath(); const u = t.corte * W; if (t.c) { g.moveTo(z[0] * W, u); g.lineTo(z[2] * W, u); } else { g.moveTo(u, z[1] * W); g.lineTo(u, z[3] * W); } g.stroke(); const A = [...z], B = [...z]; A[2 + t.c] = B[t.c] = t.corte; linea(t.a, A); linea(t.b, B); })(arboles[0], [0, 0, 1, 1]); }
  g.lineWidth = 2; for (const [x, y, c] of puntos) { if (c) { g.fillStyle = T.d4; g.strokeStyle = T.fondo; g.beginPath(); g.rect(x * W - 6, y * W - 6, 12, 12); g.fill(); g.stroke(); } else disco(g, x * W, y * W, 6.5, T.d1, T.fondo); }
  if (V.c.matches(":focus-visible")) { const [x, y] = [mira[0] * W, mira[1] * H]; for (const [c, a] of [[T.fondo, 6], [T.tinta, 3]]) { g.strokeStyle = c; g.lineWidth = a; g.beginPath(); g.moveTo(x - 13, y); g.lineTo(x + 13, y); g.moveTo(x, y - 13); g.lineTo(x, y + 13); g.stroke(); } }
});
L.vista.append(leyenda([[1, "Blue"], [4, "Red"]]), el("p", { className: "ayuda-lab", id: "ayuda-arbol", textContent: "Click on the drawing to add a point. With the keyboard: move the cross with the arrows and press Enter." }));
function ver() {
  const r = azar(3), b = tipo.valor === "40"; arboles = b ? Array.from({ length: 40 }, () => crecer(Array.from(puntos, () => puntos[Math.floor(r() * puntos.length)]), hondo.valor, 1, r)) : [crecer(puntos, hondo.valor, 1)];
  const bien = Q => Q.filter(p => +(media(p) > .5) === p[2]).length / Q.length, a = bien(puntos), e = bien(examen);
  L.leer(`${b ? "The forest" : `A tree with ${plural(hojas(arboles[0]), "leaf", "leaves")}`} gets ${pct(a)} of these points right, and ${pct(e)} of a thousand new points. ${a - e > .12 ? b ? comparar(e, bien) : "It is memorising: look at the rectangles made for a single point." : hondo.valor < 3 && !b ? "With so few questions it cannot surround the zone." : "The two are quite similar."}`); V.pintar();
}
// ¿Gana el bosque a un árbol solo con los mismos puntos? Se mide antes de decirlo.
function comparar(e, bien) { const bosque = arboles; arboles = [crecer(puntos, hondo.valor, 1)]; const solo = bien(examen); arboles = bosque; return `A single tree, with the same points, gets ${pct(solo)}. ${e > solo + .01 ? "The average of many holds up better." : e < solo - .01 ? "This time the forest does not help: it happens sometimes with so few points." : "Here they tie."}`; }
const FLECHAS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
V.c.tabIndex = 0; V.c.setAttribute("role", "application"); V.c.setAttribute("aria-describedby", "ayuda-arbol"); for (const t of ["focus", "blur"]) V.c.addEventListener(t, () => V.pintar());
const poner = p => { puntos.push([...p, +pone.valor]); ver(); };
V.c.addEventListener("keydown", e => {
  const m = FLECHAS[e.key]; if (e.ctrlKey || e.metaKey || e.altKey || !m && e.key !== "Enter" && e.key !== " ") return; e.preventDefault();
  if (m) { mira = mira.map((v, i) => limitar(v + m[i] * .03, .02, .98)); V.pintar(); } else poner(mira);
});
V.c.style.cursor = "crosshair"; V.c.addEventListener("click", e => poner(V.punto(e)));
const nuevos = () => { puntos = muestra(120, .1, R); ver(); }; examen = muestra(1000, .1, azar(99));
L.controles.append(el("div", { className: "control ancho-total" }, "How many trees", tipo.nodo), hondo.nodo, el("div", { className: "control ancho-total" }, "A click on the drawing adds", pone.nodo), fila(boton("Other points", nuevos, true), boton("Remove the last one", () => { if (puntos.length > 4) { puntos.pop(); ver(); } })));
nuevos();
