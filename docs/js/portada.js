import { distribucion, ajustar, sortear, visible } from "./modelo-quijote.js";
import { BLOQUES, RUTAS } from "./temario.js";
import { el, listaModulos } from "./web.js";
const $ = id => document.getElementById(id);
const INICIO = "En un lugar de la ";
let texto = INICIO, reloj = null;
function pintar(foco) {
  const lista = distribucion(texto).slice(0, 5);
  $("frase").textContent = texto.slice(-60);
  $("candidatas").replaceChildren(...lista.map(([letra, p]) => {
    const pc = Math.round(p * 100);
    const barra = el("span", { className: "b" }); barra.style.width = p * 100 + "%";
    const b = el("button", { type: "button" }, el("span", { className: "oculto", textContent: "Añadir " }),
      el("span", { className: "l" + (letra === " " ? " nombre" : ""), textContent: visible(letra) }), " ",
      el("span", { className: "v", textContent: pc < 1 ? "<1 %" : pc + " %" }), barra);
    b.addEventListener("click", () => { parar(); anadir(letra); $("candidatas").querySelector("button").focus({ preventScroll: true }); });
    return el("li", {}, b);
  }));
  $("todo").style.visibility = texto === INICIO ? "hidden" : "visible";
  $("todo").replaceChildren(INICIO, el("mark", { textContent: texto.slice(INICIO.length) }));
}
function anadir(letra) { texto += letra; pintar(); }
function parar() { clearInterval(reloj); reloj = null; $("solo").setAttribute("aria-pressed", "false"); $("solo").textContent = "Que siga solo"; }
$("solo").addEventListener("click", () => {
  if (reloj) return parar();
  $("solo").setAttribute("aria-pressed", "true"); $("solo").textContent = "Parar";
  reloj = setInterval(() => { if (texto.length > 320) return parar(); anadir(sortear(ajustar(distribucion(texto), { temperatura: .6 }))); }, 130);
});
$("reiniciar").addEventListener("click", () => { parar(); texto = INICIO; pintar(); });
pintar();

const temario = $("temario");
$("bloques").append(...BLOQUES.map(([nombre, resumen, modulos]) =>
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
