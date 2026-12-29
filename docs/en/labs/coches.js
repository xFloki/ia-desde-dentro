// Ochenta coches aprenden a conducir por evolución, en un circuito hecho o en el que dibujes.
import { lamina, segmentos, rango, boton, fila, lienzo, azar, el, num, plural, leyenda, limitar } from "./base.js";
import { Circuito, Coche, PUNTOS, ANCHO, ALTO, MITAD, RAYOS, ALCANCE, PASOS, alAzar, criar } from "../js/coches.js";
const L = lamina("coches", "Eighty cars that nobody has taught to drive");
const R = azar(5), N = 80; let c, coches, paso = 0, generacion = 0, historia = [], corre = false, id = 0, trazo = null, dibujando = false, nota = "", visto = true;
const V = lienzo(L.vista, { proporcion: ALTO / ANCHO, maximo: 860, etiqueta: "Track with the cars. The best one has its sensors drawn." }, (g, W, H, T) => {
  const k = W / ANCHO, via = (p, ancho, color, raya = []) => { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x * k, y * k)); g.closePath(); g.lineWidth = ancho; g.strokeStyle = color; g.setLineDash(raya); g.stroke(); g.setLineDash([]); };
  g.lineJoin = g.lineCap = "round"; g.fillStyle = T.panel2; g.fillRect(0, 0, W, H);
  if (dibujando) { g.fillStyle = T.tinta; g.font = "600 17px Gabarito, sans-serif"; g.textAlign = "center"; if (!trazo?.length) ["Draw a track here", "closed, in a single stroke"].forEach((t, i) => g.fillText(t, W / 2, H / 2 - 5 + 24 * i)); else { g.beginPath(); trazo.forEach(([x, y]) => g.lineTo(x * k, y * k)); g.lineWidth = 2 * MITAD * k; g.strokeStyle = T.fondo; g.stroke(); g.lineWidth = 3; g.strokeStyle = T.d1; g.stroke(); } return; }
  via(c.centro, 2 * MITAD * k + 5, T.fuerte); via(c.centro, 2 * MITAD * k, T.fondo); via(c.centro, 1.5, T.linea, [8, 10]);
  const [a, b] = c.centro, ang = Math.atan2(b[1] - a[1], b[0] - a[0]); g.save(); g.translate(a[0] * k, a[1] * k); g.rotate(ang); g.fillStyle = T.tinta; for (let i = 0; i < 8; i++) g.fillRect(i % 2 ? 0 : -4, (-MITAD + i * MITAD / 4) * k, 4, MITAD / 4 * k); g.restore();
  const primero = lider(), coche = (q, color, grande) => { const l = grande ? Math.max(.036 * k, 13) : Math.max(.026 * k, 8); g.save(); g.translate(q.x * k, q.y * k); g.rotate(q.rumbo); g.globalAlpha = q.vivo ? 1 : .22; g.fillStyle = color; g.beginPath(); g.roundRect(-l / 2, -l / 4, l, l / 2, l / 7); g.fill(); if (grande) { g.lineWidth = 1.8; g.strokeStyle = T.tinta; g.stroke(); } g.restore(); };
  for (const q of coches) if (!q.vivo) coche(q, T.suave); for (const q of coches) if (q.vivo && q !== primero) coche(q, T.d1);
  if (primero.vivo && corre !== "turbo") for (let i = 0; i < RAYOS.length; i++) { const d = c.mirar(primero.x, primero.y, primero.rumbo, i) * ALCANCE, u = primero.rumbo + RAYOS[i], x = primero.x + d * Math.cos(u), y = primero.y + d * Math.sin(u); g.strokeStyle = T.d4; g.lineWidth = 1.5; g.beginPath(); g.moveTo(primero.x * k, primero.y * k); g.lineTo(x * k, y * k); g.stroke(); g.beginPath(); g.arc(x * k, y * k, 3, 0, 7); g.fillStyle = T.d4; g.fill(); }
  coche(primero, T.marcador, true);
});
V.c.classList.add("circuito");
const barras = el("div", { className: "generaciones" }); barras.setAttribute("role", "img");
L.vista.append(leyenda([[1, "Still running"], ["marcador", "The one in the lead"], [4, "What it sees"]]), el("div", { className: "detalle" }, el("p", { className: "rotulo", textContent: "Laps by the best car of each generation" }), barras));
const lider = () => { let m = coches[0]; for (const q of coches) if (q.avance > m.avance || (q.avance === m.avance && q.vivo && !m.vivo)) m = q; return m; };
const NOMBRES = { ovalo: "Oval", habichuela: "Bean", ocho: "Bends", dientes: "Sawteeth" };
// En móvil los mandos quedan debajo del circuito: al usarlos, la página sube lo justo para verlo.
const verlo = () => V.c.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
const cual = segmentos("Track", Object.entries(NOMBRES), "habichuela", v => { poner(PUNTOS[v]); verlo(); });
const ritmo = segmentos("Speed", [["1", "Normal"], ["4", "×4"], ["turbo", "Flat out"]], "1", () => corre && verlo());
const cambio = rango("How much the children change", { min: .02, max: 1, paso: .02, valor: .24, formato: v => num(v), ayuda: "Little: almost identical copies. A lot: they forget what was learned." });
const marcha = boton("Start", () => { if (corre) return parar(); arrancar(); verlo(); }, true), pinta = boton("Draw my track", () => { parar(); dibujando = !dibujando; trazo = null; botones(); V.pintar(); if (dibujando) verlo(); L.leer(dibujando ? "Draw with your finger or the mouse. Very tight bends are fine too, as long as the cars fit." : estado()); });
function botones() { marcha.textContent = corre ? "Stop" : "Start"; marcha.disabled = dibujando; pinta.textContent = dibujando ? "No, leave it" : "Draw my track"; V.c.classList.toggle("dibuja", dibujando); }
L.controles.append(el("div", { className: "ancho-total" }, cual.nodo), fila(marcha, pinta, boton("Random track", () => { alzar(); verlo(); }), boton("Start from scratch", () => { nota = ""; nacer(); arrancar(); verlo(); })), el("div", { className: "control ancho-total" }, "Speed", ritmo.nodo), el("div", { className: "detalle" }, cambio.nodo));

function poner(p) { c = new Circuito(p); dibujando = false; trazo = null; const sabian = generacion > 0; paso = 0; historia = []; for (const q of coches) q.salir(c); nota = sabian ? "They are the same cars on a new track. See how much of what they knew is any use to them." : ""; botones(); graficar(); V.pintar(); L.leer(estado()); }
function alzar() { const n = 9 + Math.floor(R() * 4), p = Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI - 2.4, r = .5 + .5 * R(); return [.8 + .68 * r * Math.cos(a), .5 + .4 * r * Math.sin(a)]; }); cual.valor = ""; poner(p); arrancar(); }
function nacer() { dibujando = false; trazo = null; coches = alAzar(N, R).map(g => new Coche(g).salir(c)); paso = generacion = 0; historia = []; graficar(); V.pintar(); }
function siguiente() {
  historia.push(lider().vueltas); generacion++; if (historia.length === 4) nota = ""; const g = criar(coches, R, cambio.valor); coches = g.map(x => new Coche(x).salir(c)); paso = 0;
}
function avanzar() { let vivos = 0; for (const q of coches) { q.paso(c); vivos += q.vivo; } if (++paso >= PASOS || !vivos) { siguiente(); return true; } }
function graficar() {
  const v = historia.slice(-40), max = Math.max(1, ...v); barras.replaceChildren(...v.map((x, i) => { const b = el("i"); b.style.height = `${Math.max(2, Math.max(0, x) / max * 100)}%`; if (i === v.length - 1) b.className = "ultima"; return b; }));
  barras.setAttribute("aria-label", v.length ? `The best car of the last generation did ${num(v.at(-1), 1)} laps` : "There are no generations yet");
}
function estado() {
  const m = historia.at(-1); if (m === undefined) return nota || "Each car carries 90 random numbers that decide how it steers and accelerates. Press \"Start\": almost all of them will crash.";
  if (historia.length > 40 && m < .9) return `Generation ${generacion}. They have spent ${historia.length} generations here and none gets past ${num(m, 1)} laps. It may be a bend that is too tight, or a crossing: try another track, raise how much the children change or start from scratch.`;
  const antes = historia.length > 6 ? historia.at(-6) : 0, frase = m < .3 ? "Almost all of them crash on the first bend." : m < 1 ? "It still does not complete a lap: there is one bend it cannot get past." : m - antes < .03 ? "It hardly improves any more: it is close to as fast as it can go." : "It already goes all the way round, and faster every time.", prisa = historia.length < 9 && m < 1 && ritmo.valor === "1" ? " With \"×4\" it will go faster." : "";
  return `Generation ${generacion}. The best one did ${num(m, 1)} laps. ${frase}${prisa}${nota ? " " + nota : ""}`;
}
let ultimo = 0;
function tic(t) {
  if (!corre) return; id = requestAnimationFrame(tic); if (!visto) return; const v = ritmo.valor; corre = v === "turbo" ? "turbo" : "si"; let nueva = false;
  if (v === "turbo") { const t0 = performance.now(); while (performance.now() - t0 < 13) nueva = avanzar() || nueva; } else { if (t - ultimo < 15) return; for (let i = 0; i < +v; i++) nueva = avanzar() || nueva; } ultimo = t;
  if (nueva) { graficar(); L.leer(estado()); } V.pintar();
}
function arrancar() { corre = "si"; cancelAnimationFrame(id); id = requestAnimationFrame(tic); botones(); L.leer(historia.length ? estado() : nota || "First generation: they drive at random. The ten that get furthest will have children."); }
function parar() { corre = false; cancelAnimationFrame(id); botones(); V.pintar(); }
new IntersectionObserver(e => { visto = e.at(-1).isIntersecting; }).observe(V.c);
// El trazo se cierra solo y se queda en unos cuantos puntos bien repartidos.
const sitio = e => { const [x, y] = V.punto(e); return [limitar(x * ANCHO, .07, ANCHO - .07), limitar(y * ALTO, .07, ALTO - .07)]; };
V.c.addEventListener("pointerdown", e => { if (!dibujando) return; e.preventDefault(); V.c.setPointerCapture(e.pointerId); trazo = [sitio(e)]; V.pintar(); });
V.c.addEventListener("pointermove", e => { if (!dibujando || !trazo) return; const p = sitio(e), q = trazo.at(-1); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > .01) { trazo.push(p); V.pintar(); } });
const soltar = () => {
  if (!dibujando || !trazo) return; const p = [...trazo, trazo[0]], d = [0]; for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  if (d.at(-1) < 1.4) { trazo = null; V.pintar(); return L.leer("It is too short. Make it bigger: it should take up a good part of the box."); }
  const n = Math.max(8, Math.round(d.at(-1) / .17)), sale = []; for (let k = 0, i = 0; k < n; k++) { const s = k * d.at(-1) / n; while (d[i + 1] < s) i++; const f = (s - d[i]) / (d[i + 1] - d[i] || 1); sale.push([0, 1].map(j => p[i][j] + f * (p[i + 1][j] - p[i][j]))); }
  cual.valor = ""; poner(sale); arrancar();
};
V.c.addEventListener("pointerup", soltar); V.c.addEventListener("pointercancel", () => { trazo = null; V.pintar(); });
c = new Circuito(PUNTOS.habichuela); nacer(); botones(); L.leer(estado());
