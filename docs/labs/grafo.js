// Etiquetas que se contagian por los enlaces de un grafo, y lo que pasa cuando todo se mezcla.
import { lamina, segmentos, boton, fila, azar, el, num, plural, leyenda } from "./base.js";
const L = lamina("grafo", "Contagia una etiqueta por los enlaces");
const R = azar(5), N = 24, bando = Array.from({ length: N }, (_, i) => i < 12 ? 0 : 1), pos = [], enlaces = [];
for (let i = 0; i < N; i++) { // dos grupos, cada nodo lejos de los demás
  let p; for (let k = 0; k < 400; k++) { p = [(bando[i] ? 54 : 6) + R() * 40, 8 + R() * 84]; if (pos.every(q => Math.hypot((q[0] - p[0]) * 1.6, q[1] - p[1]) > 17 - k / 40)) break; } pos.push(p);
}
const lejos = (i, j) => Math.hypot((pos[i][0] - pos[j][0]) * 1.6, pos[i][1] - pos[j][1]), unir = (i, j) => { if (!enlaces.some(([a, b]) => a === Math.min(i, j) && b === Math.max(i, j))) enlaces.push([Math.min(i, j), Math.max(i, j)]); };
for (let i = 0; i < N; i++) { const suyos = pos.map((_, j) => j).filter(j => j !== i && bando[j] === bando[i]).sort((a, b) => lejos(i, a) - lejos(i, b)); suyos.slice(0, 3).forEach(j => unir(i, j)); }
const unidos = b => { const vistos = new Set([b * 12]); for (let k = 0; k < N; k++) for (const [i, j] of enlaces) { if (vistos.has(i)) vistos.add(j); if (vistos.has(j)) vistos.add(i); } return vistos; };
for (const b of [0, 1]) for (let v = unidos(b); v.size < 12; v = unidos(b)) { let m = null; for (const i of v) for (let j = b * 12; j < b * 12 + 12; j++) if (!v.has(j) && (!m || lejos(i, j) < lejos(...m))) m = [i, j]; unir(...m); }
const cruces = []; for (let i = 0; i < 12; i++) for (let j = 12; j < N; j++) cruces.push([i, j]); cruces.sort((a, b) => lejos(...a) - lejos(...b)); [cruces[0], cruces.find(c => !c.some(n => cruces[0].includes(n)))].forEach(c => unir(...c));
const vecinos = pos.map((_, i) => enlaces.filter(e => e.includes(i)).map(e => e[0] === i ? e[1] : e[0]));
const caja = el("div", { className: "grafo" }), svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("viewBox", "0 0 100 100"); svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("aria-hidden", "true");
for (const [i, j] of enlaces) { const l = document.createElementNS(svg.namespaceURI, "line"); ["x1", "y1", "x2", "y2"].forEach((a, k) => l.setAttribute(a, pos[k < 2 ? i : j][k % 2])); svg.append(l); }
const nodos = pos.map(([x, y], i) => { const b = el("button", { type: "button" }); b.style.left = x + "%"; b.style.top = y + "%"; b.addEventListener("click", () => { fija[i] = fija[i] === 0 ? 1 : fija[i] === 1 ? null : 0; empezar(false); }); return b; });
caja.append(svg, ...nodos); L.vista.append(caja, leyenda([[1, "Tema A"], [3, "Tema B"]]));
let fija = Array(N).fill(null), valor, vueltas; // valor: −1 es A, 1 es B, 0 no se sabe
const modo = segmentos("Las etiquetas que pones", [["si", "No cambian"], ["no", "Se mezclan como las demás"]], "si", () => empezar(false));
function empezar(limpio) { if (limpio) { fija = Array(N).fill(null); fija[3] = 0; fija[17] = 1; } valor = fija.map(f => f === null ? 0 : f ? 1 : -1); vueltas = 0; pintar(); }
function vuelta(n) { for (; n--; vueltas++) valor = valor.map((v, i) => modo.valor === "si" && fija[i] !== null ? v : (v + vecinos[i].reduce((s, j) => s + valor[j], 0)) / (1 + vecinos[i].length)); pintar(); }
function pintar() {
  const fuerza = Math.max(...valor.map(Math.abs), 1e-9);
  nodos.forEach((b, i) => {
    const v = valor[i], sabe = Math.abs(v) > 1e-9, p = Math.round((.25 + .75 * Math.min(1, Math.abs(v) / (modo.valor === "si" ? fuerza : 1))) * 100);
    b.style.background = sabe ? `color-mix(in srgb,var(--dato-${v < 0 ? 1 : 3}) ${p}%,var(--fondo))` : "var(--fondo)"; b.classList.toggle("fija", fija[i] !== null); b.style.color = `var(--${sabe && p > 60 ? "fondo" : "tinta"})`; b.textContent = fija[i] === null ? "" : "AB"[fija[i]];
    b.setAttribute("aria-label", `Nodo ${i + 1}: ${fija[i] !== null ? "etiqueta puesta, " : ""}${!sabe ? "no se sabe" : `${v < 0 ? "tema A" : "tema B"}, ${num(Math.abs(v))}`}`);
  });
  const puestas = fija.filter(f => f !== null).length, sinSaber = valor.filter(v => Math.abs(v) < 1e-9).length, bien = valor.filter((v, i) => Math.abs(v) > 1e-9 && (v > 0) === !!bando[i]).length, abanico = Math.max(...valor) - Math.min(...valor);
  L.leer(!puestas ? "Pulsa un nodo para ponerle el tema A; otra vez, el B; otra, nada." : !vueltas ? `${plural(puestas, "nodo tiene", "nodos tienen")} etiqueta. Da una vuelta: cada nodo hará la media con sus vecinos.` :
    `${plural(vueltas, "vuelta", "vueltas")}. ${sinSaber ? `A ${plural(sinSaber, "nodo", "nodos")} aún no le${sinSaber === 1 ? "" : "s"} ha llegado nada. ` : `Acierta ${bien} de ${N}. `}${modo.valor === "no" ? `Entre el nodo más A y el más B hay una distancia de ${num(abanico)}${abanico < .1 ? ": ya casi no se distinguen. Es el sobresuavizado." : ", y baja en cada vuelta."}` : sinSaber ? "" : "Las etiquetas puestas siguen tirando de los demás."}`);
}
L.controles.append(el("div", { className: "control ancho-total" }, "Las etiquetas que pones", modo.nodo), fila(boton("Dar una vuelta", () => vuelta(1), true), boton("Diez vueltas", () => vuelta(10)), boton("Empezar de nuevo", () => empezar(true)), boton("Quitar etiquetas", () => { fija = Array(N).fill(null); empezar(false); })));
empezar(true);
