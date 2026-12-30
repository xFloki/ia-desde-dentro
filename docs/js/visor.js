// El GPT del módulo 7 escribiendo en la portada.
import { distribucion } from "./modelo-gpt.js";
import { ajustar, sortear, visible } from "../labs/barras.js";
import { el } from "./web.js";
const $ = id => document.getElementById(id);
const INICIO = "En un lugar de la ";
let texto = INICIO, reloj = null;
function pintar() {
  const lista = distribucion(texto).slice(0, 5);
  $("frase").textContent = texto.slice(-60);
  $("candidatas").replaceChildren(...lista.map(([letra, p]) => {
    const pc = Math.round(p * 100);
    const barra = el("span", { className: "b" }); barra.style.width = p / Math.max(.35, lista[0][1]) * 100 + "%";
    const b = el("button", { type: "button" }, el("span", { className: "oculto", textContent: "Añadir " }),
      el("span", { className: letra === " " ? "l nombre" : "l", textContent: visible(letra) }), " ",
      el("span", { className: "v", textContent: pc < 1 ? "<1 %" : pc + " %" }), barra);
    b.addEventListener("click", () => { parar(); anadir(letra); $("candidatas").querySelector("button").focus({ preventScroll: true }); });
    return el("li", {}, b);
  }));
}
function anadir(letra) { texto += letra; pintar(); }
const rotular = () => { $("solo").setAttribute("aria-pressed", !!reloj); $("solo").textContent = reloj ? "Parar" : "Que siga solo"; };
function parar() { clearTimeout(reloj); reloj = null; rotular(); }
// Cada letra se señala un momento en la lista antes de escribirse: así se ve de dónde sale.
function paso() {
  if (texto.length > 400) texto = INICIO;
  const letra = sortear(ajustar(distribucion(texto), { temperatura: .6 }));
  [...$("candidatas").children].find(li => li.querySelector(".l").textContent === visible(letra))?.classList.add("sale");
  reloj = setTimeout(() => { anadir(letra); reloj = setTimeout(paso, 150); }, 130);
}
function seguir() { if (!reloj) { reloj = setTimeout(paso, 300); rotular(); } }
$("solo").addEventListener("click", () => { solo = false; reloj ? parar() : seguir(); });
$("reiniciar").addEventListener("click", () => { solo = false; parar(); texto = INICIO; pintar(); });
$("solo").disabled = $("reiniciar").disabled = false;
pintar();

// Al llegar ya está escribiendo. Se para si vas a elegir tú, y descansa cuando no se ve.
let solo = !matchMedia("(prefers-reduced-motion:reduce)").matches;
for (const suceso of ["pointerenter", "focusin", "touchstart"]) $("candidatas").addEventListener(suceso, () => { if (reloj) { solo = false; parar(); } }, { passive: true });
new IntersectionObserver(e => { if (e.at(-1).isIntersecting) { if (solo) seguir(); } else if (reloj) { solo = true; parar(); } }).observe($("visor"));
