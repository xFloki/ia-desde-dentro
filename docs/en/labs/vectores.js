// Índice IVF en dos dimensiones: celdas hechas con k-medias y una búsqueda que solo mira algunas.
import { lamina, rango, lienzo, boton, fila, leyenda, disco, azar, miles, pct, limitar } from "./base.js";
const N = 1500, K = 10, r = azar(7);
const L = lamina("vectores", "¿Cuántas celdas hay que mirar?");
const centros = Array.from({ length: 14 }, () => [.08 + .84 * r(), .08 + .84 * r()]);
const P = Array.from({ length: N }, () => { const [x, y] = centros[Math.floor(r() * 14)]; return [limitar(x + .065 * r.normal(), .01, .99), limitar(y + .065 * r.normal(), .01, .99)]; });
const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const orden = (lista, q) => lista.map((p, i) => [d2(p, q), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
let C, de, q = [.47, .44], rejilla;
function agrupar(k) {
  const z = azar(3); C = Array.from({ length: k }, () => [...P[Math.floor(z() * N)]]); de = [];
  for (let v = 0; v < 15; v++) {
    de = P.map(p => orden(C, p)[0]);
    C = C.map((c, i) => { const m = P.filter((_, j) => de[j] === i); return m.length ? [m.reduce((a, p) => a + p[0], 0) / m.length, m.reduce((a, p) => a + p[1], 0) / m.length] : c; });
  }
  de = P.map(p => orden(C, p)[0]);
  const n = 110; rejilla = Array.from({ length: n * n }, (_, i) => orden(C, [(i % n + .5) / n, (Math.floor(i / n) + .5) / n])[0]);
}
const buscar = () => {
  const zonas = new Set(orden(C, q).slice(0, sondas.valor)), exactos = orden(P, q).slice(0, K), dentro = P.map((_, i) => i).filter(i => zonas.has(de[i]));
  const hallados = dentro.sort((a, b) => d2(P[a], q) - d2(P[b], q)).slice(0, K);
  return { zonas, exactos, hallados: new Set(hallados), mirados: dentro.length };
};
const V = lienzo(L.vista, { proporcion: 1, maximo: 560, etiqueta: "Mil quinientos puntos repartidos en celdas. Las celdas visitadas están resaltadas." }, (g, W, H, T) => {
  const b = buscar(), n = 110, s = W / n;
  for (let i = 0; i < n * n; i++) { const x = i % n, y = Math.floor(i / n), c = rejilla[i]; if (b.zonas.has(c)) { g.fillStyle = T.fondo; g.fillRect(x * s, y * s, s + .6, s + .6); } if ((x && rejilla[i - 1] !== c) || (y && rejilla[i - n] !== c)) { g.fillStyle = T.fuerte; g.fillRect(x * s, y * s, 1.6, 1.6); } }
  P.forEach((p, i) => { g.globalAlpha = b.zonas.has(de[i]) ? .9 : .5; g.fillStyle = b.zonas.has(de[i]) ? T.d3 : T.fuerte; g.fillRect(p[0] * W - 1.6, p[1] * H - 1.6, 3.2, 3.2); }); g.globalAlpha = 1;
  g.lineWidth = 2.5; for (const i of b.exactos) { const [x, y] = [P[i][0] * W, P[i][1] * H]; if (b.hallados.has(i)) disco(g, x, y, 5.5, T.d5, T.panel); else { g.strokeStyle = T.d4; g.beginPath(); g.moveTo(x - 6, y - 6); g.lineTo(x + 6, y + 6); g.moveTo(x + 6, y - 6); g.lineTo(x - 6, y + 6); g.stroke(); } }
  disco(g, q[0] * W, q[1] * H, 8, T.marcador, T.tinta);
});
L.vista.append(leyenda([[3, "Puntos comparados"], [5, "Vecinos encontrados"], [4, "Vecinos que se escapan (✕)"]]));
let moviendo = false; V.c.style.cursor = "crosshair"; V.c.style.touchAction = "none";
const mover = e => { q = V.punto(e); pintar(); };
V.c.addEventListener("pointerdown", e => { moviendo = true; V.c.setPointerCapture(e.pointerId); mover(e); }); V.c.addEventListener("pointermove", e => { if (moviendo) mover(e); });
for (const t of ["pointerup", "pointercancel"]) V.c.addEventListener(t, () => moviendo = false);
V.c.tabIndex = 0; V.c.setAttribute("role", "application"); V.c.setAttribute("aria-label", "Mapa de puntos. Usa las flechas para mover la consulta.");
V.c.addEventListener("keydown", e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); q = q.map((v, i) => limitar(v + d[i] * .02, 0, 1)); pintar(); });
const sondas = rango("Sondas (celdas que se miran)", { min: 1, max: 12, valor: 1 }, () => pintar());
const celdas = rango("Celdas del índice", { min: 4, max: 60, valor: 30 }, v => { sondas.entrada.max = Math.min(12, v); sondas.valor = sondas.valor; agrupar(v); pintar(); });
function pintar() {
  const b = buscar(), h = b.exactos.filter(i => b.hallados.has(i)).length, c = b.mirados + C.length;
  L.leer(`Ha encontrado ${h} de los ${K} vecinos verdaderos con ${miles(c)} comparaciones, el ${pct(c / N)} de las ${miles(N)} que haría una búsqueda exacta. ${h === K ? "" : "Los que faltan están al otro lado de una frontera: sube las sondas."}`);
  V.pintar();
}
L.controles.append(sondas.nodo, celdas.nodo, fila(boton("Mover la consulta al azar", () => { q = P[Math.floor(Math.random() * N)].map(v => limitar(v + .04 * (Math.random() - .5), 0, 1)); pintar(); }, true)));
agrupar(30); pintar();
