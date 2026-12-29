// Escribe con faltas y mira cómo las corrige: candidatas, lo frecuente que es cada una y lo probable que es el error.
import { lamina, segmentos, rango, el, miles } from "./base.js";
import { Corrector, PALABRA } from "../js/corrector.js";
const L = lamina("corrector", "Escribe con faltas y mira cómo las corrige");
const cuentas = await (await fetch(new URL("../../datos/corrector.json", import.meta.url))).json();
const FIA = [0, 1e-8, 1e-7, 1e-6, 1e-5];
let corrector = new Corrector(cuentas);
let mira = "", cache = new Map(), espera = 0;
const escribe = el("textarea", { className: "correo-inyeccion texto-idiomas", rows: 3, value: "Tambien quiero aprobechar el tienpo y hechar una siesta asta las cinco, que lo nesecito" });
escribe.setAttribute("aria-label", "Escribe una frase con faltas");
escribe.addEventListener("input", () => { clearTimeout(espera); espera = setTimeout(pintar, 200); });
const salida = el("p", { className: "corregido" }), tabla = el("div", { className: "detalle-rag" });
L.vista.append(escribe, el("p", { className: "pide-rag", textContent: "Corregido. Toca una palabra para ver en qué se basa:" }), salida, tabla);
const rehacer = () => { corrector = new Corrector(cuentas, oido.valor === "si", FIA[fia.valor]); cache = new Map(); pintar(); };
const oido = segmentos("Sabe qué letras suenan igual", [["si", "Sí"], ["no", "No"]], "si", rehacer);
const fia = rango("Cuánto se fía de las palabras que no ha leído", { min: 0, max: 4, valor: 2, formato: i => ["Nada", "Muy poco", "Poco", "Bastante", "Mucho"][i], ayuda: "Poco: corrige casi todo, también palabras buenas que no conoce. Mucho: casi no corrige." }, rehacer);
L.controles.append(el("div", { className: "control" }, "Sabe qué letras suenan igual (b y v, la h, ll e y…)", oido.nodo), fia.nodo);
const QUE = { "palabra nueva": "ninguno: es una palabra que no ha leído", "bien escrita": "ya está bien", "tilde": "cambiar una tilde", "suena igual": "suena igual", "una letra": "cambiar una letra", "dos letras": "cambiar dos letras" };
const PROB = { "palabra nueva": "según «Cuánto se fía»", "bien escrita": "95 %", "tilde": "10 %", "suena igual": "5 %", "una letra": "1 %", "dos letras": "0,01 %" };
function candidatas(p) { if (!cache.has(p)) cache.set(p, corrector.candidatas(p)); return cache.get(p); }
function pintar() {
  const t = escribe.value, partes = [], cambios = [], raras = new Set();
  let ultimo = 0;
  for (const m of t.matchAll(/[\p{L}]+/gu)) {
    partes.push(t.slice(ultimo, m.index)); ultimo = m.index + m[0].length;
    const p = m[0].toLowerCase(), ok = /^[a-záéíóúüñ]+$/.test(p), cs = ok ? candidatas(p) : [], nueva = cs[0]?.[0] ?? p;
    const b = el("button", { type: "button", className: "palabra-corregida" + (nueva !== p ? " cambia" : !cs.length || cs[0][1] === "palabra nueva" ? " rara" : ""), textContent: nueva !== p ? (m[0].length > 1 && m[0] === m[0].toUpperCase() ? nueva.toUpperCase() : m[0][0] !== p[0] ? nueva[0].toUpperCase() + nueva.slice(1) : nueva) : m[0] });
    b.setAttribute("aria-pressed", p === mira); b.addEventListener("click", () => { mira = p; pintar(); salida.querySelector("[aria-pressed=true]")?.focus({ preventScroll: true }); });
    if (nueva !== p) { b.title = `Antes: ${m[0]}`; cambios.push([p, nueva]); } else if (!cs.length || cs[0][1] === "palabra nueva") raras.add(p);
    partes.push(b);
  }
  partes.push(t.slice(ultimo)); salida.replaceChildren(...partes);
  if (!mira || !t.toLowerCase().match(PALABRA)?.includes(mira)) mira = cambios[0]?.[0] ?? "";
  const cs = mira ? candidatas(mira).slice(0, 5) : [];
  tabla.replaceChildren(...(mira ? [el("p", { className: "pide-rag" }, "Para «", el("b", { textContent: mira }), cs.length ? "» piensa en:" : "» no encuentra nada parecido entre las palabras que ha leído."),
    cs.length ? el("table", { className: "tabla-inyeccion" }, el("tr", {}, ...["Palabra", "Veces leída", "Qué error sería", "Lo probable del error"].map(x => el("th", { textContent: x }))),
      ...cs.map(([w, tipo], k) => el("tr", { className: k ? "" : "gana" }, el("td", { textContent: w }), el("td", { textContent: miles(cuentas[w] ?? 0) }), el("td", { textContent: QUE[tipo] }), el("td", { textContent: PROB[tipo] })))) : ""] : []));
  if (!/[\p{L}]/u.test(t)) return L.leer("Escribe algo con faltas: solo mira palabras.");
  const dice = cambios.length ? `Ha cambiado ${cambios.length === 1 ? "una palabra" : `${cambios.length} palabras`}: ${cambios.map(([a, b]) => `${a} por ${b}`).join(", ")}.` : "No ha cambiado nada.";
  L.leer(`${dice}${raras.size ? ` Deja ${[...raras].map(r => `«${r}»`).join(", ")} como ${raras.size === 1 ? "está: no la ha leído nunca" : "están: no las ha leído nunca"}.` : ""} Gana la que más veces ha leído por lo probable que es ese error.`);
}
pintar();
