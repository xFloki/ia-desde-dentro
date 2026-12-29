// Cuánta memoria ocupa un modelo y a qué velocidad puede escribir como mucho.
import { lamina, rango, lista, el, num, miles } from "./base.js";
// nombre, millones de parámetros, capas, cabezas de clave y valor, números por cabeza
const MODELOS = { mini: ["500 millones (Qwen2.5 0.5B)", 494, 24, 2, 64], ocho: ["8.000 millones (Llama 3.1 8B)", 8030, 32, 8, 128], setenta: ["70.000 millones (Llama 3.1 70B)", 70550, 80, 8, 128] };
const EQUIPOS = { portatil: ["Portátil, 16 GB a unos 80 GB/s", 16, 80], gpu: ["Tarjeta de 24 GB a unos 1.000 GB/s", 24, 1000], servidor: ["Servidor, 80 GB a unos 3.300 GB/s", 80, 3300] };
const L = lamina("memoria", "¿Cabe en mi equipo?");
const barra = el("div", { className: "apilada" }), escala = el("p", { className: "rotulo" }), leyendas = el("p", { className: "leyenda-lab" }, el("span", { className: "papel p2", textContent: "Pesos" }), el("span", { className: "papel p3", textContent: "Caché de claves y valores" })); L.vista.append(escala, barra, leyendas);
const modelo = lista("Modelo", Object.entries(MODELOS).map(([k, v]) => [k, v[0]]), pintar); modelo.valor = "ocho";
const equipo = lista("Equipo", Object.entries(EQUIPOS).map(([k, v]) => [k, v[0]]), pintar);
const bits = lista("Bits por peso", [["16", "16"], ["8", "8"], ["4", "4"]], pintar); bits.valor = "4";
const ctx = rango("Texto leído", { min: 9, max: 17, valor: 13, formato: x => miles(2 ** x) + " tokens" }, pintar);
const gente = rango("Conversaciones a la vez", { min: 0, max: 7, valor: 0, formato: x => String(2 ** x) }, pintar);
function pintar() {
  const [, M, capas, kv, dim] = MODELOS[modelo.valor], [, GB, banda] = EQUIPOS[equipo.valor];
  const pesos = M * 1e6 * +bits.valor / 8 / 1e9, cache = 2 * capas * kv * dim * 2 * 2 ** ctx.valor * 2 ** gente.valor / 1e9, total = pesos + cache, tope = Math.max(GB, total) * 1.04;
  const parte = (c, v) => { const n = el("i", { className: c }); n.style.width = v / tope * 100 + "%"; return n; }, raya = el("b"); raya.style.left = GB / tope * 100 + "%";
  barra.replaceChildren(parte("f2", pesos), parte("f3", cache), raya); escala.textContent = `${num(total, 1)} GB. La raya marca los ${GB} GB del equipo.`;
  const cabe = total <= GB * .95;
  L.leer(`${num(pesos, 1)} GB de pesos y ${num(cache, 1)} GB de caché${cache > pesos ? ", que ya ocupa más que el modelo" : ""}. ${cabe ? `Cabe. Para cada token hay que leer todos los pesos y la caché, así que no pasará de unos ${miles(Math.max(1, banda / total))} tokens por segundo y conversación.` : pesos > GB * .95 ? `No caben ni los pesos solos. ${+bits.valor > 4 && pesos * 4 / +bits.valor < GB * .95 ? "Baja los bits." : "Hace falta otro equipo o un modelo más pequeño."}` : "No cabe. Acorta el texto o atiende a menos gente."}`);
}
L.controles.append(modelo.nodo, equipo.nodo, bits.nodo, ctx.nodo, gente.nodo, el("p", { className: "ancho-total", style: "margin:0;font-size:1rem", textContent: "Es una cuenta de servilleta: la caché va en 16 bits y faltan los gastos del programa. La velocidad es un techo, no una promesa." }));
pintar();
