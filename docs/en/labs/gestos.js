// Enséñale gestos con la cámara, o con un muñeco, y úsalos para jugar. Todo se queda en el navegador.
import { lamina, segmentos, boton, fila, lienzo, azar, el, num, pct, plural, leyenda, limitar, mezclar, quieto } from "./base.js";
import { rasgos, Cabeza, LADO, CELDAS, RUMBOS } from "../js/gestos.js";
const L = lamina("gestos", "Teach it three gestures and play with them");
const POR_VEZ = 12, TOPE = 60; let gestos = ["Left", "Still", "Right"].map(nombre => ({ nombre, x: [], mini: null })), cabeza = null, p = null, ensenando = null, flujo = null, visto = true, x = null, fuente = "muneco", mano = [.5, .8], ultimo = 0, juego = null, abriendo = false;
const video = el("video", { muted: true, playsInline: true }); video.setAttribute("playsinline", "");
const ojo = document.createElement("canvas"); ojo.width = ojo.height = LADO * 2; const og = ojo.getContext("2d", { willReadFrequently: true });
const zona = el("div", { className: "two gestures" }), A = el("div"), B = el("div"); zona.append(A, B); L.vista.append(zona);

// --- lo que ve ---
function escena(g, l) { // el cuadrado que mira el modelo, de lado l
  if (fuente === "camara" && video.videoWidth) { const s = Math.min(video.videoWidth, video.videoHeight); g.save(); g.translate(l, 0); g.scale(-1, 1); g.drawImage(video, (video.videoWidth - s) / 2, (video.videoHeight - s) / 2, s, s, 0, 0, l, l); g.restore(); return; }
  const [a, b] = mano, c = (a - .5) * .5, x = l * (.5 + c * .5), h = l * .5; g.fillStyle = "#d9e2f2"; g.fillRect(0, 0, l, l); g.strokeStyle = g.fillStyle = "#1b2a5e"; g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = l * .085;
  g.beginPath(); g.moveTo(l * .5, l * 1.02); g.lineTo(x, h); g.stroke(); g.beginPath(); g.arc(x + c * l * .25, h - l * .17, l * .115, 0, 7); g.fill();
  for (const s of [-1, 1]) { const alza = (.5 - b) * 2.2 + s * (.5 - a) * -1.6, u = s > 0 ? -alza : Math.PI + alza, cx = x + Math.cos(u) * l * .17, cy = h + l * .06 + Math.sin(u) * l * .17; g.beginPath(); g.moveTo(x, h + l * .05); g.lineTo(cx, cy); g.lineTo(cx + Math.cos(u - s * .35) * l * .17, cy + Math.sin(u - s * .35) * l * .17); g.stroke(); }
}
const V = lienzo(A, { proporcion: 1, maximo: 360, etiqueta: "What the model sees: the puppet, or your camera" }, (g, W, H, T) => {
  escena(g, W); if (ensenando) { g.lineWidth = 10; g.strokeStyle = T.marcador; g.beginPath(); g.moveTo(0, H - 5); g.lineTo(W * ensenando.n / POR_VEZ, H - 5); g.stroke(); }
});
V.c.classList.add("ojo"); V.c.tabIndex = 0;
const mover = e => { if (fuente === "muneco") { mano = V.punto(e); V.pintar(); } };
V.c.addEventListener("pointermove", e => { if (e.buttons) mover(e); }); V.c.addEventListener("pointerdown", e => { V.c.setPointerCapture(e.pointerId); mover(e); });
V.c.addEventListener("keydown", e => { const d = { ArrowLeft: [-.08, 0], ArrowRight: [.08, 0], ArrowUp: [0, -.08], ArrowDown: [0, .08] }[e.key]; if (!d || fuente !== "muneco") return; e.preventDefault(); mano = mano.map((v, i) => limitar(v + d[i], 0, 1)); V.pintar(); });
const D = el("div", { className: "detalle" }, el("p", { className: "rotulo", textContent: "What reaches it: which way the edges run" }));
const VB = lienzo(D, { proporcion: 1, maximo: 200, etiqueta: "The edges in each zone, in eight directions" }, (g, W, H, T) => {
  g.fillStyle = T.panel2; g.fillRect(0, 0, W, H); if (!x) return; const k = W / CELDAS, m = Math.max(...x, .01); g.lineCap = "round";
  for (let i = 0; i < CELDAS; i++) for (let j = 0; j < CELDAS; j++) for (let r = 0; r < RUMBOS; r++) { const v = x[(i * CELDAS + j) * RUMBOS + r] / m; if (v < .25) continue; const u = r * Math.PI / RUMBOS + Math.PI / 2, a = Math.cos(u) * k * .42 * v, b = Math.sin(u) * k * .42 * v; g.strokeStyle = mezclar(T.panel2, T.d1, v); g.lineWidth = 1 + 2 * v; g.beginPath(); g.moveTo((j + .5) * k - a, (i + .5) * k - b); g.lineTo((j + .5) * k + a, (i + .5) * k + b); g.stroke(); }
});

// --- los gestos ---
const tabla = el("ul", { className: "tabla-gestos" }); B.append(tabla, D);
function filas() {
  tabla.replaceChildren(...gestos.map((q, i) => {
    q.barra = el("i"); q.valor = el("span", { className: "valor" }); q.cuantos = el("small"); q.mini ??= Object.assign(document.createElement("canvas"), { width: LADO * 2, height: LADO * 2 }); q.mini.setAttribute("aria-hidden", "true");
    const nombre = el("input", { type: "text", value: q.nombre, maxLength: 18, autocomplete: "off" }); nombre.setAttribute("aria-label", `Name of gesture ${i + 1}`); nombre.addEventListener("input", () => { q.nombre = nombre.value.trim() || `Gesture ${i + 1}`; q.boton.setAttribute("aria-label", `Teach ${q.nombre}`); });
    q.boton = boton("Teach", () => ensenar(i), !q.x.length); q.boton.setAttribute("aria-label", `Teach ${q.nombre}`);
    return q.fila = el("li", {}, q.mini, el("div", {}, nombre, el("span", { className: "pista-barra" }, q.barra), q.cuantos), q.valor, q.boton);
  })); cuentas();
}
const cuentas = () => gestos.forEach(q => { q.cuantos.textContent = q.x.length ? plural(q.x.length, "ejemplo", "ejemplos") : "No examples"; q.boton.classList.toggle("boton-principal", !q.x.length); });
function ensenar(i) { if (fuente === "camara" && !flujo) return L.leer("Switch the camera on first."); acabaJuego(); ensenando = { i, n: 0, t: 0 }; V.c.scrollIntoView({ block: "nearest", behavior: quieto() ? "auto" : "smooth" }); L.leer(`Watching "${gestos[i].nombre}"… Move a little meanwhile: that way it learns the gesture and not a photo.`); }
function aprender() { const e = gestos.flatMap((q, i) => q.x.map(v => [v, i])); cabeza = gestos.filter(q => q.x.length).length > 1 ? new Cabeza(e, gestos.length) : null; p = null; jugar.disabled = !gestos.slice(0, 3).every(q => q.x.length); }
function estado() {
  const faltan = gestos.filter(q => !q.x.length); if (faltan.length === gestos.length) return L.leer(fuente === "muneco" ? "Drag the puppet with the mouse or your finger until it is in a pose, and press \"Teach\" on a gesture. Twelve examples of each are enough." : "Make a gesture and press \"Teach\" in its row. It looks twelve times in a second and a half.");
  if (cabeza) { // ¿reconoce los ejemplos que acaba de ver? Si no, dos gestos son casi iguales
    const lio = gestos.findIndex((q, i) => q.x.length && q.x.reduce((s, v) => s + cabeza.probabilidades(v)[i], 0) / q.x.length < .6);
    if (lio >= 0) return L.leer(`"${gestos[lio].nombre}" is too similar to another gesture. Make a more different pose and teach it again, or forget everything and start over.`);
  }
  L.leer(faltan.length ? `Good. Now change pose and teach it "${faltan[0].nombre}".` : "It can now tell the three apart. Try moving and watch the bars. When it stops making mistakes, press \"Play\".");
}

// --- el bucle: mira, reconoce y juega ---
function mirar() {
  og.imageSmoothingEnabled = true; og.imageSmoothingQuality = "high"; escena(og, LADO * 2); const d = og.getImageData(0, 0, LADO * 2, LADO * 2).data, f = new Float32Array(LADO * LADO);
  for (let i = 0; i < LADO * 2; i++) for (let j = 0; j < LADO * 2; j++) { const o = (i * LADO * 2 + j) * 4; f[(i >> 1) * LADO + (j >> 1)] += (.299 * d[o] + .587 * d[o + 1] + .114 * d[o + 2]) / 1020; } return rasgos(f);
}
function tic(t) {
  requestAnimationFrame(tic); if (!L.figura.isConnected || !L.figura.offsetParent) { if (flujo) apagar(); return; } if (!visto || document.hidden) return; if (flujo) V.pintar();
  if (t - ultimo > 80) {
    ultimo = t; x = mirar(); VB.pintar();
    if (ensenando && t - ensenando.t > 120) { const q = gestos[ensenando.i]; ensenando.t = t; q.x.push(x); if (q.x.length > TOPE) q.x.shift(); q.mini.getContext("2d").drawImage(ojo, 0, 0); V.pintar(); cuentas(); if (++ensenando.n >= POR_VEZ) { ensenando = null; aprender(); estado(); V.pintar(); } }
    if (cabeza) { const n = cabeza.probabilidades(x); p = p ? p.map((v, i) => .5 * v + .5 * n[i]) : n; const m = Math.max(...p); gestos.forEach((q, i) => { q.barra.style.width = p[i] * 100 + "%"; q.valor.textContent = q.x.length ? pct(p[i]) : ""; q.fila.classList.toggle("gana", p[i] === m && m > .5); }); }
    else gestos.forEach(q => { q.barra.style.width = 0; q.valor.textContent = ""; });
  }
  if (juego) partida(t);
}
new IntersectionObserver(e => { visto = e.at(-1).isIntersecting; }, { rootMargin: "50px" }).observe(L.figura);

// --- el juego: el primer gesto lleva la cesta a la izquierda y el tercero, a la derecha ---
const pista = el("div", { className: "juego-gestos", hidden: true }); B.append(pista); const DURA = 40, META = 12; let record = 0;
const VJ = lienzo(pista, { proporcion: .78, maximo: 520, etiqueta: "Game: a basket catches what falls" }, (g, W, H, T) => {
  g.fillStyle = T.panel2; g.fillRect(0, 0, W, H); if (!juego) return; const l = Math.max(16, W * .04); for (const c of juego.caen) { g.save(); g.translate(c.x * W, c.y * H); g.rotate(c.y * 6 + c.x * 9); g.fillStyle = c.malo ? T.d4 : T.marcador; g.beginPath(); if (c.malo) for (let i = 0; i < 16; i++) { const r = i % 2 ? l * .45 : l * .85; g.lineTo(Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r); } else g.arc(0, 0, l * .7, 0, 7); g.closePath(); g.fill(); g.restore(); }
  g.fillStyle = T.d1; g.beginPath(); g.roundRect((juego.x - .07) * W, H * .88, .14 * W, H * .08, [2, 2, 14, 14]); g.fill(); g.fillStyle = T.tinta; g.font = "700 20px Gabarito, sans-serif"; g.textAlign = "left"; g.fillText(`${juego.puntos} of ${META}`, 14, 28); g.textAlign = "right"; g.fillText(`${Math.max(0, Math.ceil(DURA - juego.t))} s`, W - 14, 28);
});
const jugar = boton("Play", () => juego ? acabaJuego(true) : empieza()); jugar.disabled = true;
function empieza() { const R = azar(Date.now() % 1e6); juego = { x: .5, v: 0, t: 0, antes: 0, sale: 0, caen: [], puntos: 0, R }; pista.hidden = false; tabla.hidden = D.hidden = true; zona.classList.add("jugando"); jugar.textContent = "Stop playing"; zona.scrollIntoView({ block: "nearest", behavior: quieto() ? "auto" : "smooth" }); L.leer(`"${gestos[0].nombre}" and "${gestos[2].nombre}" move the basket. Catch ${META} yellow circles in ${DURA} seconds and dodge the red urchins.`); }
function partida(t) {
  const j = juego, dt = Math.min(.05, (t - (j.antes || t)) / 1000); j.antes = t; j.t += dt; const va = p ? (p[2] > .5 ? 1 : p[0] > .5 ? -1 : 0) : 0; j.v += (va * .75 - j.v) * Math.min(1, dt * 9); j.x = limitar(j.x + j.v * dt, .07, .93);
  if ((j.sale -= dt) < 0) { j.sale = 1.15 - j.t * .012; j.caen.push({ x: .08 + .84 * j.R(), y: -.05, malo: j.R() < .25 }); }
  for (const c of j.caen) { c.y += dt * (.3 + j.t * .004); if (!c.ya && c.y > .87 && c.y < .97 && Math.abs(c.x - j.x) < .085) { c.ya = true; j.puntos = Math.max(0, j.puntos + (c.malo ? -2 : 1)); } } j.caen = j.caen.filter(c => !c.ya && c.y < 1.1); if (j.t >= DURA) acabaJuego(true); VJ.pintar();
}
function acabaJuego(cuenta) { if (!juego) return; const n = juego.puntos, antes = record; record = Math.max(record, n); juego = null; jugar.textContent = "Play"; pista.hidden = true; tabla.hidden = D.hidden = false; zona.classList.remove("jugando"); if (cuenta) L.leer(`${plural(n, "punto", "puntos")}. ${n >= META ? "You did it! It understands you well." : `The goal is ${META}. If the basket did not obey you, teach it more examples of the gesture it confuses.`}${antes && n > antes ? " It is your best game." : antes ? ` Your best game: ${antes}.` : ""}`); }

// --- cámara ---
const nota = el("p", { className: "rotulo", textContent: "The image does not leave your browser and is not saved." });
const luz = boton("Switch on the camera", () => flujo ? apagar() : encender());
const de = segmentos("What it looks at", [["muneco", "A puppet"], ["camara", "My camera"]], "muneco", v => { apagar(); fuente = v; olvidar(); luz.hidden = nota.hidden = v !== "camara"; V.c.classList.toggle("ojo", v === "muneco"); V.pintar(); if (v === "camara") encender(); });
async function encender() {
  if (abriendo) return; abriendo = true; luz.disabled = true; L.leer("Your browser will ask you for permission to use the camera.");
  try { const f = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240, facingMode: "user" }, audio: false }); if (fuente !== "camara") { f.getTracks().forEach(q => q.stop()); return; } flujo = f; video.srcObject = f; await video.play(); luz.textContent = "Switch off the camera"; estado(); }
  catch (e) { apagar(); fuente = de.valor = "muneco"; luz.hidden = nota.hidden = true; V.c.classList.add("ojo"); V.pintar(); L.leer(e?.name === "NotAllowedError" ? "You have not given me permission for the camera. You can change that in the address bar, and use the puppet in the meantime." : "I can't find a camera I can use. Back to the puppet, which works just the same."); }
  finally { abriendo = false; luz.disabled = false; }
}
function apagar() { flujo?.getTracks().forEach(q => q.stop()); flujo = null; ensenando = null; video.srcObject = null; luz.textContent = "Switch on the camera"; V.pintar(); }
function olvidar() { acabaJuego(); ensenando = null; for (const q of gestos) { q.x = []; q.mini?.getContext("2d").clearRect(0, 0, 999, 999); } aprender(); filas(); estado(); }
addEventListener("pagehide", apagar);
luz.hidden = nota.hidden = true;
L.vista.prepend(de.nodo); L.controles.append(fila(jugar, luz, boton("Forget everything", olvidar)), nota);
filas(); estado(); requestAnimationFrame(tic);
