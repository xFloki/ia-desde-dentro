// Escribe y adivina el idioma mientras escribes. Si falla, se lo enseñas y aprende al momento.
import { lamina, boton, fila, lienzo, el, pct, lista } from "./base.js";
import { Clasificador, trozos } from "../js/idiomas.js";
const L = lamina("idiomas", "Type and it guesses the language");
const nombres = {"español": "Spanish", "gallego": "Galician", "portugués": "Portuguese", "catalán": "Catalan", "euskera": "Basque", "francés": "French", "italiano": "Italian", "rumano": "Romanian", "latín": "Latin", "inglés": "English", "alemán": "German", "neerlandés": "Dutch", "sueco": "Swedish", "polaco": "Polish", "finés": "Finnish", "turco": "Turkish", "esperanto": "Esperanto"};
const cuentas = Object.fromEntries(Object.entries(await (await fetch(new URL("../../datos/idiomas.json", import.meta.url))).json()).map(([k, v]) => [nombres[k] ?? k, v]));
let modelo = new Clasificador(cuentas), orden = [], enseñadas = 0;
const EJEMPLOS = ["Bon dia, com estàs?", "Kaixo, zer moduz?", "Where is the train station?", "Hyvää huomenta"], FALLA = ["Quiero un café con leche", "Ola, que tal estás?"];
let elegido = false;
const escribe = el("textarea", { className: "correo-inyeccion texto-idiomas", rows: 3, value: "Me gusta mucho el chocolate" });
escribe.setAttribute("aria-label", "Type a sentence in any language");
escribe.addEventListener("input", () => pintar());
const V = lienzo(L.vista, { proporcion: innerWidth < 640 ? .62 : .3, etiqueta: "The five most likely languages for what you have typed" }, (g, W, H, T) => {
  const top = orden.slice(0, 5), alto = H / 5, x0 = Math.min(130, Math.max(90, W * .3));
  g.font = "600 15px Gabarito, sans-serif"; g.textBaseline = "middle";
  top.forEach(([i, p], k) => { const y = k * alto + alto / 2; g.fillStyle = T.tinta; g.textAlign = "right"; g.fillText(i, x0 - 10, y);
    g.fillStyle = T.panel2; g.fillRect(x0, y - alto * .3, W - x0 - 60, alto * .6); g.fillStyle = k ? T.fuerte : T.marcador; g.fillRect(x0, y - alto * .3, Math.max(2, (W - x0 - 60) * p), alto * .6);
    g.fillStyle = T.tinta; g.textAlign = "left"; g.fillText(pct(p), W - 52, y); });
});
const pistas = el("p", { className: "pistas-idiomas" });
L.vista.prepend(escribe); L.vista.append(pistas);
const era = lista("If it is wrong, which language was it?", Object.keys(cuentas).map(i => [i, i]), () => { elegido = true; });
const ensena = boton("Teach it this sentence", () => { const t = escribe.value, idioma = era.valor; if (!trozos(t).length) return; const antes = orden[0][0]; modelo.aprender(t, idioma); enseñadas++; elegido = false; pintar(); L.leer(orden[0][0] === idioma ? `Learned. Now it says ${idioma}${antes === idioma ? ", as before, but more certain" : ""}. You have taught it ${enseñadas} ${enseñadas === 1 ? "sentence" : "sentences"}. It has added its pieces to the counts, and nothing else: with other similar sentences it hardly improves, because a few sentences weigh little next to a whole text.` : `It has added the pieces, but it still thinks it is ${orden[0][0]}. Teach it another sentence in ${idioma}.`); });
const deshacer = boton("Forget what I taught it", () => { modelo = new Clasificador(cuentas); enseñadas = 0; pintar(); });
L.controles.append(el("div", { className: "ancho-total" }, el("span", { className: "etiqueta-ejemplos", textContent: "Try: " }), ...EJEMPLOS.map(t => boton(t, () => { escribe.value = t; elegido = false; pintar(); })), el("span", { className: "etiqueta-ejemplos", textContent: "It gets these wrong: " }), ...FALLA.map(t => boton(t, () => { escribe.value = t; elegido = false; pintar(); }))), era.nodo, fila(ensena, deshacer));
function pintar() {
  const t = escribe.value; orden = modelo.puntuar(t); V.pintar();
  const n = trozos(t).length;
  if (!n) { pistas.replaceChildren(); return L.leer("Type something, even just one word."); }
  if (!trozos(t).some(g => modelo.vistos.has(g))) { pistas.replaceChildren(); return L.leer("It does not know a single one of these letters: it has only read languages with the Latin alphabet. The bars mean nothing."); }
  const [[uno, p], [dos]] = orden, ps = modelo.pistas(t, uno, dos);
  pistas.replaceChildren("What makes it think of ", el("b", { textContent: uno }), ` and not of ${dos}: `, ...ps.flatMap(([g], k) => [k ? " " : "", el("code", { textContent: g.replaceAll(" ", "_") })]), ". The underscore is the beginning or the end of a word.");
  if (!elegido) era.valor = uno;
  L.leer(`${p > .99 ? "It is absolutely certain" : p > .8 ? "It thinks" : "It hesitates, but thinks"} that it is ${uno}. It has looked at ${n} pieces of one, two and three letters, and has multiplied how typical each one is in each language.${n < 12 ? " With so little text it is often wrong." : ""}`);
}
pintar();
