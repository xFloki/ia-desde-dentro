// Un GPT que ha leído mil danzas compone una melodía nota a nota, la toca, y sigue la que tú empieces.
import { lamina, segmentos, rango, boton, fila, lienzo, azar, el, num, pct, mezclar, leyenda, limitar } from "./base.js";
import { abrirGPT, softmax } from "../js/leer-gpt.js";
const L = lamina("componer", "Compose a melody, or carry on with yours");
const M = await abrirGPT("musica"), { fichas } = M.ficha, SITIO = new Map(fichas.map((f, i) => [f, i])), LETRA = [...M.letras];
const DURAN = { "6/8": 36, "4/4": 48, "3/4": 36 }, NEGRAS = { "6/8": 165, "4/4": 165, "3/4": 135 }, NOTAS = "C C♯ D E♭ E F F♯ G A♭ A B♭ B".split(" "), BAJA = 60, ALTA = 88, NEGRA = new Set([1, 3, 6, 8, 10]);
let pieza, notas, acordes, barras, fin, R, semilla = 3, audio, salida, corre = 0, toca = -1, cuando = 0, previo = 0, graba = false, pulsada = null, ultima = null, acabada = false;
const altura = f => f.split(":")[0], acorde = f => f.match(/^(1[01]|\d)(m|7)?$/);
function nueva(compas) { pieza = [compas]; notas = []; acordes = []; barras = [0]; fin = 0; toca = -1; acabada = false; }

nueva("6/8");
function poner(f, mia = false, p = null) {
  pieza.push(f); if (f === "fin") { acabada = true; return; } if (f === "|") { if (barras.at(-1) !== fin) barras.push(fin); return; }
  if (f.includes(":")) { const d = +f.split(":")[1]; notas.push({ t: fin, d, a: altura(f) === "r" ? null : +altura(f), mia, p }); fin += d; } else if (acorde(f)) acordes.push({ t: fin, f });
}
// Una ficha más: puede ser una nota, un acorde, una barra o el final.
// La regla del compás, escrita a mano: no deja que una nota se pase ni que la barra llegue antes de tiempo.
function cabe(f) {
  if (regla.valor === "no" || barras.length < 2) return true; const quedan = DURAN[pieza[0]] - (fin - barras.at(-1)), ultima = pieza.at(-1);
  if (f.includes(":")) return +f.split(":")[1] <= quedan; if (f === "|") return quedan <= 0 && ultima !== "|"; if (f === "fin") return quedan <= 0 || ultima === "|"; return true;
}
function componer() {
  const p = softmax(M.lectura(pieza.map(f => LETRA[SITIO.get(f)]).join("")).logits.map(v => v / T.valor)), tope = Math.max(...p) * .03; let s = 0; for (let i = 0; i < p.length; i++) { if (p[i] < tope || fichas[i].includes("/") || fichas[i] === "fin" && barras.length < 9 || !cabe(fichas[i])) p[i] = 0; // no acaba antes de ocho compases
    s += p[i]; }
  if (pieza.length > 420) return poner("fin"); let u = R() * s, i = 0; while ((u -= p[i]) > 0 && i < p.length - 1) i++;
  const teclas = {}; p.forEach((v, k) => { if (v && fichas[k].includes(":")) { const a = altura(fichas[k]); teclas[a] = (teclas[a] ?? 0) + v / s; } }); poner(fichas[i], false, teclas);
}

// --- sonido ---
function encender() { if (!audio) { audio = new AudioContext(); salida = mesa(audio); } return audio.resume(); }
function mesa(c) { const g = c.createGain(), k = c.createDynamicsCompressor(); g.gain.value = .5; g.connect(k).connect(c.destination); return g; }
function suena(c, donde, t, a, d, fuerza, forma = "triangle") {
  const f = 440 * 2 ** ((a - 69) / 12), g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(fuerza, t + .012); g.gain.setTargetAtTime(fuerza * .35, t + .012, .22); g.gain.setTargetAtTime(0, t + Math.max(.05, d * .92), .06); g.connect(donde);
  for (const [k, v, tipo] of [[1, 1, forma], [2, .18, "sine"]]) { const o = c.createOscillator(), h = c.createGain(); o.type = tipo; o.frequency.value = f * k; h.gain.value = v; o.connect(h).connect(g); o.start(t); o.stop(t + d + .5); }
}
function rasguea(c, donde, t, f, d) { const [, r, q] = acorde(f), raiz = 48 + (+r + 5) % 12 - 5; suena(c, donde, t, raiz - 12, d, .2); for (const k of q === "m" ? [0, 3, 7] : q ? [0, 4, 10] : [0, 4, 7]) suena(c, donde, t + .015 * k / 3, raiz + 12 + k, d * .8, .06, "sine"); }
const tick = () => 60 / NEGRAS[pieza[0]] / 12 / ritmo.valor;
function sonar(c, donde, t, n, s) { if (n.a !== null) suena(c, donde, t, n.a, n.d * s, .3); for (const x of acordes) if (x.t >= n.t && x.t < n.t + n.d) rasguea(c, donde, t + (x.t - n.t) * s, x.f, DURAN[pieza[0]] / 2 * s); }

// --- tocar: siempre compone unas notas por delante de lo que suena ---
async function tocar() {
  parar(); await encender(); if (acabada && toca >= notas.length - 1) toca = -1; corre = 1; ya.textContent = "Stop"; cuando = audio.currentTime + .15; previo = toca; const yo = corre = Math.random();
  const tic = () => {
    if (corre !== yo) return; if (!L.figura.isConnected || !L.figura.offsetParent) return parar();
    for (let k = 0; k < 6 && !acabada && notas.length < previo + 14; k++) componer();
    while (previo + 1 < notas.length && cuando < audio.currentTime + .35 && (acabada || previo + 3 < notas.length)) { const n = notas[++previo]; if (cuando < audio.currentTime) cuando = audio.currentTime + .02; n.suena = cuando; n.s = tick(); sonar(audio, salida, cuando, n, n.s); cuando += n.d * n.s; }
    while (toca + 1 <= previo && notas[toca + 1].suena <= audio.currentTime) { toca++; contar(); }
    V.pintar(); P.pintar(); if (acabada && previo >= notas.length - 1 && audio.currentTime > cuando + .3) { parar(); return L.leer(`Here it decided to finish: ${notas.length} notes in ${barras.length - 1} bars. Nobody has explained to it what a bar, a chord or an ending is.`); } setTimeout(tic, 25);
  }; tic();
}
function parar() { const sonaba = corre; corre = 0; ya.textContent = notas.length && toca >= 0 && !(acabada && toca >= notas.length - 1) ? "Continue" : "Play"; if (sonaba && salida) { salida.gain.setTargetAtTime(0, audio.currentTime, .03); salida = mesa(audio); } for (const n of notas) if (audio && n.suena > audio.currentTime) n.suena = null; previo = toca; V.pintar(); P.pintar(); bajar.disabled = !notas.length; }
function contar() {
  const n = notas[toca]; if (n.mia) return L.leer("You played this. Let's see how it goes on."); if (!n.p) return; const o = Object.entries(n.p).sort((a, b) => b[1] - a[1]).slice(0, 3).filter(x => x[0] !== "r");
  if (toca % 4 === 0) L.leer(`Note ${toca + 1}. It was hesitating between ${o.map(([a, v]) => `${NOTAS[a % 12]} (${pct(v)})`).join(", ").replace(/, ([^,]*)$/, " and $1")}. You can see it on the keys.`);
}

// --- lo que se ve ---
const ahora = () => { if (toca < 0) return 0; const n = notas[toca]; return n.t + (corre && n.suena ? limitar((audio.currentTime - n.suena) / n.s, 0, n.d) : 0); };
const V = lienzo(L.vista, { proporcion: innerWidth < 640 ? .62 : .32, maximo: 900, etiqueta: "The melody: each note is a bar, higher up the higher its pitch" }, (g, W, H, T) => {
  g.fillStyle = T.panel2; g.fillRect(0, 0, W, H); const pie = 34, k = W / (W < 500 ? 120 : 230), t0 = Math.max(0, ahora() - W / k * .4), X = t => (t - t0) * k + 10, h = (H - pie - 12) / (ALTA - BAJA + 1), Y = a => 6 + (ALTA - limitar(a, BAJA, ALTA)) * h;
  g.strokeStyle = T.linea; g.lineWidth = 1.5; for (const b of barras) if (X(b) > 0 && X(b) < W) { g.beginPath(); g.moveTo(X(b) - 2, 6); g.lineTo(X(b) - 2, H - pie); g.stroke(); }
  notas.forEach((n, i) => { const x = X(n.t); if (n.a === null || x > W || x + n.d * k < 0) return; g.fillStyle = i === toca ? T.marcador : n.mia ? T.d4 : i > toca ? mezclar(T.panel2, T.d1, .45) : T.d1; g.beginPath(); g.roundRect(x, Y(n.a), Math.max(3, n.d * k - 3), Math.max(6, h * 1.5), 3); g.fill(); if (i === toca) { g.strokeStyle = T.tinta; g.lineWidth = 1.5; g.stroke(); } });
  g.fillStyle = T.tinta; g.font = "600 15px Gabarito, sans-serif"; g.textAlign = "left"; let hasta = -99; for (const a of acordes) { const x = X(a.t), [, r, q] = acorde(a.f), n = NOTAS[r] + (q ?? ""); if (x > W || x < hasta) continue; g.fillText(n, x, H - 11); hasta = x + g.measureText(n).width + 8; }
  if (!notas.length) { g.fillStyle = T.suave; g.textAlign = "center"; g.font = "600 17px Gabarito, sans-serif"; g.fillText(graba ? "Play some notes on the piano" : "The melody will appear here", W / 2, H / 2 - 10); }
});
const TECLAS = "awsedftgyhujkolpñ", todas = []; for (let a = BAJA; a <= ALTA; a++) if (!NEGRA.has(a % 12)) todas.push(a);
// Para tocar con el dedo, en móvil se quedan solo las diez teclas de arriba, que así son el doble de anchas.
const teclado = () => graba && P.c.clientWidth < 500 ? todas.filter(a => a >= BAJA + 12) : todas;
const P = lienzo(L.vista, { proporcion: innerWidth < 640 ? .3 : .13, maximo: 900, etiqueta: "Piano. On the computer keyboard, the A row plays the white keys and the W row the black ones." }, (g, W, H, T) => {
  const blancas = teclado(), l = W / blancas.length, p = toca >= 0 ? notas[toca]?.p : null, suena = pulsada ?? (corre && toca >= 0 ? notas[toca].a : null), m = p ? Math.max(...Object.values(p)) : 1;
  const tinta = (a, base) => a === suena ? T.marcador : p?.[a] ? mezclar(base, T.d1, .15 + .75 * p[a] / m) : base;
  blancas.forEach((a, i) => { g.fillStyle = tinta(a, "#ffffff"); g.fillRect(i * l + 1, 0, l - 2, H); if (a % 12 === 0) { g.fillStyle = "#3a4668"; g.font = "600 12px Gabarito, sans-serif"; g.textAlign = "center"; g.fillText("C", i * l + l / 2, H - 6); } });
  blancas.forEach((a, i) => { if (a < ALTA && NEGRA.has((a + 1) % 12)) { g.fillStyle = tinta(a + 1, "#1b2340"); g.fillRect((i + 1) * l - l * .3, 0, l * .6, H * .6); } });
});
P.c.classList.add("piano"); P.c.tabIndex = 0; P.c.setAttribute("role", "application");
const tecla = ([x, y]) => { const blancas = teclado(), l = 1 / blancas.length, i = Math.min(blancas.length - 1, Math.floor(x / l)); if (y < .6) for (const j of [i - 1, i]) if (blancas[j] !== undefined && blancas[j] < ALTA && NEGRA.has((blancas[j] + 1) % 12) && Math.abs(x - (j + 1) * l) < l * .3) return blancas[j] + 1; return blancas[i]; };
async function pulsar(a) {
  await encender(); if (corre) parar(); pulsada = a; suena(audio, salida, audio.currentTime, a, .5, .3); P.pintar();
  if (graba) { const t = audio.currentTime; if (ultima && notas.length) ajustar((t - ultima) / tick()); ultima = t; let f = `${a}:12`; if (!SITIO.has(f)) f = fichas.find(x => x.startsWith(a + ":")) ?? f; if (SITIO.has(f)) { poner(f, true); toca = notas.length - 1; compasear(); } V.pintar(); L.leer(`${notas.length === 1 ? "One note" : `${notas.length} notes`}. When you have five or six, press "Let it carry on".`); listo(); }
}
// La nota anterior dura lo que has tardado en tocar la siguiente, redondeado a corcheas.
function ajustar(d) { const n = notas.at(-1), dura = [6, 12, 18, 24].reduce((a, b) => Math.abs(b - d) < Math.abs(a - d) ? b : a), f = `${n.a}:${dura}`; if (SITIO.has(f)) { const i = pieza.findLastIndex(x => x.includes(":")); pieza[i] = f; fin += dura - n.d; n.d = dura; if (pieza.at(-1) === "|") { pieza.pop(); barras.pop(); compasear(); } else compasear(); } }
function compasear() { if (fin - barras.at(-1) >= DURAN[pieza[0]]) poner("|"); }
P.c.addEventListener("pointerdown", e => { e.preventDefault(); P.c.focus({ preventScroll: true }); pulsar(tecla(P.punto(e))); }); for (const n of ["pointerup", "pointercancel", "pointerleave"]) P.c.addEventListener(n, () => { pulsada = null; P.pintar(); });
P.c.addEventListener("keydown", e => { const i = TECLAS.indexOf(e.key.toLowerCase()); if (i < 0 || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); pulsar(BAJA + 12 + i); }); P.c.addEventListener("keyup", () => { pulsada = null; P.pintar(); });

// --- mandos ---
const cual = segmentos("What to compose", [["6/8", "A jig"], ["4/4", "A dance"], ["3/4", "A waltz"]], "6/8", () => { otra(); });
const ya = boton("Play", () => corre ? parar() : (dejar(), tocar()), true), mia = boton("I'll start", () => graba ? (dejar(), notas.length ? (toca = -1, tocar()) : otra()) : empezarYo());
const bajar = boton("Download the audio", guardar);
const T = rango("Daring", { min: .3, max: 1.5, paso: .1, valor: .9, formato: x => num(x, 1), ayuda: "Low: it repeats itself. High: it gets lost." }), regla = segmentos("Counting the bars", [["si", "With a rule"], ["no", "Let it count"]], "si", () => otra()), ritmo = rango("Speed", { min: .5, max: 1.4, paso: .1, valor: 1, formato: x => "×" + num(x, 1) });
L.controles.append(el("div", { className: "control ancho-total" }, "What to compose", cual.nodo), fila(ya, boton("A different one", () => { otra(); tocar(); }), mia, bajar), el("div", { className: "detalle" }, T.nodo), el("div", { className: "detalle" }, ritmo.nodo), el("div", { className: "control detalle" }, "Counting the bars", regla.nodo));
L.vista.append(el("div", { className: "detalle" }, leyenda([[1, "From the GPT, and on the keys, what it hesitated over"], [4, "Yours"], ["marcador", "Playing now"]])));
const listo = () => { mia.disabled = graba && notas.length < 3; };
function dejar() { graba = false; ultima = null; mia.textContent = "I'll start"; mia.disabled = false; mia.classList.remove("boton-principal"); }
function empezarYo() { parar(); nueva(cual.valor); R = azar(++semilla); graba = true; ultima = null; mia.textContent = "Let it carry on"; mia.classList.add("boton-principal"); listo(); ya.textContent = "Play"; V.pintar(); P.pintar(); L.leer("Play the beginning on the piano, with the mouse, your finger or the keys from A onwards. The rhythm you play counts."); P.c.focus({ preventScroll: true }); }
function otra() { parar(); dejar(); nueva(cual.valor); R = azar(++semilla); ya.textContent = "Play"; bajar.disabled = true; V.pintar(); P.pintar(); L.leer("Press \"Play\" and it will compose a new melody as it sounds. Everything is computed here, note by note."); }
async function guardar() {
  parar(); L.leer("Composing to the end and preparing the file…"); await new Promise(r => setTimeout(r, 40)); for (let i = 0; i < 450 && !acabada; i++) componer(); const s = tick(), hz = 32000, c = new OfflineAudioContext(1, Math.ceil((fin * s + 2) * hz), hz), m = mesa(c); for (const n of notas) sonar(c, m, .1 + n.t * s, n, s); const x = (await c.startRendering()).getChannelData(0), b = new DataView(new ArrayBuffer(44 + x.length * 2)), txt = (o, t) => [...t].forEach((l, i) => b.setUint8(o + i, l.charCodeAt(0)));
  txt(0, "RIFF"); b.setUint32(4, 36 + x.length * 2, true); txt(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, hz, true); b.setUint32(28, hz * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); txt(36, "data"); b.setUint32(40, x.length * 2, true); x.forEach((v, i) => b.setInt16(44 + i * 2, limitar(v, -1, 1) * 32000, true));
  const a = el("a", { download: "melodia.wav", href: URL.createObjectURL(new Blob([b], { type: "audio/wav" })) }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); V.pintar(); L.leer("Saved in full in melodia.wav, up to where it decided to finish.");
}
otra();
