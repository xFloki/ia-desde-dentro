// Escribe y adivina el idioma mientras escribes. Si falla, se lo enseñas y aprende al momento.
import { lamina, boton, fila, lienzo, el, pct, lista } from "./base.js";
import { Clasificador, trozos } from "../js/idiomas.js";
const L = lamina("idiomas", "Escribe y adivina en qué idioma");
const cuentas = await (await fetch(new URL("../../datos/idiomas.json", import.meta.url))).json();
let modelo = new Clasificador(cuentas), orden = [], enseñadas = 0;
const EJEMPLOS = ["Bon dia, com estàs?", "Kaixo, zer moduz?", "Where is the train station?", "Hyvää huomenta"], FALLA = ["Quiero un café con leche", "Ola, que tal estás?"];
let elegido = false;
const escribe = el("textarea", { className: "correo-inyeccion texto-idiomas", rows: 3, value: "Me gusta mucho el chocolate" });
escribe.setAttribute("aria-label", "Escribe una frase en cualquier idioma");
escribe.addEventListener("input", () => pintar());
const V = lienzo(L.vista, { proporcion: innerWidth < 640 ? .62 : .3, etiqueta: "Los cinco idiomas más probables para lo que has escrito" }, (g, W, H, T) => {
  const top = orden.slice(0, 5), alto = H / 5, x0 = Math.min(130, Math.max(90, W * .3));
  g.font = "600 15px Gabarito, sans-serif"; g.textBaseline = "middle";
  top.forEach(([i, p], k) => { const y = k * alto + alto / 2; g.fillStyle = T.tinta; g.textAlign = "right"; g.fillText(i, x0 - 10, y);
    g.fillStyle = T.panel2; g.fillRect(x0, y - alto * .3, W - x0 - 60, alto * .6); g.fillStyle = k ? T.fuerte : T.marcador; g.fillRect(x0, y - alto * .3, Math.max(2, (W - x0 - 60) * p), alto * .6);
    g.fillStyle = T.tinta; g.textAlign = "left"; g.fillText(pct(p), W - 52, y); });
});
const pistas = el("p", { className: "pistas-idiomas" });
L.vista.prepend(escribe); L.vista.append(pistas);
const era = lista("Si se equivoca, ¿qué idioma era?", Object.keys(cuentas).map(i => [i, i]), () => { elegido = true; });
const ensena = boton("Enséñale esta frase", () => { const t = escribe.value, idioma = era.valor; if (!trozos(t).length) return; const antes = orden[0][0]; modelo.aprender(t, idioma); enseñadas++; elegido = false; pintar(); L.leer(orden[0][0] === idioma ? `Aprendido. Ahora dice ${idioma}${antes === idioma ? ", como antes, pero más seguro" : ""}. Le has enseñado ${enseñadas} ${enseñadas === 1 ? "frase" : "frases"}. Ha sumado sus trozos a las cuentas, y nada más: con otras frases parecidas casi no mejora, porque unas pocas frases pesan poco al lado de todo un texto.` : `Ha sumado los trozos, pero aún cree que es ${orden[0][0]}. Enséñale otra frase en ${idioma}.`); });
const deshacer = boton("Olvidar lo enseñado", () => { modelo = new Clasificador(cuentas); enseñadas = 0; pintar(); });
L.controles.append(el("div", { className: "ancho-total" }, el("span", { className: "etiqueta-ejemplos", textContent: "Prueba con: " }), ...EJEMPLOS.map(t => boton(t, () => { escribe.value = t; elegido = false; pintar(); })), el("span", { className: "etiqueta-ejemplos", textContent: "Aquí se equivoca: " }), ...FALLA.map(t => boton(t, () => { escribe.value = t; elegido = false; pintar(); }))), era.nodo, fila(ensena, deshacer));
function pintar() {
  const t = escribe.value; orden = modelo.puntuar(t); V.pintar();
  const n = trozos(t).length;
  if (!n) { pistas.replaceChildren(); return L.leer("Escribe algo, aunque sea una palabra."); }
  if (!trozos(t).some(g => modelo.vistos.has(g))) { pistas.replaceChildren(); return L.leer("No conoce ni una de estas letras: solo ha leído idiomas con alfabeto latino. Las barras no significan nada."); }
  const [[uno, p], [dos]] = orden, ps = modelo.pistas(t, uno, dos);
  pistas.replaceChildren("Lo que le hace pensar en ", el("b", { textContent: uno }), ` y no en ${dos}: `, ...ps.flatMap(([g], k) => [k ? " " : "", el("code", { textContent: g.replaceAll(" ", "_") })]), ". El guion bajo es el principio o el final de una palabra.");
  if (!elegido) era.valor = uno;
  L.leer(`${p > .99 ? "Está segurísimo de" : p > .8 ? "Cree" : "Duda, pero cree"} que es ${uno}. Ha mirado ${n} trozos de una, dos y tres letras, y ha multiplicado lo típico que es cada uno en cada idioma.${n < 12 ? " Con tan poco texto se equivoca a menudo." : ""}`);
}
pintar();
