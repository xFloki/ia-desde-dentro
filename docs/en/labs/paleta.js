// Los colores de tu foto con k-medias: se ve cada vuelta, la foto con k colores y la paleta. La foto no sale del navegador.
import { lamina, rango, boton, fila, lienzo, el, num, pct, miles, elegirArchivo, soltarEn, quieto } from "./base.js";
import { atardecer, kmedias } from "../js/paleta.js";
const L = lamina("paleta", "Get the palette of your photo");
let [alto, ancho, img] = atardecer(), nombre = "the example sunset", paso = null, vivo = 0, distintos = 0;
const pinta = (g, datos, x, y, w, h) => { const c = new OffscreenCanvas(ancho, alto), cc = c.getContext("2d"), d = cc.createImageData(ancho, alto); for (let i = 0; i < ancho * alto; i++) { d.data.set(datos.subarray(i * 3, i * 3 + 3), i * 4); d.data[i * 4 + 3] = 255; } cc.putImageData(d, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(c, x, y, w, h); };
const V = lienzo(L.vista, { proporcion: innerWidth < 640 ? 1.25 : .44, maximo: 900, etiqueta: "Your photo, the same photo with only k colours, and the palette" }, (g, W, H, T) => {
  const vertical = innerWidth < 640, hueco = 14, barra = 54, max = vertical ? [W, (H - barra - hueco * 2) / 2] : [(W - hueco) / 2, H - barra - hueco];
  const e = Math.min(max[0] / ancho, max[1] / alto), w = ancho * e, h = alto * e, a = vertical ? [(W - w) / 2, 0] : [(max[0] - w) / 2, 0], b = vertical ? [(W - w) / 2, h + hueco] : [max[0] + hueco + (max[0] - w) / 2, 0];
  pinta(g, img, a[0], a[1], w, h);
  if (!paso) return;
  const k = paso.colores.length / 3, nueva = new Uint8Array(img.length);
  for (let i = 0; i < ancho * alto; i++) for (let c = 0; c < 3; c++) nueva[i * 3 + c] = Math.round(paso.colores[paso.grupo[i] * 3 + c]);
  pinta(g, nueva, b[0], b[1], w, h);
  // La paleta: una franja por color, tan ancha como los píxeles que se lleva.
  const y = H - barra, orden = [...Array(k).keys()].sort((p, q) => paso.cuantos[q] - paso.cuantos[p]); let x = 0;
  for (const j of orden) { const f = paso.cuantos[j] / (ancho * alto) * W; g.fillStyle = `rgb(${[0, 1, 2].map(c => Math.round(paso.colores[j * 3 + c])).join(" ")})`; g.fillRect(x, y, f, barra); x += f; }
  g.strokeStyle = T.fuerte; g.lineWidth = 2; g.strokeRect(1, y, W - 2, barra - 1);
});
L.vista.append(el("p", { className: "pide-rag", textContent: "On the left (or above), the photo. Beside it, the same one with only those colours. Below, the palette: each strip is as wide as the number of pixels in its group." }));
soltarEn(L.figura, f => usar(f[0]));
const k = rango("How many colours", { min: 2, max: 16, valor: 6 }, () => buscar());
L.controles.append(k.nodo, fila(boton("Watch it round by round", () => buscar(), true), elegirArchivo("Use your photo", { accept: "image/*" }, f => usar(f[0])), boton("Example sunset", () => { [alto, ancho, img] = atardecer(); nombre = "the example sunset"; buscar(); }), boton("Again, starting differently", () => buscar(Math.floor(Math.random() * 1e6)))));
async function usar(f) {
  if (!f?.type.startsWith("image/")) return vivo++, L.leer("That is not an image. Try a photo in JPG or PNG.");
  try {
    const b = await createImageBitmap(f), e = Math.min(1, 120 / Math.max(b.width, b.height)); ancho = Math.max(1, Math.round(b.width * e)); alto = Math.max(1, Math.round(b.height * e));
    const c = new OffscreenCanvas(ancho, alto), g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, ancho, alto); g.drawImage(b, 0, 0, ancho, alto); const d = g.getImageData(0, 0, ancho, alto).data;
    img = new Uint8Array(ancho * alto * 3); for (let i = 0; i < ancho * alto; i++) img.set(d.subarray(i * 4, i * 4 + 3), i * 3);
    nombre = "your photo"; buscar();
  } catch { L.leer("I could not open that image. Try another one in JPG or PNG."); }
}
function buscar(semilla = 1, seguido = false) {
  const yo = ++vivo, pasos = kmedias(img, k.valor, semilla), vistas = new Set(); distintos = 0;
  for (let i = 0; i < img.length; i += 3) vistas.add(img[i] << 16 | img[i + 1] << 8 | img[i + 2]); distintos = vistas.size;
  let n = 0;
  const sigue = () => { if (yo !== vivo) return; const r = pasos.next(); if (r.done) return fin(n); paso = r.value; n++; V.pintar(); if (seguido) return sigue(); L.leer(`Round ${n}: each pixel goes with the most similar colour, and each colour moves to the average of its pixels. Average error: ${num(Math.sqrt(paso.error), 1)}.`); setTimeout(sigue, quieto() ? 0 : 420); };
  sigue();
}
function fin(n) {
  const bits = Math.ceil(Math.log2(k.valor)), quien = nombre;
  const parado = !paso.nuevo.every((x, i) => x === paso.colores[i]);
  const cabecera = parado ? `I stop after ${n} rounds, although some pixels still change group: the rest hardly moves any more.` : `Done in ${n} ${n === 1 ? "round" : "rounds"}: nobody changes group any more.`;
  if (distintos <= k.valor) return L.leer(`${cabecera} In ${quien} there was only ${distintos === 1 ? "one colour" : `${distintos} different colours`}: with ${k.valor} there is nothing to summarise. Try a real photo.`);
  L.leer(`${cabecera} In ${quien} there were ${miles(distintos)} different colours and now there are ${k.valor}. Each pixel no longer needs 24 bits, ${bits} are enough: it takes up ${pct(bits / 24)} of what it did. Nobody told it which colours to look for.`);
}
buscar(1, true); // al abrir se ve el resultado; las vueltas se ven al pedirlas
