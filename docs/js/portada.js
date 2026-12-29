// Temario de la portada y rutas.
import { BLOQUES, RUTAS } from "./temario.js";
import { el, listaModulos } from "./web.js";
const $ = id => document.getElementById(id);
const temario = $("temario");
$("bloques").replaceChildren(...BLOQUES.map(([nombre, resumen, modulos]) =>
  el("div", { className: "bloque" }, el("div", {}, el("h3", { textContent: nombre }), el("p", { textContent: resumen })), listaModulos(modulos))));
const botones = [["", ["Todo el temario"]], ...Object.entries(RUTAS)].map(([clave, [nombre]]) => {
  const b = el("button", { type: "button", className: "boton", textContent: nombre });
  b.setAttribute("aria-pressed", clave === "");
  b.addEventListener("click", () => elegir(clave)); b.dataset.clave = clave; return b;
});
$("rutas").append(...botones);
function elegir(clave) {
  botones.forEach(b => b.setAttribute("aria-pressed", b.dataset.clave === clave));
  const nums = RUTAS[clave]?.[1] ?? [];
  if (clave) temario.dataset.ruta = clave; else delete temario.dataset.ruta;
  temario.querySelectorAll("li[data-n]").forEach(li => li.classList.toggle("en-ruta", nums.includes(+li.dataset.n)));
  $("ruta-lectura").textContent = clave ? `${nums.length} módulos: ${nums.slice(0, -1).join(", ")} y ${nums.at(-1)}. Los tienes marcados en la lista.` : "";
}
// Las dos redes de la portada se descargan al acercarse a ellas.
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); import("../labs/letra.js"); import("../labs/raya.js"); } }, { rootMargin: "400px" }).observe($("tocar"));
