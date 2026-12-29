// Temario de la portada y rutas.
import { RUTAS } from "./temario.js";
import { el, hechos } from "./web.js";
const $ = id => document.getElementById(id);
const temario = $("temario");
const ya = hechos();
temario.querySelectorAll("li[data-slug]").forEach(li => { if (ya.has(li.dataset.slug)) li.querySelector(".t").after(el("span", { className: "hecho", textContent: "✓ Hecho" })); });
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
  temario.querySelectorAll("li[data-n]").forEach(li => { const k = nums.indexOf(+li.dataset.n); li.classList.toggle("en-ruta", k >= 0); li.style.setProperty("--orden", Math.max(k, 0)); });
  $("ruta-lectura").textContent = clave ? `${nums.length} módulos: ${nums.slice(0, -1).join(", ")} y ${nums.at(-1)}. Los tienes marcados en la lista.` : "";
}

// Los proyectos: pestañas con un marcador que viaja y un laboratorio que se descarga al elegirlo.
const quieto = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const tablado = $("tablado"), actos = [...tablado.querySelectorAll(".acto")];
const lista = el("div", { className: "pestanas" }), marca = el("span", { className: "resalte" }); let actual = -1;
lista.setAttribute("role", "tablist"); lista.setAttribute("aria-labelledby", "t-proyectos");
const pestanas = actos.map((acto, i) => {
  const b = el("button", { type: "button", id: "pestana-" + acto.id }, ...acto.querySelectorAll(":scope>svg"), el("b", { textContent: acto.dataset.nombre }), el("span", { textContent: acto.dataset.frase }));
  b.setAttribute("role", "tab"); b.setAttribute("aria-controls", acto.id);
  acto.setAttribute("role", "tabpanel"); acto.setAttribute("aria-labelledby", b.id);
  b.addEventListener("click", () => { mostrar(i); if (tablado.getBoundingClientRect().top < 0) tablado.scrollIntoView({ block: "start", behavior: quieto() ? "auto" : "smooth" }); });
  return b;
});
// Donde la lista no cabe entera, dice cuántos proyectos hay y deja pasar de uno a otro.
const cuantos = el("span", { textContent: "" }); cuantos.setAttribute("role", "status");
const pasar = (texto, nombre, d) => { const b = el("button", { type: "button", className: "boton", textContent: texto }); b.setAttribute("aria-label", nombre); b.addEventListener("click", () => mostrar((actual + d + actos.length) % actos.length)); return b; };
const paso = el("div", { className: "pasar-proyecto" }, pasar("Anterior", "Proyecto anterior", -1), cuantos, pasar("Siguiente", "Proyecto siguiente", 1));
lista.append(marca, ...pestanas); tablado.prepend(lista, paso); tablado.classList.add("con-pestanas");
function colocar() { const b = pestanas[actual]; marca.style.translate = `${b.offsetLeft}px ${b.offsetTop}px`; marca.style.width = b.offsetWidth + "px"; marca.style.height = b.offsetHeight + "px"; }
function mostrar(i, cargar = true) {
  const antes = actual; actual = i;
  pestanas.forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; actos[k].hidden = k !== i; });
  cuantos.textContent = `${i + 1} de ${actos.length}`; colocar();
  const b = pestanas[i]; if (lista.scrollWidth > lista.clientWidth) lista.scrollTo({ left: b.offsetLeft - (lista.clientWidth - b.offsetWidth) / 2, behavior: quieto() ? "auto" : "smooth" });
  if (cargar) montar(actos[i]);
  if (antes >= 0 && antes !== i && !quieto()) { // entra desde el lado de la pestaña pulsada
    const vertical = matchMedia("(min-width:64rem)").matches, d = Math.sign(i - antes) * 36;
    actos[i].animate([{ opacity: 0, translate: vertical ? `0 ${d}px` : `${d}px 0` }, { opacity: 1, translate: "0 0" }], { duration: 260, easing: "cubic-bezier(.2,.8,.3,1)" });
  }
}
function montar(acto) {
  if (acto.dataset.listo) return; acto.dataset.listo = "1";
  const figura = acto.querySelector(".lamina"); figura.firstElementChild.textContent = "Cargando…";
  import(`../labs/${figura.dataset.lab}.js`).catch(() => figura.replaceChildren(el("p", { textContent: "Este proyecto no se ha podido cargar aquí. En su página tienes el programa y cómo usarlo." })));
}
lista.addEventListener("keydown", e => {
  const n = actos.length, a = { ArrowRight: actual + 1, ArrowDown: actual + 1, ArrowLeft: actual - 1, ArrowUp: actual - 1, Home: 0, End: n - 1 }[e.key];
  if (a === undefined) return; e.preventDefault(); mostrar((a + n) % n); pestanas[actual].focus({ preventScroll: true });
});
const pedido = actos.findIndex(a => "#" + a.id === location.hash);
mostrar(Math.max(pedido, 0), false); new ResizeObserver(colocar).observe(lista);
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); montar(actos[actual]); } }, { rootMargin: "300px" }).observe(tablado);
requestAnimationFrame(() => requestAnimationFrame(() => lista.classList.add("viva"))); // el marcador no viaja al abrir la página

// La letra que eliges en la cabecera vuela hasta la frase.
$("candidatas").addEventListener("click", e => {
  const l = e.target.closest("button")?.querySelector(".l"); if (!l || quieto()) return;
  const a = l.getBoundingClientRect(), f = $("frase").getBoundingClientRect(), copia = el("span", { className: "vuela", textContent: l.textContent });
  copia.setAttribute("aria-hidden", "true"); Object.assign(copia.style, { left: a.left + "px", top: a.top + "px", fontSize: getComputedStyle(l).fontSize }); document.body.append(copia);
  const c = copia.getBoundingClientRect();
  copia.animate([{ translate: "0 0", scale: 1 }, { translate: `${f.right - c.width - a.left}px ${f.top + (f.height - c.height) / 2 - a.top}px`, scale: 1.5, opacity: .2 }], { duration: 280, easing: "cubic-bezier(.3,.1,.2,1)" }).finished.finally(() => copia.remove());
}, true);
