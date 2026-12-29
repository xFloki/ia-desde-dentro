// Habla tú con un servidor MCP: escribe la petición JSON-RPC y mira qué contesta. El servidor es el del módulo, sin red.
import { lamina, segmentos, boton, fila, el } from "./base.js";
import { responder, VERSION, CLAVE_VERSION } from "../js/mcp.js";
const L = lamina("mcp", "Talk to an MCP server yourself");
let n = 0;
const pide = segmentos("What you ask it", [["server/discover", "What can you do?"], ["tools/list", "Your tools"], ["tools/call", "Use a tool"]], "tools/call", () => preparar());
const version = segmentos("Protocol version", [[VERSION, "The 2026 one"], ["2025-06-18", "An old one"]], VERSION, () => preparar());
const equipo = el("input", { type: "text", value: "Rocinante", className: "entrada-lora", autocomplete: "off" });
equipo.addEventListener("input", () => preparar());
const cajaEquipo = el("label", { className: "control" }, "Team (try one that does not exist)", equipo);
const texto = el("textarea", { className: "correo-inyeccion mensaje-mcp", rows: 9, spellcheck: false });
texto.setAttribute("aria-label", "The request, in JSON. You can edit it");
const diario = el("ol", { className: "diario-mcp" });
L.vista.append(el("p", { className: "pide-rag", textContent: "The request leaving your application. You can edit it by hand:" }), texto, diario);
const envia = boton("Send", () => enviar(), true);
L.controles.append(el("div", { className: "control" }, "What you ask it", pide.nodo), el("div", { className: "control" }, "Protocol version", version.nodo), cajaEquipo, fila(envia, boton("Clear the conversation", () => { diario.replaceChildren(); n = 0; preparar(); L.leer("Conversation cleared."); })));

function preparar() {
  cajaEquipo.hidden = pide.valor !== "tools/call";
  const params = { ...(pide.valor === "tools/call" ? { name: "responsable_de", arguments: { equipo: equipo.value } } : {}), _meta: { [CLAVE_VERSION]: version.valor } };
  texto.value = JSON.stringify({ jsonrpc: "2.0", id: n + 1, method: pide.valor, params }, null, 2);
}
const ERRORES = { "-32700": "It is not valid JSON: the server cannot even read it.", "-32600": "It is JSON, but not a request: it has no \"method\".", "-32601": "That method does not exist on this server.", "-32602": "The parameters are wrong: that tool does not exist.", "-32022": "The server does not speak that version of the protocol. The error says which ones it understands, so that your application can adapt." };
function explicar(r) {
  if (r === null) return "It does not answer: without \"id\" it is a notification, a message that expects no reply.";
  if (r.error) return `Protocol error (${r.error.code}). ${ERRORES[r.error.code] ?? ""}`;
  const x = r.result;
  if (x.tools) return `It gives you its list: ${x.tools.length} tool, with its name, what it is for and what data it asks for. That is what the model reads to decide whether to use it. "ttlMs" says how long you can keep the list without asking for it again.`;
  if (x.supportedVersions) return "It says which versions it speaks and what it offers: tools. This question is optional; since 2026 there is no need to say hello before asking for something.";
  if (x.isError) return "The tool has failed, but the protocol has not: it arrives as ordinary text with \"isError\", so that the model can read it and correct itself.";
  return `Answer: "${x.content[0].text}". Your application passes it to the model, which uses it to reply.`;
}
function enviar() {
  const r = responder(texto.value);
  let id = null; try { id = JSON.parse(texto.value)?.id ?? null; } catch { /* lo dice el error */ }
  if (typeof id === "number") n = Math.max(n, id);
  const corto = s => s.length > 260 ? s.slice(0, 257) + "…" : s;
  diario.prepend(el("li", {}, el("p", { className: "sale-mcp" }, el("b", { textContent: "→ " }), el("code", { textContent: corto(compacto(texto.value)) })),
    el("p", { className: r?.error || r?.result?.isError ? "entra-mcp mal" : "entra-mcp" }, el("b", { textContent: "← " }), el("code", { textContent: r === null ? "(nada)" : corto(JSON.stringify(r)) }))));
  while (diario.children.length > 3) diario.lastChild.remove();
  L.leer(explicar(r) + (r?.error?.code === -32700 ? " Correct the text and send it again." : "")); if (r?.error?.code !== -32700) preparar();
}
const compacto = s => { try { return JSON.stringify(JSON.parse(s)); } catch { return s.replace(/\s+/g, " "); } };
preparar(); L.leer("Press \"Send\": the request goes to the module's server, which runs right here, and you will see its reply. Then try another version, a team that does not exist, or break the JSON by hand.");
