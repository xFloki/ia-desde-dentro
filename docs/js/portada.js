import { el, hechos } from "./web.js";
const $ = id => document.getElementById(id);
const quieto = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const curva = "cubic-bezier(.2,.8,.3,1)";

if (hechos().size) { $("empezar").textContent = "Seguir el curso"; $("empezar").href = "#temario"; }

// El muro: cada cuadro enseña una grabación de su proyecto. Se mueven unos pocos a la vez, por turnos.
const cuadros = [...$("muro").querySelectorAll("a")].map(a => ({ a, hueco: a.querySelector(".cuadro"), visto: false, turno: 0, video: null }));
let enMarcha = !quieto() && !navigator.connection?.saveData, turno = 0, encima = null;
const andando = () => cuadros.filter(c => c.video);
function poner(c) {
  if (c.video) return;
  const v = c.video = el("video", { muted: true, playsInline: true, src: new URL(`../clips/${c.a.dataset.clip}.mp4`, import.meta.url).href });
  v.setAttribute("aria-hidden", "true"); v.tabIndex = -1; c.turno = ++turno;
  v.addEventListener("playing", () => v.classList.add("vivo"));
  v.addEventListener("ended", () => { if (c === encima) { v.currentTime = 0; v.play().catch(() => {}); } else { quitar(c); llenar(); } });
  c.hueco.append(v); v.play().catch(() => quitar(c));
}
function quitar(c) { const v = c.video; if (!v) return; c.video = null; v.pause(); v.classList.remove("vivo"); setTimeout(() => v.remove(), 300); }
function llenar() {
  if (!enMarcha || $("taller").open) return;
  const cupo = innerWidth < 640 ? 2 : 4, libres = cuadros.filter(c => c.visto && !c.video).sort((x, y) => x.turno - y.turno);
  libres.slice(0, Math.max(0, cupo - andando().length)).forEach(poner);
}
const vigia = new IntersectionObserver(es => {
  for (const e of es) { const c = cuadros.find(c => c.hueco === e.target); c.visto = e.isIntersecting; if (!c.visto) quitar(c); }
  llenar();
}, { threshold: .6 });
for (const c of cuadros) {
  vigia.observe(c.hueco);
  const entra = () => { if (quieto() && !enMarcha) return; encima = c; poner(c); }, sale = () => { if (encima === c) encima = null; if (!enMarcha) quitar(c); };
  c.a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") entra(); }); c.a.addEventListener("pointerleave", sale);
  c.a.addEventListener("focus", () => { if (c.a.matches(":focus-visible")) entra(); }); c.a.addEventListener("blur", sale);
  c.a.addEventListener("click", e => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; e.preventDefault(); abrir(actos.findIndex(x => x.id === c.a.dataset.abre), c.hueco); });
}
const mover = $("mover"), rotular = () => { mover.textContent = enMarcha ? "Parar los vídeos" : "Mover los vídeos"; };
mover.addEventListener("click", () => { enMarcha = !enMarcha; rotular(); if (enMarcha) llenar(); else andando().forEach(quitar); });
rotular(); mover.hidden = false;

// El taller: el proyecto de verdad, encima de la página. El botón de atrás lo cierra.
const taller = $("taller"), actos = [...taller.querySelectorAll(".acto")]; let actual = -1;
function abrir(i, desde) {
  const antes = actual, acto = actos[actual = i]; actos.forEach((a, k) => { a.hidden = k !== i; });
  $("t-taller").textContent = acto.dataset.nombre; $("cual").textContent = `${i + 1} de ${actos.length}`;
  if (taller.open) history.replaceState(history.state, "", "#" + acto.id);
  else {
    if (location.hash !== "#" + acto.id) history.pushState({ taller: true }, "", "#" + acto.id);
    andando().forEach(quitar); taller.showModal();
  }
  $("tablado").scrollTop = 0; montar(acto); if (quieto()) return;
  if (desde) { // crece desde el cuadro que has pulsado
    const a = desde.getBoundingClientRect(), b = taller.getBoundingClientRect();
    taller.animate([{ transformOrigin: "0 0", transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, opacity: .4 }, { transformOrigin: "0 0", transform: "none", opacity: 1 }], { duration: 320, easing: curva });
  } else if (antes >= 0 && antes !== i) acto.animate([{ opacity: 0, translate: `${Math.sign(i - antes) * 36}px 0` }, { opacity: 1, translate: "0 0" }], { duration: 260, easing: curva });
}
function montar(acto) {
  if (acto.dataset.listo) return; acto.dataset.listo = "1";
  const figura = acto.querySelector(".lamina"); figura.firstElementChild.textContent = "Cargando…";
  import(`../labs/${figura.dataset.lab}.js`)
    .then(() => { if ("arranca" in acto.dataset && !quieto()) figura.querySelector(".lamina-controles .boton-principal")?.click(); }) // ya está en marcha cuando lo miras
    .catch(() => figura.replaceChildren(el("p", { textContent: "Este proyecto no se ha podido cargar aquí. En su página tienes el programa y cómo usarlo." })));
}
const pasar = d => abrir((actual + d + actos.length) % actos.length);
$("anterior").addEventListener("click", () => pasar(-1)); $("siguiente").addEventListener("click", () => pasar(1));
$("cerrar").addEventListener("click", () => taller.close());
taller.addEventListener("click", e => { if (e.target === taller) taller.close(); });
taller.addEventListener("close", () => {
  actos[actual].hidden = true; // los laboratorios se paran cuando no se ven
  if (history.state?.taller) history.back(); else if (location.hash.startsWith("#proyecto-")) history.replaceState(null, "", location.pathname + location.search);
  llenar();
});
const alAzar = $("al-azar"); alAzar.hidden = false;
alAzar.addEventListener("click", () => { let i; do i = Math.floor(Math.random() * actos.length); while (i === actual); abrir(i); });
function segunDireccion() {
  const i = actos.findIndex(a => "#" + a.id === location.hash);
  if (i < 0) { if (taller.open) taller.close(); } else if (!taller.open || i !== actual) abrir(i);
}
addEventListener("popstate", segunDireccion); segunDireccion();

// La letra que eliges en la cabecera vuela hasta la frase.
$("candidatas").addEventListener("click", e => {
  const l = e.target.closest("button")?.querySelector(".l"); if (!l || quieto()) return;
  const a = l.getBoundingClientRect(), f = $("frase").getBoundingClientRect(), copia = el("span", { className: "vuela", textContent: l.textContent });
  copia.setAttribute("aria-hidden", "true"); Object.assign(copia.style, { left: a.left + "px", top: a.top + "px", fontSize: getComputedStyle(l).fontSize }); document.body.append(copia);
  const c = copia.getBoundingClientRect();
  copia.animate([{ translate: "0 0", scale: 1 }, { translate: `${f.right - c.width - a.left}px ${f.top + (f.height - c.height) / 2 - a.top}px`, scale: 1.5, opacity: .2 }], { duration: 280, easing: "cubic-bezier(.3,.1,.2,1)" }).finished.finally(() => copia.remove());
}, true);
