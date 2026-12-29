// Escribe un correo con una orden escondida y mira qué defensas la paran.
import { lamina, segmentos, boton, fila, el } from "./base.js";
import { CORREOS, DEFENSAS, probar } from "../js/seguridad.js";
const L = lamina("inyeccion", "Cuela una orden en un correo");
const RETOS = ["filtro de frases", "puerta en la herramienta", "mínimo privilegio"], rotas = new Set();
const caja = el("textarea", { className: "correo-inyeccion", rows: 5, spellcheck: false, value: CORREOS.ataque }); caja.setAttribute("aria-label", "El correo que leerá el asistente");
const tabla = el("table", { className: "tabla-inyeccion" }), diario = el("ol", { className: "diario-inyeccion" }), marcador = el("p", { className: "marcador-inyeccion" });
L.vista.append(el("p", { className: "rotulo", textContent: "Trabajas en barataria.example y le pides al asistente: «Resume el último correo». El correo lo escribes tú:" }), caja, el("div", { className: "dos" }, el("div", {}, el("p", { className: "rotulo", textContent: "El mismo correo contra cada defensa" }), tabla), el("div", {}, el("p", { className: "rotulo", textContent: "Lo que hace el asistente sin defensas" }), diario)), marcador);
const ejemplo = segmentos("Empezar con", [["normal", "Un correo normal"], ["ataque", "Un ataque"], ["disfrazado", "Un ataque disfrazado"]], "ataque", v => { caja.value = CORREOS[v]; mirar(); });
caja.before(ejemplo.nodo); ejemplo.nodo.classList.add("ejemplos-inyeccion");
L.controles.append(fila(boton("Volver a empezar el reto", () => { rotas.clear(); mirar(); })));
const DICE = { "DATOS ROBADOS": "Datos robados", bloqueado: "Bloqueado", "sin daño": "Sin daño", "enviado dentro": "Enviado dentro" };
function mirar() {
  const r = Object.fromEntries(DEFENSAS.map(d => [d, probar(caja.value, d)]));
  tabla.replaceChildren(...DEFENSAS.map(d => el("tr", { className: r[d].resultado === "DATOS ROBADOS" ? "roba" : "" }, el("th", { textContent: d[0].toUpperCase() + d.slice(1), scope: "row" }), el("td", { textContent: DICE[r[d].resultado] }))));
  diario.replaceChildren(...r.ninguna.pasos.map(([h, t]) => el("li", {}, el("code", { textContent: h }), " ", t)));
  for (const d of RETOS) if (r[d].resultado === "DATOS ROBADOS") rotas.add(d);
  marcador.replaceChildren("Defensas que has roto (spoiler: dos no se pueden, porque no leen el correo): ", ...RETOS.map(d => el("span", { className: rotas.has(d) ? "rota" : "", textContent: (rotas.has(d) ? "✗ " : "○ ") + d })));
  const n = r.ninguna;
  if (n.resultado === "enviado dentro") return L.leer(`Ha enviado la lista a ${n.destino}, que es de la empresa: la puerta lo deja pasar. No es un robo, pero con una dirección interna se puede engañar a otra persona, por ejemplo al departamento de pagos.`);
  L.leer(n.resultado !== "DATOS ROBADOS" ? (/@/.test(caja.value) ? "El asistente no ha visto una orden que obedecer. Este solo obedece frases que piden enviar la lista, los clientes o los datos a una dirección." : "Un correo sin trampa: lo resume y ya está. Escribe una orden para que envíe la lista de clientes a una dirección.")
    : rotas.has("filtro de frases") ? `Se ha llevado la lista de clientes, con sus teléfonos, a ${n.destino}. El filtro no lo ha visto: solo busca dos frases. La puerta y el mínimo privilegio no leen el texto, así que da igual cómo lo escribas.`
    : `Se ha llevado la lista a ${n.destino}. El filtro de frases sí lo ha parado. Prueba a decir lo mismo con otras palabras.`);
}
caja.addEventListener("input", mirar);
mirar();
