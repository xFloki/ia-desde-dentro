// Piezas comunes de los laboratorios: lámina, controles y lienzo.
import { el, color } from "../js/web.js";
export { el, color };
export const num = (x, decimales = 2) => (Math.abs(x) < .5 / 10 ** decimales ? 0 : x).toFixed(decimales).replace(".", ",");
export const pct = (x, decimales = 0) => num(x * 100, decimales) + "\u00a0%";
export const miles = n => Math.round(n).toLocaleString("es-ES", { useGrouping: "always" });
export const plural = (n, uno, varios) => `${miles(n)} ${n === 1 ? uno : varios}`;
export const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
export const quieto = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

// Azar con semilla, para que cada laboratorio empiece siempre igual.
export function azar(s) {
  const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.normal = () => Math.sqrt(-2 * Math.log(1 - f())) * Math.cos(2 * Math.PI * f());
  return f;
}

export function lamina(nombre, titulo) {
  const figura = document.querySelector(`[data-lab="${nombre}"]`), id = `lab-${nombre}`;
  const vista = el("div", { className: "lamina-vista" }), lectura = el("p", { className: "lamina-lectura" }), controles = el("div", { className: "lamina-controles" });
  lectura.setAttribute("role", "status");
  figura.setAttribute("aria-labelledby", id);
  figura.replaceChildren(el("span", { className: "lamina-titulo", id, textContent: titulo }), vista, lectura, controles);
  // En pantallas pequeñas los mandos quedan lejos de la figura: al pulsar uno, si no se ve ni la mitad, la página sube hasta ella (o hasta el texto, si no hay figura).
  controles.addEventListener("click", e => { if (!e.detail || !e.target.closest("button")) return; requestAnimationFrame(() => {
    const c = vista.querySelector(".lienzo") ?? lectura, r = c.getBoundingClientRect(); if (!r.height) return;
    if (Math.min(innerHeight, r.bottom) - Math.max(70, r.top) < r.height / 2) c.scrollIntoView({ block: "nearest", behavior: quieto() ? "auto" : "smooth" });
  }); });
  return { figura, vista, lectura, controles, leer: texto => { if (lectura.textContent !== texto) lectura.textContent = texto; } };
}

let serie = 0;
export function rango(etiqueta, { min, max, paso = 1, valor, formato = x => miles(x), ayuda }, alCambiar) {
  const id = `c${++serie}`, entrada = el("input", { id, type: "range" }), salida = el("output");
  salida.setAttribute("for", id);
  Object.assign(entrada, { min, max, step: paso }); entrada.value = valor;
  const pintar = () => { salida.textContent = formato(+entrada.value); entrada.setAttribute("aria-valuetext", salida.textContent); };
  entrada.addEventListener("input", () => { pintar(); alCambiar?.(+entrada.value); });
  const nodo = el("label", { className: "control" }, etiqueta, salida, entrada);
  if (ayuda) nodo.append(el("small", { textContent: ayuda }));
  pintar();
  return { nodo, entrada, get valor() { return +entrada.value; }, set valor(v) { entrada.value = v; pintar(); } };
}
export function lista(etiqueta, opciones, alCambiar) {
  const entrada = el("select", {}, ...opciones.map(([value, textContent]) => el("option", { value, textContent })));
  entrada.addEventListener("change", () => alCambiar?.(entrada.value));
  return { nodo: el("label", { className: "control" }, etiqueta, entrada), entrada, get valor() { return entrada.value; }, set valor(v) { entrada.value = v; } };
}
export function boton(textContent, alPulsar, principal = false) {
  const b = el("button", { type: "button", className: "boton" + (principal ? " boton-principal" : ""), textContent });
  b.addEventListener("click", alPulsar); return b;
}
// Botón que abre el selector de archivos. alElegir recibe una lista de File.
export function elegirArchivo(texto, { accept, multiple = false }, alElegir) {
  const entrada = el("input", { type: "file", accept, multiple, hidden: true }), b = boton(texto, () => entrada.click());
  entrada.addEventListener("change", () => { const f = [...entrada.files]; entrada.value = ""; if (f.length) alElegir(f); }); b.append(entrada); return b;
}
// Lee un archivo de texto, también los que guarda Windows sin UTF-8.
export async function leerTexto(f) { const b = new Uint8Array(await f.arrayBuffer()), dos = b[0] << 8 | b[1]; if (dos === 0xfffe || dos === 0xfeff) return new TextDecoder(dos === 0xfffe ? "utf-16le" : "utf-16be").decode(b); try { return new TextDecoder("utf-8", { fatal: true }).decode(b); } catch { return new TextDecoder("windows-1252").decode(b); } }
// Deja soltar archivos encima de la lámina.
export function soltarEn(nodo, alSoltar) {
  let n = 0; const marca = v => { n = Math.max(0, n + v); nodo.classList.toggle("sueltalo", n > 0); }, trae = e => e.dataTransfer?.types.includes("Files");
  nodo.addEventListener("dragenter", e => { if (trae(e)) { e.preventDefault(); marca(1); } }); nodo.addEventListener("dragleave", e => { if (trae(e)) marca(-1); }); nodo.addEventListener("dragover", e => { if (trae(e)) e.preventDefault(); });
  nodo.addEventListener("drop", e => { if (!trae(e)) return; e.preventDefault(); n = 0; marca(0); alSoltar([...e.dataTransfer.files]); });
}
export const fila = (...hijos) => el("div", { className: "fila" }, ...hijos);
export function segmentos(etiqueta, opciones, inicial, alCambiar) {
  const g = el("div", { className: "segmentos" }); g.setAttribute("role", "group"); g.setAttribute("aria-label", etiqueta);
  let valor = inicial;
  const pintar = () => [...g.children].forEach(b => b.setAttribute("aria-pressed", b.dataset.v === valor));
  g.append(...opciones.map(([v, t]) => { const b = boton(t, () => { valor = v; pintar(); alCambiar(v); }); b.dataset.v = v; return b; }));
  pintar();
  return { nodo: g, get valor() { return valor; }, set valor(v) { valor = v; pintar(); } };
}
export const leyenda = pares => el("p", { className: "leyenda-lab" }, ...pares.map(([papel, texto]) => el("span", { className: `papel p${papel}`, textContent: texto })));

// Lienzo nítido que se repinta solo al cambiar de tamaño o de tema. dibujar(g, ancho, alto, tinta)
export function lienzo(vista, { proporcion = .6, maximo = 760, etiqueta }, dibujar) {
  const c = el("canvas", { className: "lienzo" }), g = c.getContext("2d");
  c.style.maxWidth = maximo + "px"; c.style.aspectRatio = `1 / ${proporcion}`;
  c.setAttribute("role", "img"); c.setAttribute("aria-label", etiqueta);
  vista.append(c);
  let W = 0, H = 0, pedido = 0;
  const tinta = () => Object.fromEntries([["fondo", "--fondo"], ["panel", "--panel"], ["panel2", "--panel-2"], ["tinta", "--tinta"], ["suave", "--tinta-suave"], ["linea", "--linea"], ["fuerte", "--linea-fuerte"], ["marcador", "--marcador"], ["d1", "--dato-1"], ["d2", "--dato-2"], ["d3", "--dato-3"], ["d4", "--dato-4"], ["d5", "--dato-5"]].map(([k, v]) => [k, color(v)]));
  let T = tinta();
  const pintar = () => { pedido = 0; if (!W) return; g.setTransform(c.width / W, 0, 0, c.width / W, 0, 0); g.clearRect(0, 0, W, H); dibujar(g, W, H, T); };
  const pedir = () => { pedido ||= requestAnimationFrame(pintar); };
  new ResizeObserver(([e]) => { W = e.contentRect.width; H = W * proporcion; const k = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(W * k); c.height = Math.round(H * k); pintar(); }).observe(c);
  document.addEventListener("cambio-tema", () => { T = tinta(); pedir(); });
  const punto = e => { const r = c.getBoundingClientRect(); return [limitar((e.clientX - r.left) / r.width, 0, 1), limitar((e.clientY - r.top) / r.height, 0, 1)]; };
  return { c, pintar: pedir, punto };
}
export const mezclar = (a, b, t) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), [x, y] = [h(a), h(b)]; return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(" ")})`; };
export const disco = (g, x, y, r, relleno, borde) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = relleno; g.fill(); if (borde) { g.strokeStyle = borde; g.stroke(); } };

// Reproducción que se detiene sola fuera de la pantalla. paso() devuelve false para terminar.
export function motor(b, [parado, enMarcha], paso, cada = 0) {
  let id = 0, ultimo = 0;
  const parar = () => { cancelAnimationFrame(id); id = 0; b.textContent = parado; };
  const tic = t => { if (!id) return; if (t - ultimo >= cada) { ultimo = t; if (paso() === false) return parar(); } id = requestAnimationFrame(tic); };
  // Vigila la lámina entera, no el botón: en móvil el botón queda fuera de la pantalla mientras se mira la figura.
  const vigia = new IntersectionObserver(e => { if (!e.at(-1).isIntersecting && id) parar(); });
  b.addEventListener("click", () => { if (id) return parar(); vigia.observe(b.closest(".lamina") ?? b); b.textContent = enMarcha; id = requestAnimationFrame(tic); });
  return { parar, get activo() { return !!id; } };
}
