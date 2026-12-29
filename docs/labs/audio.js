// Un espectrograma calculado aquí, con sonidos fabricados o con tu micrófono.
import { lamina, lista, segmentos, boton, fila, lienzo, mezclar, azar, el, num, limitar } from "./base.js";
const FS = 16000, L = lamina("audio", "Cómo se ve un sonido");
const nota = (f, t) => Math.sin(6.2832 * f * t) + .4 * Math.sin(6.2832 * 2 * f * t) + .2 * Math.sin(6.2832 * 3 * f * t);
const SONIDOS = {
  melodia: ["Una melodía", t => { const k = Math.floor(t / .25), u = t - k * .25; return .5 * Math.min(1, u * 60) * Math.exp(-3 * u) * nota([262, 330, 392, 523, 392, 330, 294, 262][k % 8], t); }],
  juntas: ["Dos notas muy próximas", t => .35 * (Math.sin(6.2832 * 440 * t) + Math.sin(6.2832 * 466 * t))],
  silbido: ["Un silbido que sube", t => .5 * Math.sin(6.2832 * (300 * t + 425 * t * t))],
  golpes: ["Golpes secos", t => (t % .33 < .012 ? .8 : 0) * (r() * 2 - 1)],
};
let r = azar(1), onda, grabada = null, S, contexto;
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let m = 2; m <= n; m *= 2) for (let k = 0; k < m / 2; k++) { const a = -6.283185307 * k / m, c = Math.cos(a), s = Math.sin(a); for (let i = k; i < n; i += m) { const j = i + m / 2, x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } }
}
// Las dos notas distan 26 Hz: para verlas hay que acercarse.
const eje = () => cual.valor === "juntas" ? [300, 600] : [0, 2000];
const V = lienzo(L.vista, { proporcion: .52, etiqueta: "Espectrograma: el tiempo en horizontal, la frecuencia en vertical y la intensidad en color" }, (g, W, H, T) => {
  const alto = H * .2, y0 = alto + 12, h = H - y0 - 26, x0 = 68, w = W - x0;
  g.strokeStyle = T.d1; g.lineWidth = 1; g.beginPath(); for (let x = 0; x < w; x++) { let a = 0, b = 0; for (let i = Math.floor(x / w * onda.length); i < (x + 1) / w * onda.length; i += 3) { a = Math.min(a, onda[i]); b = Math.max(b, onda[i]); } g.moveTo(x0 + x, alto / 2 - b * alto / 2); g.lineTo(x0 + x, alto / 2 - a * alto / 2 + .5); } g.stroke();
  const tonos = Array.from({ length: 33 }, (_, i) => mezclar(T.fondo, T.d2, i / 32)), px = 2, [f0, f1] = eje(), franja = f => f * S.n / FS;
  for (let x = 0; x < w; x += px) { const c = S.cols[Math.min(S.cols.length - 1, Math.floor(x / w * S.cols.length))]; for (let y = 0; y < h; y += px) { const hz = v => f0 + (1 - v / h) * (f1 - f0), a = Math.round(franja(hz(y + px))), b = Math.max(a, Math.ceil(franja(hz(y))) - 1); let m = 0; for (let k = a; k <= b; k++) m = Math.max(m, c[k] ?? 0); g.fillStyle = tonos[Math.round(32 * limitar(1 + Math.log10(m / S.max + 1e-9) / 2.6, 0, 1))]; g.fillRect(x0 + x, y0 + y, px + .5, px + .5); } }
  g.fillStyle = T.suave; g.font = "500 13px 'Spline Sans Mono', monospace"; g.textAlign = "right"; for (let i = 0; i <= 4; i++) { const f = f0 + (f1 - f0) * i / 4; g.fillText(f + " Hz", x0 - 6, limitar(y0 + (1 - i / 4) * h + 4, y0 + 10, H - 24)); }
  g.textAlign = "left"; g.fillText("0 s", x0, H - 6); g.textAlign = "right"; g.fillText(num(onda.length / FS, 1) + " s", W, H - 6);
});
const cual = lista("Sonido", Object.entries(SONIDOS).map(([k, v]) => [k, v[0]]), cargar);
const ventana = segmentos("Trozo analizado", [["256", "16 ms"], ["1024", "64 ms"], ["4096", "256 ms"]], "1024", calcular);
function cargar() { r = azar(1); onda = cual.valor === "voz" ? grabada : Float32Array.from({ length: FS * 2 }, (_, i) => SONIDOS[cual.valor][1](i / FS)); calcular(); }
function calcular() {
  const n = +ventana.valor, bins = Math.round(2000 / FS * n), cols = [], salto = Math.max(64, n >> 3); let max = 0;
  const hann = Float64Array.from({ length: n }, (_, i) => .5 - .5 * Math.cos(6.2832 * i / n));
  for (let s = -n / 2; s < onda.length - n / 2; s += salto) { const re = Float64Array.from(hann, (w, i) => w * (onda[s + i] ?? 0)), im = new Float64Array(n); fft(re, im); const c = new Float32Array(bins); for (let k = 0; k < bins; k++) { c[k] = re[k] ** 2 + im[k] ** 2; if (c[k] > max) max = c[k]; } cols.push(c); }
  S = { cols, n, max: max || 1 };
  const hz = FS / n, frase = { melodia: "Cada nota deja varias rayas: la de abajo es su tono y las demás son sus armónicos.", juntas: hz < 13 ? "Ahora sí se separan las dos notas, a 440 y 466 Hz." : "Las dos notas, a 440 y 466 Hz, salen pegadas: con este trozo no se distinguen.", silbido: "La raya sube con el tono.", golpes: n > 2000 ? "Los golpes duran 12 ms y aquí salen corridos: ya no se sabe cuándo fue cada uno." : "Un golpe seco tiene de todas las frecuencias a la vez: por eso es una raya vertical.", voz: "Las rayas paralelas son las vocales. Las manchas sin forma, consonantes como la s." }[cual.valor];
  L.leer(`Con trozos de ${num(n / FS * 1000, 0)} ms se distinguen tonos separados por unos ${num(2 * hz, 0)} Hz. ${frase}`); V.pintar();
}
const estado = boton("Usar mi micrófono", async () => {
  try {
    const flujo = await navigator.mediaDevices.getUserMedia({ audio: true }); contexto ??= new AudioContext(); await contexto.resume();
    const rec = new MediaRecorder(flujo), partes = []; rec.ondataavailable = e => partes.push(e.data);
    rec.onstop = async () => {
      flujo.getTracks().forEach(p => p.stop());
      const a = await contexto.decodeAudioData(await new Blob(partes).arrayBuffer()), x = a.getChannelData(0), k = a.sampleRate / FS;
      const g = Float32Array.from({ length: Math.min(FS * 3, Math.floor(x.length / k)) }, (_, i) => { let s = 0, m = 0; for (let j = Math.floor(i * k); j < (i + 1) * k; j++, m++) s += x[j] ?? 0; return s / m; });
      const pico = g.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-4); grabada = g.map(v => v / pico * .9);
      if (![...cual.entrada.options].some(o => o.value === "voz")) cual.entrada.append(el("option", { value: "voz", textContent: "Tu grabación" }));
      cual.valor = "voz"; estado.disabled = false; estado.textContent = "Grabar otra vez"; cargar();
    };
    estado.disabled = true; estado.textContent = "Grabando 3 segundos…"; rec.start(); setTimeout(() => rec.stop(), 3000);
  } catch { L.leer("No se ha podido usar el micrófono. Revisa el permiso del navegador, o sigue con los sonidos de la lista."); }
});
const oir = boton("Escuchar", async () => { contexto ??= new AudioContext(); await contexto.resume(); const b = contexto.createBuffer(1, onda.length, FS); b.copyToChannel(onda, 0); const s = contexto.createBufferSource(), v = contexto.createGain(); v.gain.value = .4; s.buffer = b; s.connect(v).connect(contexto.destination); s.start(); }, true);
L.controles.append(cual.nodo, el("div", { className: "control" }, "Trozo analizado", ventana.nodo), fila(oir, estado), el("p", { className: "ancho-total", style: "margin:0;font-size:1rem", textContent: "La grabación no sale de tu navegador." }));
cargar();
