// El mapa del curso en la portada: se ilumina con lo que llevas hecho y dice qué te toca. Sin JavaScript, es un mapa de enlaces.
import * as temario from "./temario.js";
import { el, hechos } from "./web.js";
const $ = id => document.getElementById(id), { BLOQUES, RUTAS } = temario;
const mapa = $("mapa"), panel = $("mapa-panel"), nodos = [...mapa.querySelectorAll("li[data-n]")], caminos = [...mapa.querySelectorAll(".caminos path")];
const de = n => nodos.find(x => +x.dataset.n === n), antes = li => li.dataset.antes.split(" ").filter(Boolean).map(Number);
const info = new Map(BLOQUES.flatMap(([bloque, , modulos]) => modulos.map(([slug, titulo, pregunta]) => [slug, { bloque, titulo, pregunta }])));
const historia = JSON.parse(mapa.dataset.historia || "[]"), contados = () => new Set(leerObjeto("iadd-historia").hechos ?? []);
const CASOS = temario.CASOS ?? {}, resueltos = lista => { const v = leerObjeto("iadd-casos"); return lista.filter(([c]) => v[c]?.resuelto).length; };
let ya = hechos(), ruta = "", mirado = null, elegido = false; // elegido: lo ha pedido la persona; si no, el mapa propone

// --- estado de cada módulo ---
const hecho = li => ya.has(li.dataset.slug), toca = li => !hecho(li) && antes(li).every(n => hecho(de(n)));
const deRuta = clave => clave === "historia" ? historia.flatMap(([, ns]) => ns) : RUTAS[clave]?.[1] ?? [];
function propuesta() {
  const nums = deRuta(ruta);
  return nums.map(de).find(li => !hecho(li)) ?? (ruta ? de(nums.at(-1)) : nodos.find(toca) ?? nodos.at(-1));
}
function pintar() {
  const nums = deRuta(ruta), capitulosHechos = contados();
  if (ruta) mapa.dataset.ruta = ruta; else delete mapa.dataset.ruta;
  for (const li of nodos) {
    const n = +li.dataset.n, si = hecho(li), ahora = toca(li);
    li.classList.toggle("hecho", si); li.classList.toggle("toca", ahora); li.classList.toggle("en-ruta", nums.includes(n)); li.classList.toggle("mirado", li === mirado);
    li.querySelectorAll(".marca,.estado,.lupa").forEach(x => x.remove());
    const casos = CASOS[li.dataset.slug];
    if (casos) {
      const lupa = el("span", { className: "lupa" }), cerrados = resueltos(casos) === casos.length; lupa.setAttribute("aria-hidden", "true");
      lupa.innerHTML = '<svg viewBox="0 0 20 20"><circle cx="8.5" cy="8.5" r="5"/><path d="M12.3,12.3 L17,17"/></svg>'; lupa.classList.toggle("resuelta", cerrados);
      li.querySelector(".foto").append(lupa); li.querySelector("a").append(el("span", { className: "oculto estado", textContent: cerrados ? "Case solved" : "Has a case" }));
    }
    const capitulo = ruta === "historia" ? historia.findIndex(([, ns]) => ns.includes(n)) + 1 : 0;
    if (si || capitulo) { const m = el("span", { className: "marca", textContent: capitulo || "✓" }); m.setAttribute("aria-hidden", "true"); m.classList.toggle("contado", capitulo > 0 && capitulosHechos.has(historia[capitulo - 1][0])); li.querySelector(".foto").append(m); }
    if (si || ahora) li.querySelector("a").append(el("span", { className: "oculto estado", textContent: si ? "Done" : "You are here" }));
  }
  for (const p of caminos) p.classList.toggle("viva", hecho(de(+p.dataset.de)));
}

// --- panel ---
function mirar(li, pedido = true) {
  elegido = pedido; mirado = li; nodos.forEach(x => x.classList.toggle("mirado", x === li));
  const { slug } = li.dataset, { bloque, titulo, pregunta } = info.get(slug), si = hecho(li), cuantos = nodos.filter(hecho).length;
  const barra = el("progress", { max: nodos.length, value: cuantos }); barra.setAttribute("aria-label", "Modules done");
  const faltan = antes(li).map(de).filter(x => !hecho(x)).map(x => info.get(x.dataset.slug).titulo);
  const pide = si ? "" : !antes(li).length ? "You can start here." : !faltan.length ? "You already know what it needs." : `It is best to read first: ${faltan.join(", ")}.`;
  const despues = nodos.filter(x => antes(x).includes(+li.dataset.n)).map(x => info.get(x.dataset.slug).titulo);
  const marcar = el("button", { type: "button", className: "boton", textContent: si ? "✓ Done" : "I already know this" });
  marcar.setAttribute("aria-pressed", si); marcar.addEventListener("click", () => alternar(li));
  const practica = temario.PRACTICA?.[slug] ?? [], ejercicios = practica.filter(x => leerObjeto("iadd-practica")[x]).length;
  panel.replaceChildren(el("p", { className: "llevas", textContent: cuantos ? `You have done ${cuantos} of ${nodos.length} modules` : `${nodos.length} modules to light up` }), barra,
    el("p", { className: "donde", textContent: !pedido && cuantos < nodos.length ? "You are here" : bloque }), el("h3", { textContent: titulo }), el("p", { className: "pregunta", textContent: pregunta }),
    el("p", { className: "pide", textContent: practica.length ? `${pide} Exercises solved: ${ejercicios} of ${practica.length}.` : pide }),
    ...(despues.length ? [el("p", { className: "pide", textContent: `Next you will be ready for: ${despues.join(", ")}.` })] : []),
    ...(CASOS[slug] ?? []).map(caso => el("p", { className: "caso-de" }, el("a", { href: `casos/${caso[0]}.html`, textContent: resueltos([caso]) ? `Case solved: ${caso[1]}` : `Solve the case: ${caso[1]}` }))),
    el("div", { className: "fila" }, el("a", { className: "boton boton-principal", href: li.querySelector("a").getAttribute("href"), textContent: "Open the lesson" }), marcar));
  panel.hidden = false;
}
function leerObjeto(clave) { try { return JSON.parse(localStorage.getItem(clave)) ?? {}; } catch { return {}; } }
function alternar(li) {
  const { slug } = li.dataset; ya.has(slug) ? ya.delete(slug) : ya.add(slug);
  try { localStorage.setItem("iadd-hechos", JSON.stringify([...ya])); } catch { /* sin almacenamiento, dura hasta cerrar la página */ }
  pintar(); mirar(li); panel.querySelector("button").focus({ preventScroll: true });
}

// Con ratón o teclado, el panel sigue a lo que miras y el enlace abre la lección. Con el dedo, el primer toque mira y el segundo abre.
let espera, mirabaAlTocar = null;
for (const li of nodos) {
  const a = li.querySelector("a");
  a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { clearTimeout(espera); espera = setTimeout(() => mirar(li), 120); } });
  a.addEventListener("pointerleave", () => clearTimeout(espera));
  a.addEventListener("focus", () => { if (a.matches(":focus-visible")) mirar(li); });
  a.addEventListener("pointerdown", e => { mirabaAlTocar = e.pointerType === "mouse" ? li : elegido ? mirado : null; });
  a.addEventListener("click", e => { if (e.detail && mirabaAlTocar !== li) { e.preventDefault(); mirar(li); } });
}

// --- rutas ---
const claves = [["", "The whole map"], ...Object.entries(RUTAS).map(([clave, [nombre]]) => [clave, nombre]), ...(historia.length ? [["historia", "Story mode"]] : [])];
const botones = claves.map(([clave, nombre]) => {
  const b = el("button", { type: "button", className: "boton", textContent: nombre }); b.dataset.clave = clave;
  b.addEventListener("click", () => elegir(clave)); return b;
});
$("rutas").append(...botones);
function elegir(clave) {
  ruta = clave; botones.forEach(b => b.setAttribute("aria-pressed", b.dataset.clave === clave));
  const nums = deRuta(clave);
  $("ruta-lectura").textContent = !clave ? "" : clave === "historia" ? `The story has ${historia.length} chapters. The number on each module is the chapter that uses it.`
    : `${nums.length} modules, in this order: ${nums.join(", ")}.`;
  pintar(); mirar(propuesta(), false);
}
const ver = $("ver-historia");
if (ver) { if (contados().size) $("ir-historia").textContent = "Follow the story"; ver.hidden = false; ver.addEventListener("click", () => { elegir("historia"); $("rutas").scrollIntoView({ block: "center" }); }); }
elegir("");
// Al volver de una lección, o si la marcas en otra pestaña, el mapa se pone al día.
if (location.hash === "#mapa-historia" && historia.length) { elegir("historia"); $("temario").scrollIntoView(); }
const refrescar = () => { ya = hechos(); pintar(); mirar(elegido ? mirado : propuesta(), elegido); };
addEventListener("pageshow", e => { if (e.persisted) refrescar(); });
addEventListener("storage", e => { if (["iadd-hechos", "iadd-casos"].includes(e.key)) refrescar(); });
