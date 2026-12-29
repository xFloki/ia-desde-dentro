// Mapa de 84 palabras. Las distancias de verdad se calculan con los 384 números; el dibujo los aplasta a dos.
import { lamina, lista, lienzo, boton, fila, el, num, limitar } from "./base.js";
const L = lamina("embeddings", "Who lives near whom?");
const { grupos: enEspanol, xy, similitud } = await fetch(new URL("../../datos/palabras.json", import.meta.url)).then(r => r.json());
// The model was given the Spanish words; these are their translations, in the same order.
const palabras = ["dog", "cat", "horse", "cow", "tiger", "lion", "eagle", "shark", "whale", "mouse", "hen", "snake", "bread", "cheese", "apple", "orange", "omelette", "paella", "chocolate", "coffee", "wine", "salad", "soup", "ice cream", "Madrid", "Barcelona", "Seville", "Paris", "London", "Rome", "Tokyo", "Buenos Aires", "Berlin", "Lima", "doctor", "nurse", "teacher", "engineer", "lawyer", "cook", "firefighter", "journalist", "carpenter", "painter", "joy", "sadness", "fear", "anger", "surprise", "love", "jealousy", "calm", "pride", "shame", "car", "train", "plane", "ship", "bicycle", "bus", "underground", "helicopter", "lorry", "motorbike", "computer", "telephone", "internet", "robot", "program", "screen", "keyboard", "satellite", "algorithm", "data", "football", "basketball", "tennis", "swimming", "cycling", "athletics", "chess", "boxing", "skiing", "gymnastics"];
const traduce = {"animales": "animals", "comida": "food", "ciudades": "cities", "oficios": "jobs", "emociones": "emotions", "transporte": "transport", "tecnología": "technology", "deporte": "sport"}, grupos = enEspanol.map(g => traduce[g] ?? g);
const xs = xy.map(p => p[0]), ys = xy.map(p => p[1]);
const [ax, bx, ay, by] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
let sel = Math.max(0, palabras.indexOf("joy"));
const vecinos = i => palabras.map((_, j) => j).filter(j => j !== i).sort((a, b) => similitud[i][b] - similitud[i][a]);
const forma = (g, k, x, y, r, c) => { g.fillStyle = c; g.beginPath(); const n = [0, 4, 3, 6, 5][k % 5]; if (!n) g.arc(x, y, r, 0, 7); else for (let i = 0; i < n; i++) g.lineTo(x + r * 1.2 * Math.sin(6.283 * i / n), y - r * 1.2 * Math.cos(6.283 * i / n)); g.closePath(); g.fill(); };
let sitios = [];
const V = lienzo(L.vista, { proporcion: innerWidth < 640 ? 1.05 : .72, etiqueta: "Map of words in two dimensions, with the chosen one linked to its five neighbours" }, (g, W, H, T) => {
  const m = W < 480 ? 26 : 46; sitios = xy.map(([x, y]) => [m + (x - ax) / (bx - ax) * (W - 2 * m), H - m * .7 - (y - ay) / (by - ay) * (H - 1.4 * m)]);
  const cinco = vecinos(sel).slice(0, 5), [sx, sy] = sitios[sel];
  cinco.forEach((j, k) => { g.strokeStyle = T.tinta; g.lineWidth = 3.2 - k * .5; g.beginPath(); g.moveTo(sx, sy); g.lineTo(...sitios[j]); g.stroke(); });
  const r = W < 480 ? 4.5 : 6, mismo = i => grupos[i] === grupos[sel];
  sitios.forEach(([x, y], i) => { if (!mismo(i) && !cinco.includes(i)) forma(g, 0, x, y, r * .6, T.fuerte); });
  sitios.forEach(([x, y], i) => { if (mismo(i)) forma(g, 0, x, y, r, T.d1); else if (cinco.includes(i)) forma(g, 1, x, y, r, T.d4); });
  g.textAlign = "center"; const puestas = [];
  const escribir = (i, fuerte) => {
    const t = palabras[i]; g.font = `${fuerte ? 600 : 500} ${fuerte ? 17 : W < 480 ? 12 : 14}px Gabarito, sans-serif`; const w = g.measureText(t).width;
    const x = limitar(sitios[i][0], w / 2 + 6, W - w / 2 - 6);
    for (const y of [sitios[i][1] - 10, sitios[i][1] + 20, sitios[i][1] - 28, sitios[i][1] + 38]) {
      const c = [x - w / 2 - 4, y - 14, w + 8, 19]; if (puestas.some(p => c[0] < p[0] + p[2] && p[0] < c[0] + c[2] && c[1] < p[1] + p[3] && p[1] < c[1] + c[3]) || y < 14 || y > H - 4) continue;
      puestas.push(c); if (i === sel) { g.fillStyle = T.marcador; g.fillRect(...c); g.fillStyle = "#16213D"; } else { if (fuerte) { g.fillStyle = T.panel; g.fillRect(...c); } g.fillStyle = fuerte ? T.tinta : T.suave; } g.fillText(t, x, y); return;
    }
  };
  escribir(sel, true); cinco.forEach(j => escribir(j, true)); const resto = palabras.map((_, i) => i).filter(i => i !== sel && !cinco.includes(i)); resto.filter(mismo).forEach(i => escribir(i, false));
  if (W >= 480) resto.filter(i => !mismo(i)).forEach(i => escribir(i, false));
});
V.c.style.cursor = "pointer";
V.c.addEventListener("click", e => { const r = V.c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; sel = sitios.map((s, i) => [Math.hypot(s[0] - x, s[1] - y), i]).sort((a, b) => a[0] - b[0])[0][1]; pintar(); });
const orden = palabras.map((p, i) => [String(i), p]).sort((a, b) => a[1].localeCompare(b[1], "en"));
const cual = lista("Word (the model read it in Spanish)", orden, v => { sel = +v; pintar(); }), otra = lista("Compare it with", orden, pintar);
otra.valor = palabras.indexOf("tristeza");
const nombres = el("p", { className: "leyenda-lab" }); L.vista.append(nombres);
function pintar() {
  cual.valor = sel; const v = vecinos(sel), j = +otra.valor, puesto = v.indexOf(j) + 1;
  L.leer(`The words most similar to "${palabras[sel]}" are ${v.slice(0, 5).map(i => `${palabras[i]} (${num(similitud[sel][i])})`).join(", ")}. ${j === sel ? "" : `"${palabras[j]}" is number ${puesto} of ${v.length}, with ${num(similitud[sel][j])}.`}`);
  const fuera = v.slice(0, 5).filter(i => grupos[i] !== grupos[sel]).length;
  nombres.replaceChildren(...[[1, `Same group: ${grupos[sel]}`], ...(fuera ? [[4, "Neighbour from another group"]] : [])].map(([p, t]) => el("span", { className: `papel p${p}`, textContent: t })));
  V.pintar();
}
L.controles.append(cual.nodo, otra.nodo, fila(boton("One at random", () => { sel = Math.floor(Math.random() * palabras.length); pintar(); })));
pintar();
