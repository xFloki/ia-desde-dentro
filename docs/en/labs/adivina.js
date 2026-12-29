// Un juego: te pido que dibujes algo y una red intenta adivinarlo antes de que se acabe el tiempo.
import { lamina, segmentos, boton, fila, lienzo, azar, el, pct, quieto } from "./base.js";
import { cosas, pintar, adivinar } from "../js/adivinar.js";
const L = lamina("adivina", "Draw, and the network tries to guess it");
const RONDAS = 5, TIEMPO = 20, con = i => cosas[i].join(" "), mayus = s => s[0].toUpperCase() + s.slice(1);
let trazos = [], p = null, juego = null, pinto = false, id = 0, modo = "juego", R = azar(Date.now() % 1e6), fuera = new Set();
const pide = el("p", { className: "pide-dibujo" }), globo = el("p", { className: "globo-dibujo" }), ul = el("ul", { className: "barras etiquetas" }), A = el("div"), B = el("div"), album = el("div", { className: "album-dibujos" });
L.vista.append(pide, el("div", { className: "dos" }, A, B), album); B.append(globo, el("div", {}, ul));
const V = lienzo(A, { proporcion: 1, maximo: 420, etiqueta: "Paper for drawing with the mouse or your finger" }, (g, W, H, T) => {
  g.fillStyle = T.fondo; g.fillRect(0, 0, W, H); g.strokeStyle = T.tinta; g.lineWidth = Math.max(4, W * .014); g.lineCap = g.lineJoin = "round"; for (const t of trazos) { g.beginPath(); t.forEach(([x, y]) => g.lineTo(x * W, y * W)); if (t.length === 1) g.lineTo(t[0][0] * W + .1, t[0][1] * W); g.stroke(); }
  if (juego?.empezo) { const q = Math.max(0, 1 - juego.va / TIEMPO); g.fillStyle = q < .25 ? T.d4 : T.marcador; g.fillRect(0, 0, W * q, 7); } g.strokeStyle = T.fuerte; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, H - 2);
  if (!trazos.length) { g.fillStyle = T.suave; g.textAlign = "center"; g.font = "600 18px Gabarito, sans-serif"; g.fillText(juego?.fin ? "" : "Draw here", W / 2, H / 2); }
});
V.c.classList.add("papel-dibujo");
const D = el("div", { className: "detalle" }, el("p", { className: "rotulo", textContent: "What the network receives: 28 × 28 numbers" })); B.append(D); let imagen = new Float32Array(784);
const V2 = lienzo(D, { proporcion: 1, maximo: 130, etiqueta: "The drawing reduced to 28 by 28" }, (g, W, H, T) => { g.fillStyle = T.fondo; g.fillRect(0, 0, W, H); const k = W / 28; g.fillStyle = T.tinta; imagen.forEach((v, i) => { if (v) { g.globalAlpha = v; g.fillRect(i % 28 * k, (i / 28 | 0) * k, k + .4, k + .4); } }); g.globalAlpha = 1; });

function mirar() {
  const hay = trazos.reduce((s, t) => s + t.length, 0) > 3; imagen = hay ? pintar(trazos) : new Float32Array(784); p = hay ? adivinar(imagen) : null; V.pintar(); V2.pintar();
  const orden = (p ?? cosas.map(() => 0)).map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 5);
  ul.replaceChildren(...orden.map(([v, i], n) => { const b = el("i"); b.style.width = v * 100 + "%"; return el("li", { className: n || !p ? "resto" : "" }, el("span", { className: "nombre", textContent: p ? cosas[i][1] : "…" }), el("span", { className: "pista-barra" }, b), el("span", { className: "valor", textContent: p ? pct(v) : "" })); }));
  if (!p) { globo.textContent = "I can't see anything yet."; return; } const [v, i] = orden[0]; const es = cosas[i][0] === "unas" ? ["Son", "son"] : ["Es", "es"]; globo.textContent = v > .8 ? `It's ${con(i)}!` : v > .35 ? `Is it ${con(i)}?` : "Hmm… keep drawing.";
  if (juego?.empezo && !juego.fin && i === juego.que && v > .75) acaba(true);
}
// --- el juego ---
function empezar() { parar(); juego = { ronda: 0, bien: 0, album: [] }; album.replaceChildren(); fuera = new Set(); ronda(); }
function ronda() { trazos = []; let q; do q = Math.floor(R() * cosas.length); while (fuera.has(q)); fuera.add(q); Object.assign(juego, { que: q, va: 0, empezo: false, espera: false }); juego.ronda++; pide.textContent = `Draw ${con(q)}`; siguiente.hidden = true; saltar.hidden = false; L.leer(`Drawing ${juego.ronda} of ${RONDAS}. You have ${TIEMPO} seconds from the first stroke.`); mirar(); }
function reloj(t0) { cancelAnimationFrame(id); let antes = t0; const tic = t => { if (!juego?.empezo || juego.espera) return; if (L.figura.offsetParent && !document.hidden) juego.va += Math.min(.1, (t - antes) / 1000); antes = t; V.pintar(); if (juego.va >= TIEMPO) return acaba(false); id = requestAnimationFrame(tic); }; id = requestAnimationFrame(tic); }
function acaba(bien) {
  if (!juego || juego.espera) return; juego.espera = true; juego.empezo = false; pinto = false; cancelAnimationFrame(id); juego.bien += bien; const i = p ? p.indexOf(Math.max(...p)) : -1; juego.album.push({ trazos, bien, que: juego.que });
  album.append(ficha(juego.album.at(-1))); const ultima = juego.ronda >= RONDAS; saltar.hidden = true; siguiente.hidden = false; siguiente.textContent = ultima ? "Play again" : "Next drawing"; siguiente.focus({ preventScroll: true });
  const cola = ultima ? ` You got ${juego.bien} out of ${RONDAS}.${juego.bien === RONDAS ? " You draw like the rest of the world: that is what it expects." : ""}` : "";
  globo.textContent = bien ? `Got it! It's ${con(juego.que)}.` : "Time's up."; L.leer(bien ? `It guessed in ${juego.va < 1.5 ? "one second" : Math.round(juego.va) + " seconds"}!${cola}` : `${i < 0 ? "It had no time to see anything." : `It saw ${con(i)}. It is not that you draw badly: it only recognises the way almost everyone draws it.`}${cola}`); juego.fin = ultima; V.pintar();
}
function ficha({ trazos, bien, que }) { const c = el("canvas", { width: 160, height: 160 }), g = c.getContext("2d"); g.strokeStyle = "#16204a"; g.lineWidth = 4; g.lineCap = g.lineJoin = "round"; for (const t of trazos) { g.beginPath(); t.forEach(([x, y]) => g.lineTo(x * 160, y * 160)); g.stroke(); } c.setAttribute("role", "img"); c.setAttribute("aria-label", `Your drawing of ${con(que)}`); const f = el("figure", { className: bien ? "bien" : "" }, c, el("figcaption", { textContent: `${bien ? "✓" : "✗"} ${mayus(cosas[que][1])}` })); if (!quieto()) f.animate([{ scale: .6, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 260, easing: "cubic-bezier(.2,.8,.3,1.3)" }); return f; }
function parar() { cancelAnimationFrame(id); pinto = false; }
// --- mandos ---
const que = segmentos("How to play", [["juego", "I ask you for something"], ["libre", "Draw whatever I like"]], "juego", v => { modo = v; album.hidden = v === "libre"; if (v === "juego") return empezar(); parar(); juego = null; trazos = []; pide.textContent = "Draw whatever you like"; siguiente.hidden = saltar.hidden = true; mirar(); L.leer(`It only knows ${cosas.length} things: ${cosas.map(c => c[1]).join(", ")}.`); });
const siguiente = boton("Next drawing", () => juego.fin ? empezar() : ronda(), true), saltar = boton("I can't draw that", () => { fuera.delete(juego.que); juego.ronda--; ronda(); });
L.controles.append(el("div", { className: "ancho-total" }, que.nodo)); A.append(fila(siguiente, saltar, boton("Clear", () => { if (juego?.espera) return; trazos = []; mirar(); })));
const punto = e => V.punto(e);
V.c.addEventListener("pointerdown", e => { if (juego?.espera) return; e.preventDefault(); V.c.setPointerCapture(e.pointerId); if (juego && !juego.empezo) { juego.empezo = true; reloj(performance.now()); } pinto = true; trazos.push([punto(e)]); V.pintar(); });
V.c.addEventListener("pointermove", e => { if (!pinto) return; const q = punto(e), t = trazos.at(-1), u = t.at(-1); if (Math.hypot(q[0] - u[0], q[1] - u[1]) < .008) return; t.push(q); mirar(); });
for (const n of ["pointerup", "pointercancel"]) V.c.addEventListener(n, () => { if (pinto) { pinto = false; mirar(); } });
empezar();
