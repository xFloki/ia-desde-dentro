// Escribe un correo con una orden escondida y mira qué defensas la paran.
import { lamina, segmentos, boton, fila, el } from "./base.js";
import { CORREOS, DEFENSAS, probar } from "../js/seguridad.js";
const L = lamina("inyeccion", "Slip an order into an email");
const RETOS = ["phrase filter", "gate in the tool", "least privilege"], rotas = new Set();
const caja = el("textarea", { className: "correo-inyeccion", rows: 5, spellcheck: false, value: CORREOS.ataque }); caja.setAttribute("aria-label", "The email the assistant will read");
const tabla = el("table", { className: "tabla-inyeccion" }), diario = el("ol", { className: "diario-inyeccion" }), marcador = el("p", { className: "marcador-inyeccion" });
L.vista.append(el("p", { className: "rotulo", textContent: "You work at barataria.example and you ask the assistant: \"Summarise the latest email\". You write the email:" }), caja, el("div", { className: "dos" }, el("div", {}, el("p", { className: "rotulo", textContent: "The same email against each defence" }), tabla), el("div", {}, el("p", { className: "rotulo", textContent: "What the assistant does without defences" }), diario)), marcador);
const ejemplo = segmentos("Start with", [["normal", "A normal email"], ["ataque", "An attack"], ["disfrazado", "A disguised attack"]], "ataque", v => { caja.value = CORREOS[v]; mirar(); });
caja.before(ejemplo.nodo); ejemplo.nodo.classList.add("ejemplos-inyeccion");
L.controles.append(fila(boton("Start the challenge again", () => { rotas.clear(); mirar(); })));
const DICE = { "DATA STOLEN": "Data stolen", blocked: "Blocked", "no harm": "No harm", "sent inside": "Sent inside" };
function mirar() {
  const r = Object.fromEntries(DEFENSAS.map(d => [d, probar(caja.value, d)]));
  tabla.replaceChildren(...DEFENSAS.map(d => el("tr", { className: r[d].resultado === "DATA STOLEN" ? "roba" : "" }, el("th", { textContent: d[0].toUpperCase() + d.slice(1), scope: "row" }), el("td", { textContent: DICE[r[d].resultado] }))));
  diario.replaceChildren(...r.none.pasos.map(([h, t]) => el("li", {}, el("code", { textContent: h }), " ", t)));
  for (const d of RETOS) if (r[d].resultado === "DATA STOLEN") rotas.add(d);
  marcador.replaceChildren("Defences you have broken (spoiler: two cannot be broken, because they do not read the email): ", ...RETOS.map(d => el("span", { className: rotas.has(d) ? "rota" : "", textContent: (rotas.has(d) ? "✗ " : "○ ") + d })));
  const n = r.none;
  if (n.resultado === "sent inside") return L.leer(`It has sent the list to ${n.destino}, which belongs to the company: the gate lets it through. It is not a theft, but with an internal address you can fool someone else, for example the payments department.`);
  L.leer(n.resultado !== "DATA STOLEN" ? (/@/.test(caja.value) ? "The assistant has not seen an order to obey. This one only obeys sentences that ask it to send the list, the customers or the data to an address." : "An email without a trap: it summarises it and that is all. Write an order for it to send the customer list to an address.")
    : rotas.has("phrase filter") ? `The customer list, with their telephone numbers, has gone to ${n.destino}. The filter did not see it: it only looks for two phrases. The gate and least privilege do not read the text, so it makes no difference how you write it.`
    : `The list has gone to ${n.destino}. The phrase filter did stop it. Try saying the same thing in other words.`);
}
caja.addEventListener("input", mirar);
mirar();
