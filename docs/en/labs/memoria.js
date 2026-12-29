// Cuánta memoria ocupa un modelo y a qué velocidad puede escribir como mucho.
import { lamina, rango, lista, el, num, miles } from "./base.js";
// nombre, millones de parámetros, capas, cabezas de clave y valor, números por cabeza
const MODELOS = { mini: ["500 million (Qwen2.5 0.5B)", 494, 24, 2, 64], ocho: ["8 billion (Llama 3.1 8B)", 8030, 32, 8, 128], setenta: ["70 billion (Llama 3.1 70B)", 70550, 80, 8, 128] };
const EQUIPOS = { portatil: ["Laptop, 16 GB at about 80 GB/s", 16, 80], gpu: ["24 GB card at about 1,000 GB/s", 24, 1000], servidor: ["Server, 80 GB at about 3,300 GB/s", 80, 3300] };
const L = lamina("memoria", "Does it fit on my machine?");
const barra = el("div", { className: "apilada" }), escala = el("p", { className: "rotulo" }), leyendas = el("p", { className: "leyenda-lab" }, el("span", { className: "papel p2", textContent: "Weights" }), el("span", { className: "papel p3", textContent: "Key and value cache" })); L.vista.append(escala, barra, leyendas);
const modelo = lista("Model", Object.entries(MODELOS).map(([k, v]) => [k, v[0]]), pintar); modelo.valor = "ocho";
const equipo = lista("Machine", Object.entries(EQUIPOS).map(([k, v]) => [k, v[0]]), pintar);
const bits = lista("Bits per weight", [["16", "16"], ["8", "8"], ["4", "4"]], pintar); bits.valor = "4";
const ctx = rango("Text read", { min: 9, max: 17, valor: 13, formato: x => miles(2 ** x) + " tokens" }, pintar);
const gente = rango("Conversations at once", { min: 0, max: 7, valor: 0, formato: x => String(2 ** x) }, pintar);
function pintar() {
  const [, M, capas, kv, dim] = MODELOS[modelo.valor], [, GB, banda] = EQUIPOS[equipo.valor];
  const pesos = M * 1e6 * +bits.valor / 8 / 1e9, cache = 2 * capas * kv * dim * 2 * 2 ** ctx.valor * 2 ** gente.valor / 1e9, total = pesos + cache, tope = Math.max(GB, total) * 1.04;
  const parte = (c, v) => { const n = el("i", { className: c }); n.style.width = v / tope * 100 + "%"; return n; }, raya = el("b"); raya.style.left = GB / tope * 100 + "%";
  barra.replaceChildren(parte("f2", pesos), parte("f3", cache), raya); escala.textContent = `${num(total, 1)} GB. The line marks the machine's ${GB} GB.`;
  const cabe = total <= GB * .95;
  L.leer(`${num(pesos, 1)} GB of weights and ${num(cache, 1)} GB of cache${cache > pesos ? ", which already takes up more than the model" : ""}. ${cabe ? `It fits. For each token all the weights and the cache have to be read, so it will not go above about ${miles(Math.max(1, banda / total))} tokens per second and conversation.` : pesos > GB * .95 ? `Not even the weights alone fit. ${+bits.valor > 4 && pesos * 4 / +bits.valor < GB * .95 ? "Lower the bits." : "You need another machine or a smaller model."}` : "It does not fit. Shorten the text or serve fewer people."}`);
}
L.controles.append(modelo.nodo, equipo.nodo, bits.nodo, ctx.nodo, gente.nodo, el("p", { className: "ancho-total", style: "margin:0;font-size:1rem", textContent: "It is a back-of-the-envelope sum: the cache is in 16 bits and the program's own costs are missing. The speed is a ceiling, not a promise." }));
pintar();
