// Los colores de tu foto con k-medias: se ve cada vuelta, la foto con k colores y la paleta. La foto no sale del navegador.
import { lamina, rango, boton, fila, lienzo, el, num, pct, miles, elegirArchivo, soltarEn, quieto } from "./base.js";
import { atardecer, kmedias } from "../js/paleta.js";
const L = lamina("paleta", "Saca la paleta de tu foto");
let [alto, ancho, img] = atardecer(), nombre = "el atardecer de ejemplo", paso = null, vivo = 0, distintos = 0;
const pinta = (g, datos, x, y, w, h) => { const c = new OffscreenCanvas(ancho, alto), cc = c.getContext("2d"), d = cc.createImageData(ancho, alto); for (let i = 0; i < ancho * alto; i++) { d.data.set(datos.subarray(i * 3, i * 3 + 3), i * 4); d.data[i * 4 + 3] = 255; } cc.putImageData(d, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(c, x, y, w, h); };
const V = lienzo(L.vista, { proporcion: innerWidth < 640 ? 1.25 : .44, maximo: 900, etiqueta: "Tu foto, la misma foto con solo k colores y la paleta" }, (g, W, H, T) => {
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
L.vista.append(el("p", { className: "pide-rag", textContent: "A la izquierda (o arriba), la foto. A su lado, la misma con solo esos colores. Debajo, la paleta: cada franja es tan ancha como los píxeles de su grupo." }));
soltarEn(L.figura, f => usar(f[0]));
const k = rango("Cuántos colores", { min: 2, max: 16, valor: 6 }, () => buscar());
L.controles.append(k.nodo, fila(boton("Verlo vuelta a vuelta", () => buscar(), true), elegirArchivo("Usa tu foto", { accept: "image/*" }, f => usar(f[0])), boton("Atardecer de ejemplo", () => { [alto, ancho, img] = atardecer(); nombre = "el atardecer de ejemplo"; buscar(); }), boton("Otra vez, empezando distinto", () => buscar(Math.floor(Math.random() * 1e6)))));
async function usar(f) {
  if (!f?.type.startsWith("image/")) return vivo++, L.leer("Eso no es una imagen. Prueba con una foto en JPG o PNG.");
  try {
    const b = await createImageBitmap(f), e = Math.min(1, 120 / Math.max(b.width, b.height)); ancho = Math.max(1, Math.round(b.width * e)); alto = Math.max(1, Math.round(b.height * e));
    const c = new OffscreenCanvas(ancho, alto), g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, ancho, alto); g.drawImage(b, 0, 0, ancho, alto); const d = g.getImageData(0, 0, ancho, alto).data;
    img = new Uint8Array(ancho * alto * 3); for (let i = 0; i < ancho * alto; i++) img.set(d.subarray(i * 4, i * 4 + 3), i * 3);
    nombre = "tu foto"; buscar();
  } catch { L.leer("No he podido abrir esa imagen. Prueba con otra en JPG o PNG."); }
}
function buscar(semilla = 1, seguido = false) {
  const yo = ++vivo, pasos = kmedias(img, k.valor, semilla), vistas = new Set(); distintos = 0;
  for (let i = 0; i < img.length; i += 3) vistas.add(img[i] << 16 | img[i + 1] << 8 | img[i + 2]); distintos = vistas.size;
  let n = 0;
  const sigue = () => { if (yo !== vivo) return; const r = pasos.next(); if (r.done) return fin(n); paso = r.value; n++; V.pintar(); if (seguido) return sigue(); L.leer(`Vuelta ${n}: cada píxel se va con el color más parecido, y cada color se mueve a la media de los suyos. Error medio: ${num(Math.sqrt(paso.error), 1)}.`); setTimeout(sigue, quieto() ? 0 : 420); };
  sigue();
}
function fin(n) {
  const bits = Math.ceil(Math.log2(k.valor)), quien = nombre[0].toUpperCase() + nombre.slice(1);
  const parado = !paso.nuevo.every((x, i) => x === paso.colores[i]);
  const cabecera = parado ? `Paro en ${n} vueltas, aunque algún píxel aún cambia de grupo: el resto ya casi no se mueve.` : `Listo en ${n} ${n === 1 ? "vuelta" : "vueltas"}: ya nadie cambia de grupo.`;
  if (distintos <= k.valor) return L.leer(`${cabecera} ${quien} solo tenía ${distintos === 1 ? "un color" : `${distintos} colores distintos`}: con ${k.valor} no hay nada que resumir. Prueba con una foto de verdad.`);
  L.leer(`${cabecera} ${quien} tenía ${miles(distintos)} colores distintos y ahora ${k.valor}. Cada píxel ya no necesita 24 bits, le bastan ${bits}: ocupa un ${pct(bits / 24)} de lo que ocupaba. Nadie le dijo qué colores buscar.`);
}
buscar(1, true); // al abrir se ve el resultado; las vueltas se ven al pedirlas
