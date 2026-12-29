// Q-learning en un laberinto que se puede cambiar.
import { lamina, rango, segmentos, boton, fila, lienzo, motor, mezclar, leyenda, disco, azar, num, plural } from "./base.js";
const F = 6, C = 8, MOV = [[0, -1], [1, 0], [0, 1], [-1, 0]], FLECHA = ["arriba", "derecha", "abajo", "izquierda"];
const INICIAL = ["S..#....", ".#.#.##.", ".#......", ".####.x.", "....x...", ".#.#..#G"];
const L = lamina("refuerzo", "¿Qué camino aprende?");
let mapa, Q, partidas, r, ultima, sel = [3, 2], M;
const id = (x, y) => y * C + x, casilla = (x, y) => mapa[y]?.[x] ?? "#", tope = q => Math.max(...q);
function mover(s, a) {
  const x = s % C, y = Math.floor(s / C), nx = x + MOV[a][0], ny = y + MOV[a][1];
  if (casilla(nx, ny) === "#") return [s, coste.valor, false];
  const c = casilla(nx, ny); return [id(nx, ny), c === "G" ? 1 : c === "x" ? -1 : coste.valor, c === "G" || c === "x"];
}
const mejor = q => { const m = tope(q), k = q.map((v, i) => i).filter(i => q[i] === m); return k[Math.floor(r() * k.length)]; };
const salida = () => { for (let y = 0; y < F; y++) for (let x = 0; x < C; x++) if (mapa[y][x] === "S") return id(x, y); };
function partida() {
  let s = salida(); const camino = [s]; let premio = 0;
  for (let t = 0; t < 120; t++) {
    const a = r() < epsilon.valor ? Math.floor(r() * 4) : mejor(Q[s]), [s2, p, fin] = mover(s, a);
    Q[s][a] += .3 * ((fin ? p : p + gamma.valor * tope(Q[s2])) - Q[s][a]);
    s = s2; premio += p; camino.push(s); if (fin) break;
  }
  partidas++; ultima = { camino, premio };
}
function ruta() { let s = salida(); const c = [s]; for (let t = 0; t < F * C; t++) { if (Math.max(...Q[s].map(Math.abs)) < 1e-9) break; const m = tope(Q[s]), [s2, , fin] = mover(s, Q[s].indexOf(m)); if (c.includes(s2)) break; c.push(s2); s = s2; if (fin) break; } return c; }
const V = lienzo(L.vista, { proporcion: F / C, maximo: 640, etiqueta: "Laberinto" }, (g, W, H, T) => {
  const q = W / C, c = ruta();
  for (let y = 0; y < F; y++) for (let x = 0; x < C; x++) {
    const t = mapa[y][x], v = tope(Q[id(x, y)]), X = x * q, Y = y * q, cx = X + q / 2, cy = Y + q / 2;
    g.fillStyle = t === "#" ? T.fuerte : t === "G" ? T.d5 : t === "x" ? T.d4 : mezclar(T.fondo, v > 0 ? T.d5 : T.d4, Math.min(.55, Math.abs(v) * .6)); g.fillRect(X + 1.5, Y + 1.5, q - 3, q - 3);
    g.textAlign = "center"; g.textBaseline = "middle";
    if (t === "G" || t === "x") { g.fillStyle = T.fondo; g.font = `700 ${q * .3}px Gabarito, sans-serif`; g.fillText(t === "G" ? "+1" : "−1", cx, cy); }
    else if (t !== "#") {
      const Z = Q[id(x, y)];
      if (Math.max(...Z.map(Math.abs)) > 1e-9) { const a = Z.indexOf(v), [dx, dy] = MOV[a], l = q * .2; g.strokeStyle = T.tinta; g.lineWidth = 2.5; g.lineCap = "round"; g.beginPath(); const [px, py] = [cx, cy - q * .1]; g.moveTo(px - dx * l, py - dy * l); g.lineTo(px + dx * l, py + dy * l); g.moveTo(px + dx * l - (dx + dy) * l * .55, py + dy * l - (dy + dx) * l * .55); g.lineTo(px + dx * l, py + dy * l); g.lineTo(px + dx * l - (dx - dy) * l * .55, py + dy * l - (dy - dx) * l * .55); g.stroke(); }
      if (q > 52 && Math.abs(v) > 5e-3) { g.fillStyle = T.tinta; g.font = "500 13px 'Spline Sans Mono', monospace"; g.fillText(num(v), cx, Y + q - 13); }
    }
  }
  g.strokeStyle = T.marcador; g.lineWidth = 5; g.lineJoin = "round"; if (c.length > 1) { g.globalAlpha = .9; g.beginPath(); c.forEach(s => g.lineTo((s % C + .5) * q, (Math.floor(s / C) + .5) * q)); g.stroke(); g.globalAlpha = 1; }
  const s = salida(); g.lineWidth = 2.5; disco(g, (s % C + .5) * q, (Math.floor(s / C) + .5) * q, q * .17, T.marcador, T.tinta);
  if (document.activeElement === V.c) { g.strokeStyle = T.tinta; g.lineWidth = 3; g.strokeRect(sel[0] * q + 3, sel[1] * q + 3, q - 6, q - 6); }
});
function poner(x, y) { if (casilla(x, y) === "S") return; const v = pincel.valor; if (v === "G") mapa = mapa.map(f => f.map(c => c === "G" ? "." : c)); mapa[y][x] = mapa[y][x] === v ? "." : v; pintar(); }
V.c.style.cursor = "pointer"; V.c.addEventListener("pointerdown", e => { const [u, v] = V.punto(e); sel = [Math.min(C - 1, Math.floor(u * C)), Math.min(F - 1, Math.floor(v * F))]; poner(...sel); });
V.c.tabIndex = 0; V.c.setAttribute("role", "application"); V.c.setAttribute("aria-label", "Laberinto. Flechas para moverte y espacio para poner o quitar.");
V.c.addEventListener("keydown", e => { const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key]; if (d !== undefined) sel = [Math.min(C - 1, Math.max(0, sel[0] + MOV[d][0])), Math.min(F - 1, Math.max(0, sel[1] + MOV[d][1]))]; else if (e.key === " ") poner(...sel); else return; e.preventDefault(); V.pintar(); });
V.c.addEventListener("focus", () => V.pintar()); V.c.addEventListener("blur", () => V.pintar());
const pincel = segmentos("Al pulsar una casilla", [["#", "Muro"], ["x", "Castigo"], ["G", "Meta"]], "#", () => {});
const epsilon = rango("Exploración", { min: 0, max: 1, paso: .05, valor: .3, formato: x => num(x), ayuda: "Parte de los movimientos que se hacen al azar." });
const gamma = rango("Descuento", { min: .5, max: .99, paso: .01, valor: .95, formato: x => num(x), ayuda: "Cuánto vale un premio lejano frente a uno inmediato." });
const coste = rango("Premio por cada paso", { min: -.2, max: .1, paso: .01, valor: -.02, formato: x => num(x).replace("-", "−"), ayuda: "Negativo da prisa. Positivo, y le compensa no llegar nunca." });
function olvidar() { M?.parar(); r = azar(5); Q = Array.from({ length: F * C }, () => [0, 0, 0, 0]); partidas = 0; ultima = null; pintar(); }
function restaurar() { mapa = INICIAL.map(f => [...f]); olvidar(); }
function pintar() {
  const c = ruta(), fin = c.at(-1), t = mapa[Math.floor(fin / C)][fin % C];
  L.leer(!partidas ? "Todavía no sabe nada: no ha jugado ninguna partida." : `Tras ${plural(partidas, "partida", "partidas")}, ${t === "G" ? `sabe llegar a la meta en ${plural(c.length - 1, "paso", "pasos")}.` : t === "x" ? "lo que ha aprendido lo lleva a un castigo." : c.length < 3 ? "todavía no sabe salir de la primera casilla." : "su camino se queda a medias."} En la última hizo ${ultima.camino.length - 1} movimientos y sumó ${num(ultima.premio).replace("-", "−")}.`);
  V.pintar();
}
const entrenar = boton("Entrenar", () => {}, true);
L.vista.append(leyenda([[5, "Vale la pena"], [4, "Mejor evitarla"]]));
L.controles.append(epsilon.nodo, gamma.nodo, coste.nodo, el2(), fila(entrenar, boton("Una partida", () => { M.parar(); partida(); pintar(); }), boton("Olvidar lo aprendido", olvidar), boton("Restaurar el laberinto", restaurar)));
function el2() { const n = document.createElement("div"); n.className = "control"; n.append("Al pulsar una casilla", pincel.nodo); return n; }
M = motor(entrenar, ["Entrenar", "Parar"], () => { for (let i = 0; i < 3; i++) partida(); pintar(); return partidas % 600 !== 0; }, 50);
restaurar(); for (let i = 0; i < 80; i++) partida(); pintar();
