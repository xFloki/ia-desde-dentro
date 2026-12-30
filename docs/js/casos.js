// Lo que llevas resuelto de los casos, en su índice y en la portada.
import { el } from "./web.js";
let ya; try { ya = JSON.parse(localStorage.getItem("iadd-casos")) ?? {}; } catch { ya = {}; }
const T = { resuelto: "✓ Resuelto", medias: "A medias", llevas: (a, b) => `Llevas ${a} de ${b} casos resueltos.` };
const fichas = [...document.querySelectorAll("[data-caso-ficha]")];
for (const f of fichas) {
  const c = ya[f.dataset.casoFicha]; if (!c) continue;
  f.classList.toggle("resuelto", !!c.resuelto);
  if (c.resuelto || c.pistas?.length || c.fallos?.length) f.querySelector(".c-dif").append(el("span", { className: "c-estado", textContent: c.resuelto ? T.resuelto : T.medias }));
}
const llevas = document.getElementById("llevas"), cuantos = fichas.filter(f => f.classList.contains("resuelto")).length;
if (llevas && cuantos) { llevas.hidden = false; llevas.textContent = T.llevas(cuantos, fichas.length); }
