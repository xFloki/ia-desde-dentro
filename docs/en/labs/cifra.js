// Escribe un mensaje: se cifra cambiando cada letra por otra, y luego se descifra sin la clave,
// solo sabiendo qué parejas de letras son normales en español. Las letras aún mal puestas se marcan.
import { lamina, boton, rango, lienzo, el, pct, miles, motor, quieto } from "./base.js";
import { Modelo, normalizar, cifrar, aplicar, descifrar, aciertos } from "../js/cifra.js";
const L = lamina("cifra", "Crack the message");
const modelo = new Modelo(await (await fetch(new URL("../../datos/cifra.json", import.meta.url))).json());
const EJEMPLO = "Querida Lucía: el tesoro no está en el jardín, como creen todos. Está en la biblioteca, detrás del tercer libro de la segunda estantería, el que tiene las tapas verdes. Ve el domingo por la tarde, cuando tu tío duerme la siesta, y no se lo cuentes a nadie. Si alguien encuentra esta carta, que piense que es un juego de niños. Un abrazo muy fuerte, tu abuela.";
const INTENTOS = 4, PASOS = 5000, CADA = 50;
let original = "", cifrado = "", semilla = 1, intento = 0, g = null, curvas = [], ultimo = null, ganador = null;

const escribe = el("textarea", { className: "correo-inyeccion", rows: 4, value: EJEMPLO });
escribe.setAttribute("aria-label", "Your secret message, in Spanish");
const secreto = el("p", { className: "texto-cifrado" }), intentoTexto = el("p", { className: "texto-descifrado" });
secreto.setAttribute("aria-label", "The encrypted message"); intentoTexto.setAttribute("aria-label", "What it has deciphered so far");
const V = lienzo(L.vista, { proporcion: innerWidth < 640 ? .6 : .28, maximo: 900, etiqueta: "Letters in the right place over the course of each attempt" }, dibujar);
L.vista.prepend(escribe, el("p", { className: "etiqueta-cifra", textContent: "Encrypted" }), secreto, el("p", { className: "etiqueta-cifra", textContent: "Deciphered, without knowing the key" }), intentoTexto);

function preparar() {
  const todo = normalizar(escribe.value), n = largo.valor;
  original = n >= 400 || todo.length <= n ? todo : todo.slice(0, n).replace(/ \S*$/, "");
  [cifrado] = cifrar(original, 7 + semilla);
  secreto.textContent = cifrado;
  intento = 0; curvas = []; ultimo = null; ganador = null; g = null;
  pintarIntento(cifrado);
  V.pintar();
}
function pintarIntento(texto) {
  const trozos = []; let i = 0;
  while (i < texto.length) { const mal = texto[i] !== " " && texto[i] !== original[i]; let j = i; while (j < texto.length && (texto[j] !== " " && texto[j] !== original[j]) === mal) j++; trozos.push(mal ? el("mark", { textContent: texto.slice(i, j) }) : texto.slice(i, j)); i = j; }
  intentoTexto.replaceChildren(...trozos);
}
function paso() {
  if (!original.replace(/ /g, "").length) { L.leer("Write something with letters."); return false; }
  if (!g) { g = descifrar(cifrado, modelo, PASOS, semilla * 1000 + intento, CADA); curvas.push([]); }
  const vueltas = quieto() ? PASOS / CADA : 2;
  for (let k = 0; k < vueltas; k++) {
    const r = g.next();
    if (r.done) {
      const n = modelo.nota(aplicar(cifrado, r.value));
      if (!ganador || n > ganador.nota) ganador = { clave: r.value, nota: n, intento };
      g = null; intento++;
      if (intento >= INTENTOS) { fin(); return false; }
      return true;
    }
    ultimo = r.value; curvas.at(-1).push(aciertos(original, aplicar(cifrado, r.value.clave)));
  }
  pintarIntento(aplicar(cifrado, ultimo.clave)); V.pintar();
  L.leer(`Attempt ${intento + 1} of ${INTENTOS}, step ${miles(ultimo.paso)} of ${miles(PASOS)}. It swaps two letters of the key; if the text sounds more like Spanish, the change stays, and if it sounds worse, sometimes it stays too, so as not to get stuck. Right now ${pct(curvas.at(-1).at(-1))} of the letters are right.`);
}
function fin() {
  const texto = aplicar(cifrado, ganador.clave), bien = aciertos(original, texto), letras = original.replace(/ /g, "").length;
  pintarIntento(texto); V.pintar();
  L.leer(`${bien >= .95 ? "Cracked" : bien > .6 ? "Nearly" : "It did not manage it"}: ${pct(bien)} of the letters right, with attempt ${ganador.intento + 1}, the one that sounded most like Spanish. ${letras < 200 ? `With ${letras} letters there are few pairs to compare; try more text.` : bien < .95 ? "Press \"Again\" and see whether it does better with different random numbers." : "It has never seen the key: it only knows which pairs of letters are normal in Don Quixote."}`);
}
function dibujar(g2, W, H, T) {
  const izq = 34, abajo = 20, ancho = W - izq - 8, alto = H - abajo - 8, total = PASOS / CADA;
  g2.strokeStyle = T.linea; g2.lineWidth = 1; g2.font = "500 12px Gabarito, sans-serif"; g2.fillStyle = T.suave; g2.textAlign = "right"; g2.textBaseline = "middle";
  for (const v of [0, .5, 1]) { const y = 8 + alto * (1 - v); g2.beginPath(); g2.moveTo(izq, y); g2.lineTo(W - 8, y); g2.stroke(); g2.fillText(pct(v), izq - 4, y); }
  g2.textAlign = "left"; g2.fillText("letters right, in each attempt", izq + 4, H - 8);
  const colores = [T.d1, T.d2, T.d3, T.d4];
  curvas.forEach((c, k) => { const gana = intento >= INTENTOS && ganador?.intento === k; g2.strokeStyle = gana ? T.marcador : colores[k % 4]; g2.lineWidth = gana ? 4 : 2; g2.beginPath(); c.forEach((v, i) => { const x = izq + ancho * (i + 1) / total, y = 8 + alto * (1 - v); i ? g2.lineTo(x, y) : g2.moveTo(x, y); }); g2.stroke(); });
}

const largo = rango("Letters of the message it uses", { min: 40, max: 400, paso: 10, valor: 400, formato: x => (x >= 400 ? "todas" : miles(x)) }, () => { m.parar(); preparar(); });
const boton1 = boton("Encrypt and crack", () => {}, true);
const m = motor(boton1, ["Encrypt and crack", "Stop"], () => { if (intento >= INTENTOS) preparar(); return paso(); }, 40);
const otra = boton("Again, with different random numbers", () => { m.parar(); semilla++; preparar(); boton1.click(); });
escribe.addEventListener("input", () => { m.parar(); preparar(); L.leer("New message. Press \"Encrypt and crack\" to watch it being deciphered."); });
// Los botones, encima de los dos textos: así se ve cómo cambian las letras al pulsarlos.
escribe.after(el("div", { className: "fila" }, boton1, otra)); L.controles.append(largo.nodo);
preparar();
L.leer("Write a message in Spanish, or use the grandmother's (she tells Lucía that the treasure is in the library, behind a book with green covers), and press \"Encrypt and crack\". Each letter is always swapped for the same other letter; the spaces stay where they were.");
