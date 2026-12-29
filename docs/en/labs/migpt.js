// Entrena un GPT desde cero con el texto que elijas, en un hilo aparte de tu navegador.
import { lamina, segmentos, rango, boton, fila, lienzo, elegirArchivo, leerTexto, soltarEn, el, num, miles, leyenda, limitar } from "./base.js";
const L = lamina("migpt", "Entrena un GPT con tu texto");
const papel = el("p", { className: "papel-gpt" }), rotulo = el("p", { className: "rotulo", textContent: "Lo que escribe" });
let obrero, historia = [], info = null, viendo = -1, estado = "nada"; // nada, cargando, entrena, pausa, fin
const duda = s => Math.exp(s), textoDuda = s => num(duda(s), duda(s) < 10 ? 1 : 0);
const V = lienzo(L.vista, { proporcion: innerWidth < 640 ? .6 : .3, maximo: 860, etiqueta: "Entre cuántas letras duda el modelo según pasan los segundos" }, (g, W, H, T) => {
  const fin = Math.max(20, historia.at(-1)?.segundos ?? 0) * 1.06, sube = 80, baja = Math.min(2.5, Math.max(1, .85 * Math.min(...historia.map(h => duda(h.sorpresa))))), X = s => 40 + s / fin * (W - 52), Y = p => 10 + (Math.log(sube) - p) / Math.log(sube / baja) * (H - 38);
  g.font = "500 13px Gabarito, sans-serif"; g.lineWidth = 1; g.strokeStyle = T.linea; g.fillStyle = T.suave;
  for (const n of [64, 32, 16, 8, 4, 2].filter(n => n > baja)) { const y = Y(Math.log(n)); g.textAlign = "right"; g.fillText(n, 32, y + 4); g.beginPath(); g.moveTo(40, y); g.lineTo(W - 12, y); g.stroke(); }
  const paso = [5, 10, 20, 60].find(p => fin / p <= 7) ?? 60; g.textAlign = "center"; for (let s = 0; s <= fin; s += paso) g.fillText(s + " s", X(s), H - 6);
  if (info) for (const [v, t, dy] of [[info.uno, "Contar parejas de letras", -6], [info.dos, "Contar tríos de letras", 15]]) { g.setLineDash([6, 5]); g.lineWidth = 2; g.strokeStyle = T.d3; g.beginPath(); g.moveTo(40, Y(v)); g.lineTo(W - 12, Y(v)); g.stroke(); g.setLineDash([]); g.fillStyle = T.tinta; g.textAlign = "right"; g.fillText(t, W - 14, Y(v) + dy); }
  if (!historia.length) return;
  g.strokeStyle = T.d1; g.lineWidth = 3.5; g.lineJoin = "round"; g.beginPath(); historia.forEach(h => g.lineTo(X(h.segundos), Y(h.sorpresa))); g.stroke();
  const h = historia.at(viendo); g.beginPath(); g.arc(X(h.segundos), Y(h.sorpresa), 6.5, 0, 7); g.fillStyle = T.marcador; g.fill(); g.lineWidth = 2; g.strokeStyle = T.tinta; g.stroke();
});
L.vista.prepend(rotulo, papel, el("p", { className: "rotulo", textContent: "Entre cuántas letras duda" }));
L.vista.append(el("div", { className: "detalle" }, leyenda([[1, "Tu GPT, con texto que no ha visto"], [3, "Rivales que solo cuentan"]])));

const propio = el("textarea", { rows: 6, spellcheck: false, placeholder: "Pega aquí un texto largo: tus diarios, letras de canciones, un libro…" });
const abrir = async ([f]) => { if (estado !== "nada") soltar(); propio.value = (await leerTexto(f)).slice(0, 2e6); fuente.valor = "mio"; mio.hidden = false; principio.value = ""; tamano(); }; soltarEn(L.figura, abrir);
const mio = el("div", { className: "control ancho-total apilado", hidden: true }, el("label", {}, "Tu texto", propio), fila(elegirArchivo("Abrir un archivo de texto", { accept: ".txt,.md,.csv,.py,.js,text/*" }, abrir)));
propio.addEventListener("input", () => tamano());
function tamano() { const n = propio.value.length; L.leer(n < 3000 ? `Tienes ${miles(n)} letras. Hacen falta al menos 3.000, y a partir de 50.000 sale mucho mejor.` : `${miles(n)} letras. ${n < 50000 ? "Es poco: vigila si copia frases enteras." : "Buen tamaño."} Pulsa «Entrenar». Nada de esto sale de tu navegador.`); }
const FUENTES = { quijote: ["El Quijote", "Don Quijote", "En un lugar "], codigo: ["Código de este curso", "código Python", "def "], mio: ["Un texto mío", "tu texto", ""] };
const fuente = segmentos("Con qué aprende", Object.entries(FUENTES).map(([k, v]) => [k, v[0]]), "quijote", v => { soltar(); mio.hidden = v !== "mio"; principio.value = FUENTES[v][2]; if (v === "mio") { tamano(); propio.focus(); } });
const principio = el("input", { type: "text", value: FUENTES.quijote[2], maxLength: 60, spellcheck: false, autocomplete: "off" });
let espera; principio.addEventListener("input", () => { clearTimeout(espera); espera = setTimeout(ajustes, 250); });
const T = rango("Temperatura", { min: .2, max: 1.4, paso: .1, valor: .7, formato: x => num(x, 1) }, () => { clearTimeout(espera); espera = setTimeout(ajustes, 120); });
const atras = rango("Volver a mirar", { min: 0, max: 1, valor: 1, formato: i => historia[i] ? `segundo ${Math.round(historia[i].segundos)}` : "" }, i => { viendo = i === historia.length - 1 ? -1 : i; pintar(); });
const b = boton("Entrenar", pulsar, true), otra = boton("Que escriba otra cosa", () => ajustes(true)), cero = boton("Empezar de cero", () => soltar());
L.controles.append(el("div", { className: "control ancho-total" }, "Con qué aprende", fuente.nodo), mio, el("label", { className: "control" }, "Empieza por", principio), el("div", { className: "detalle" }, T.nodo), atras.nodo, fila(b, otra, cero));

function ajustes() { if (!obrero || !historia.length) return; viendo = -1; obrero.postMessage({ tipo: estado === "entrena" ? "ajuste" : "escribir", frase: principio.value, temperatura: T.valor }); }
function soltar() { obrero?.terminate(); obrero = null; historia = []; info = null; viendo = -1; estado = "nada"; papel.textContent = "Aún no ha leído nada. Al principio pondrá letras al azar."; pintar(); }
async function pulsar() {
  if (estado === "entrena") { obrero.postMessage({ tipo: "parar" }); estado = "pausa"; return pintar(); }
  if (estado === "pausa") { estado = "entrena"; viendo = -1; obrero.postMessage({ tipo: "seguir" }); return pintar(); }
  if (estado !== "nada") return;
  const cual = fuente.valor; let texto = propio.value;
  if (cual === "mio" && texto.length < 3000) return tamano();
  estado = "cargando"; pintar(); L.leer("Preparando el texto…");
  try {
    if (cual !== "mio") texto = await fetch(new URL(`../../datos/texto-${cual}.txt`, import.meta.url)).then(r => { if (!r.ok) throw r; return r.text(); });
    if (estado !== "cargando") return;
    const w = obrero = new Worker(new URL("../js/gpt-taller.js", import.meta.url), { type: "module" });
    w.onerror = () => { if (obrero === w) { soltar(); L.leer("Tu navegador no puede entrenar aquí. El programa de Python hace lo mismo en tu ordenador."); } };
    w.onmessage = ({ data: m }) => {
      if (obrero !== w) return;
      if (m.tipo === "vivo") return w.postMessage({ tipo: "empezar", texto: texto.replace(/\r\n/g, "\n"), frase: principio.value, temperatura: T.valor });
      if (m.tipo === "listo") { info = m; estado = "entrena"; return pintar(); }
      if (m.suelta) historia[historia.length - 1] = { ...historia.at(-1), texto: m.texto, copiado: m.copiado }; else historia.push(m);
      if (m.fin) estado = "fin"; pintar();
    };
  } catch { soltar(); L.leer("No he podido leer el texto. Prueba a pegar uno tuyo."); }
}
function pintar() {
  b.textContent = { nada: "Entrenar", cargando: "Preparando…", entrena: "Pausa", pausa: "Seguir entrenando", fin: "Terminado" }[estado]; b.disabled = estado === "cargando" || estado === "fin";
  otra.disabled = !historia.length || estado === "entrena"; cero.disabled = estado === "nada"; atras.nodo.hidden = historia.length < 3;
  atras.entrada.max = Math.max(1, historia.length - 1); if (viendo < 0) atras.valor = historia.length - 1; V.pintar();
  if (!historia.length) return estado === "nada" && fuente.valor !== "mio" ? L.leer(`Pulsa «Entrenar». Un modelo de 60.000 números empezará de cero con ${FUENTES[fuente.valor][1]}, y verás cómo pasa de letras al azar a palabras.`) : 0;
  const h = historia.at(viendo), n = limitar(principio.value.length, 0, 60); papel.replaceChildren(...h.texto.startsWith(principio.value) ? [el("b", { textContent: h.texto.slice(0, n) }), h.texto.slice(n)] : [h.texto]);
  const gana = h.sorpresa < info.dos ? "Ya gana a los dos rivales que solo cuentan." : h.sorpresa < info.uno ? "Ya gana a contar parejas de letras. Le falta el siguiente rival." : "Contar qué letra va detrás de cuál aún le gana.";
  L.leer(`${viendo < 0 ? "" : "Estás mirando atrás. "}${h.paso ? `Tras ${miles(h.paso)} pasos` : "Sin entrenar"}, duda entre ${textoDuda(h.sorpresa)} letras cada vez. ${h.paso ? gana : "Son casi todas las que conoce."}${h.copiado.length > 24 ? ` Copia tal cual «${h.copiado.replace(/\s+/g, " ")}».` : ""}`);
}
soltar();
document.addEventListener("visibilitychange", () => { if (document.hidden && estado === "entrena") pulsar(); }); // no gasta batería a escondidas
new ResizeObserver(([e]) => { if (!e.contentRect.width && estado === "entrena") pulsar(); }).observe(L.figura); // tampoco al cambiar de pestaña en la portada
