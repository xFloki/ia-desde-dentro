// El servidor MCP de modulos/16-mcp-y-multiagente/servidor_mcp.py, en JavaScript y sin red: mismos mensajes.
export const VERSION = "2026-07-28", CLAVE_VERSION = "io.modelcontextprotocol/protocolVersion", IDENTIDAD = { name: "barataria", version: "0.1.0" };
const RESPONSABLES = { rocinante: "Sansón Carrasco", rucio: "Dorotea Micomicona", yelmo: "Ginés Pasamonte" };
export const HERRAMIENTAS = [{ name: "responsable_de", description: "Devuelve quién dirige un equipo de Ínsula Barataria.", inputSchema: { type: "object", properties: { equipo: { type: "string" } }, required: ["equipo"], additionalProperties: false } }];
class ErrorRPC extends Error { constructor(code, message, data) { super(message); this.error = { code, message, ...(data ? { data } : {}) }; } }
function atender(metodo, params) {
  const meta = params._meta && typeof params._meta === "object" ? params._meta : {}, version = meta[CLAVE_VERSION] ?? null;
  if (version !== VERSION) throw new ErrorRPC(-32022, "Unsupported protocol version", { supported: [VERSION], requested: version });
  if (metodo === "server/discover") return { supportedVersions: [VERSION], capabilities: { tools: {} }, ttlMs: 3600000, cacheScope: "public" };
  if (metodo === "tools/list") return { tools: HERRAMIENTAS, ttlMs: 60000, cacheScope: "public" };
  if (metodo === "tools/call") {
    if (params.name !== "responsable_de") throw new ErrorRPC(-32602, `Unknown tool: ${params.name ?? "None"}`);
    const args = params.arguments && typeof params.arguments === "object" && !Array.isArray(params.arguments) ? params.arguments : {}, equipo = String(args.equipo ?? "").toLowerCase();
    if (Object.hasOwn(RESPONSABLES, equipo)) return { content: [{ type: "text", text: RESPONSABLES[equipo] }], isError: false };
    return { content: [{ type: "text", text: `No existe el equipo '${equipo}'. Equipos: ${Object.keys(RESPONSABLES).join(", ")}` }], isError: true };
  }
  throw new ErrorRPC(-32601, `Method not found: ${metodo}`);
}
// Un mensaje entra, uno sale (o ninguno, si es una notificación). Como responder() en Python.
export function responder(linea) {
  let p; try { p = JSON.parse(linea); } catch { return { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }; }
  const objeto = p && typeof p === "object" && !Array.isArray(p);
  if (!objeto || typeof p.method !== "string") return { jsonrpc: "2.0", id: objeto ? p.id ?? null : null, error: { code: -32600, message: "Invalid Request" } };
  if (!("id" in p)) return null;
  const r = { jsonrpc: "2.0", id: p.id };
  try { const params = p.params && typeof p.params === "object" && !Array.isArray(p.params) ? p.params : {}; r.result = { resultType: "complete", ...atender(p.method, params), _meta: { "io.modelcontextprotocol/serverInfo": IDENTIDAD } }; }
  catch (e) { if (!e.error) throw e; r.error = e.error; }
  return r;
}
