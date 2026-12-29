// Habla tú con un servidor MCP: escribe la petición JSON-RPC y mira qué contesta. El servidor es el del módulo, sin red.
import { lamina, segmentos, boton, fila, el } from "./base.js";
import { responder, VERSION, CLAVE_VERSION } from "../js/mcp.js";
const L = lamina("mcp", "Habla tú con un servidor MCP");
let n = 0;
const pide = segmentos("Qué le pides", [["server/discover", "¿Qué sabes hacer?"], ["tools/list", "Tus herramientas"], ["tools/call", "Usa una herramienta"]], "tools/call", () => preparar());
const version = segmentos("Versión del protocolo", [[VERSION, "La de 2026"], ["2025-06-18", "Una antigua"]], VERSION, () => preparar());
const equipo = el("input", { type: "text", value: "Rocinante", className: "entrada-lora", autocomplete: "off" });
equipo.addEventListener("input", () => preparar());
const cajaEquipo = el("label", { className: "control" }, "Equipo (prueba con uno que no exista)", equipo);
const texto = el("textarea", { className: "correo-inyeccion mensaje-mcp", rows: 9, spellcheck: false });
texto.setAttribute("aria-label", "La petición, en JSON. Puedes editarla");
const diario = el("ol", { className: "diario-mcp" });
L.vista.append(el("p", { className: "pide-rag", textContent: "La petición que sale de tu aplicación. Puedes editarla a mano:" }), texto, diario);
const envia = boton("Enviar", () => enviar(), true);
L.controles.append(el("div", { className: "control" }, "Qué le pides", pide.nodo), el("div", { className: "control" }, "Versión del protocolo", version.nodo), cajaEquipo, fila(envia, boton("Borrar la conversación", () => { diario.replaceChildren(); n = 0; preparar(); L.leer("Conversación borrada."); })));

function preparar() {
  cajaEquipo.hidden = pide.valor !== "tools/call";
  const params = { ...(pide.valor === "tools/call" ? { name: "responsable_de", arguments: { equipo: equipo.value } } : {}), _meta: { [CLAVE_VERSION]: version.valor } };
  texto.value = JSON.stringify({ jsonrpc: "2.0", id: n + 1, method: pide.valor, params }, null, 2);
}
const ERRORES = { "-32700": "No es JSON válido: el servidor no puede ni leerlo.", "-32600": "Es JSON, pero no una petición: le falta «method».", "-32601": "Ese método no existe en este servidor.", "-32602": "Los parámetros están mal: esa herramienta no existe.", "-32022": "El servidor no habla esa versión del protocolo. El error dice cuáles entiende, para que tu aplicación se adapte." };
function explicar(r) {
  if (r === null) return "No contesta: sin «id» es una notificación, un aviso que no espera respuesta.";
  if (r.error) return `Error del protocolo (${r.error.code}). ${ERRORES[r.error.code] ?? ""}`;
  const x = r.result;
  if (x.tools) return `Te da su lista: ${x.tools.length} herramienta, con su nombre, para qué sirve y qué datos pide. Eso es lo que lee el modelo para decidir si la usa. «ttlMs» dice cuánto tiempo puedes guardar la lista sin volver a pedirla.`;
  if (x.supportedVersions) return "Dice qué versiones habla y qué ofrece: herramientas. Esta pregunta es opcional; desde 2026 no hace falta saludar antes de pedir nada.";
  if (x.isError) return "La herramienta ha fallado, pero el protocolo no: llega como texto normal con «isError», para que el modelo lo lea y lo corrija.";
  return `Respuesta: «${x.content[0].text}». Tu aplicación se la pasa al modelo, que la usa para contestar.`;
}
function enviar() {
  const r = responder(texto.value);
  let id = null; try { id = JSON.parse(texto.value)?.id ?? null; } catch { /* lo dice el error */ }
  if (typeof id === "number") n = Math.max(n, id);
  const corto = s => s.length > 260 ? s.slice(0, 257) + "…" : s;
  diario.prepend(el("li", {}, el("p", { className: "sale-mcp" }, el("b", { textContent: "→ " }), el("code", { textContent: corto(compacto(texto.value)) })),
    el("p", { className: r?.error || r?.result?.isError ? "entra-mcp mal" : "entra-mcp" }, el("b", { textContent: "← " }), el("code", { textContent: r === null ? "(nada)" : corto(JSON.stringify(r)) }))));
  while (diario.children.length > 3) diario.lastChild.remove();
  L.leer(explicar(r) + (r?.error?.code === -32700 ? " Corrige el texto y vuelve a enviarlo." : "")); if (r?.error?.code !== -32700) preparar();
}
const compacto = s => { try { return JSON.stringify(JSON.parse(s)); } catch { return s.replace(/\s+/g, " "); } };
preparar(); L.leer("Pulsa «Enviar»: la petición va al servidor del módulo, que corre aquí mismo, y verás su respuesta. Luego prueba otra versión, un equipo que no existe o rompe el JSON a mano.");
