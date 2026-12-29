// El GPT del módulo 7 escribiendo en la portada.
import { distribucion } from "./modelo-gpt.js";
import { ajustar, sortear, visible } from "../labs/barras.js";
import { el } from "./web.js";
const $ = id => document.getElementById(id);
const INICIO = "En un lugar de la ";
let texto = INICIO, reloj = null;
function pintar(foco) {
  const lista = distribucion(texto).slice(0, 5);
  $("frase").textContent = texto.slice(-60);
  $("candidatas").replaceChildren(...lista.map(([letra, p]) => {
    const pc = Math.round(p * 100);
    const barra = el("span", { className: "b" }); barra.style.width = p / Math.max(.35, lista[0][1]) * 100 + "%";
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
$("solo").disabled = $("reiniciar").disabled = false;
pintar();
