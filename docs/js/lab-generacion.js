import { distribucion, ajustar, sortear, escribir, semilla, visible } from "./modelo-quijote.js";
import { el } from "./web.js";
import { pasos } from "./pasos.js";
const $ = q => document.querySelector(q);
const num = (x, d) => x.toFixed(d).replace(".", ",");
const pct = x => x < .0005 ? "0 %" : num(x * 100, x < .1 ? 1 : 0) + " %";
const VISIBLES = 10;
function barras(ul, filas, { campo = "final", marca = true, elegida } = {}) {
  const max = Math.max(...filas.map(f => Math.max(f[campo], marca ? f.original : 0)));
  while (ul.children.length < VISIBLES) ul.append(el("li", {}, el("span", { className: "letra" }), el("span", { className: "pista-barra" }, el("i"), el("b")), el("span", { className: "valor" })));
  filas.slice(0, VISIBLES).forEach((f, i) => {
    const li = ul.children[i], [letra, pista, valor] = li.children, fuera = campo === "final" && !f.dentro;
    li.className = fuera ? "fuera" : f.letra === elegida ? "elegida" : "";
    letra.textContent = visible(f.letra);
    pista.children[0].style.width = (fuera ? f.caliente : f[campo]) / max * 100 + "%";
    pista.children[1].style.width = f.original / max * 100 + "%"; pista.children[1].hidden = !marca;
    valor.textContent = fuera ? "fuera" : pct(f[campo]);
  });
}
// Paso a paso
const base = distribucion("En un lugar de la ");
const fig = $("#paso-a-paso");
const recorte = ajustar(base, { temperatura: .7, topP: .8 });
const quedan = recorte.filter(f => f.dentro).length, tocada = sortear(recorte, semilla(11));
pasos(fig, [
  { titulo: "El modelo reparte", texto: "Hay varias letras razonables y ninguna pasa del 21 %. Aquí se ven las diez primeras.", a: {}, o: { marca: false } },
  { titulo: "La temperatura exagera o suaviza", texto: "Con T = 0,7 las favoritas suben y las demás bajan. La raya vertical recuerda dónde estaba cada una.", a: { temperatura: .7 } },
  { titulo: "Se recorta la cola", texto: `Con top-p = 0,8 se conservan las primeras letras que suman el 80 %. Quedan ${quedan}, que vuelven a repartirse el total.`, a: { temperatura: .7, topP: .8 } },
  { titulo: "Se sortea una", texto: `Ha salido la «${visible(tocada)}». Se añade al texto y todo empieza de nuevo con «En un lugar de la ${tocada}».`, a: { temperatura: .7, topP: .8 }, o: { elegida: tocada } },
], p => barras(fig.querySelector(".barras"), ajustar(base, p.a), p.o));
// Laboratorio
const lab = $("#lab"), [cI, cT, cK, cP] = ["#c-inicio", "#c-t", "#c-k", "#c-p"].map($);
const inicios = [...cI.options].map(o => o.textContent.trim() + " ");
const leer = () => ({ temperatura: +cT.value, topK: +cK.value > 10 ? Infinity : +cK.value, topP: +cP.value });
let tirada = 1;
function pintar() {
  const a = leer(), filas = ajustar(distribucion(inicios[cI.selectedIndex]), a);
  const [oT, oK, oP] = lab.querySelectorAll("output");
  oT.textContent = num(a.temperatura, 1); oK.textContent = a.topK === Infinity ? "todas" : a.topK; oP.textContent = num(a.topP, 2);
  cK.setAttribute("aria-valuetext", oK.textContent);
  barras(lab.querySelector(".barras"), filas);
  const d = filas.filter(f => f.dentro), v = visible(d[0].letra);
  lab.querySelector(".lamina-lectura").textContent = d.length === 1
    ? `Solo queda la «${v}»: no hay sorteo, saldrá siempre.`
    : `Siguen en juego ${d.length} de ${filas.length} letras. La favorita, «${v}», saldría ${Math.round(d[0].final * 100)} de cada 100 veces.`;
}
[cI, cT, cK, cP].forEach(c => c.addEventListener("input", pintar));
$("#escribir").addEventListener("click", () => { $("#salida").textContent = escribir(inicios[cI.selectedIndex], 150, leer(), semilla(tirada++)); });
$("#restablecer").addEventListener("click", () => { cI.selectedIndex = 0; cT.value = 1; cK.value = 11; cP.value = 1; pintar(); });
pintar();
