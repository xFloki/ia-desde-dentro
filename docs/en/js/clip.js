// El CLIP en miniatura del módulo 18: una red para imágenes de 10 × 10 y otra para frases, en el mismo espacio.
const carpeta = new URL("../../datos/", import.meta.url);
const [ficha, crudo] = await Promise.all([fetch(new URL("../datos/clip.json", import.meta.url)).then(r => r.json()), fetch(new URL("clip.bin", carpeta)).then(r => r.arrayBuffer())]);
export const { vocab, colores, figuras, retenidas, lado } = ficha;
const todo = new Float32Array(crudo); let o = 0;
const [W1, b1, W2, b2, T1, c1, T2, c2, escala] = ficha.formas.map(f => todo.subarray(o, o += f.reduce((a, b) => a * b, 1)));
function capa(x, W, b, relu) { const s = b.length, y = Float32Array.from(b); for (let i = 0; i < x.length; i++) if (x[i]) for (let j = 0; j < s; j++) y[j] += x[i] * W[i * s + j]; return relu ? y.map(v => Math.max(v, 0)) : y; }
const unidad = x => { const n = Math.sqrt(x.reduce((a, v) => a + v * v, 0) + 1e-6); return x.map(v => v / n); };
export const imagen = x => unidad(capa(capa(x, W1, b1, true), W2, b2));
// Las palabras que no conoce no cuentan: se devuelven aparte para avisar.
export function frase(texto) {
  const x = new Float32Array(vocab.length), raras = [];
  for (const p of texto.toLowerCase().split(/\s+/).filter(Boolean)) { const i = vocab.indexOf(p); i < 0 ? raras.push(p) : x[i] = 1; }
  return { v: unidad(capa(capa(x, T1, c1, true), T2, c2)), raras };
}
export const parecido = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
export const temperatura = Math.exp(escala[0]);
export const prueba = ficha.prueba;
// Como dibujar() de clip.py, sin el ruido.
export function dibujar(color, forma, azar = Math.random) {
  const [cf, cc] = [4 + azar(), 4 + azar()], r = 3 + azar(), x = new Float32Array(lado * lado * 3), [R, G, B] = colores[color];
  for (let f = 0; f < lado; f++) for (let c = 0; c < lado; c++) {
    const df = f - cf, dc = c - cc, a = Math.abs(df), b = Math.abs(dc);
    const dentro = { "circle": df * df + dc * dc < r * r, "square": Math.max(a, b) < r * .85, "triangle": df < r * .8 && b < (df + r) * .6, "cross": Math.min(a, b) < 1.1 && Math.max(a, b) < r }[forma];
    if (dentro) x.set([R, G, B], (f * lado + c) * 3);
  }
  return x;
}
