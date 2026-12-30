// Las fichas de los proyectos guiados: marcan los pasos hechos en este navegador y siguen por donde ibas.
import { el } from "./web.js";
let hechos; try { hechos = JSON.parse(localStorage.getItem("iadd-practica")) ?? {}; } catch { hechos = {}; }
const T = { hecho: "Hecho", seguir: "Seguir", ver: "Volver a verlo" };
for (const ficha of document.querySelectorAll("[data-guiado-ficha]")) {
  const pasos = ficha.dataset.pasos.split(" "), ya = pasos.map(p => !!hechos[`guiados/${ficha.dataset.guiadoFicha}/${p}`]);
  [...ficha.querySelectorAll(".avance li")].forEach((li, i) => { if (ya[i]) { li.className = "hecho"; li.append(el("span", { className: "oculto", textContent: `, ${T.hecho}` })); } });
  if (ya.some(Boolean)) ficha.querySelector(".ir").textContent = ya.every(Boolean) ? T.ver : T.seguir;
}
