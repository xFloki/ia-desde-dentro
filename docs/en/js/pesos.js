// Lee los pesos que deja herramientas/exportar_modelos.py: una escala por fila y enteros de 8 bits.
export async function cargarPesos(nombre) {
  const ruta = e => new URL(`../../datos/${nombre}.${e}`, import.meta.url);
  const [ficha, datos] = await Promise.all([fetch(ruta("json")).then(r => r.json()), fetch(ruta("bin")).then(r => r.arrayBuffer())]);
  const filas = ficha.formas.reduce((a, [f]) => a + f, 0), escalas = new Float32Array(datos, 0, filas), enteros = new Int8Array(datos, filas * 4);
  let f0 = 0, i = 0;
  const pesos = ficha.formas.map(([f, c]) => { const W = new Float32Array(f * c); for (let k = 0; k < f * c; k++) W[k] = enteros[i++] * escalas[f0 + Math.floor(k / c)]; f0 += f; return W; });
  return { ficha, pesos, resto: new Uint8Array(datos, filas * 4 + i) };
}
// y = xW + b, con x de n números. Se salta los ceros, que tras una ReLU son muchos.
export function densa(x, W, b, desde = 0, n = x.length) {
  const m = b.length, y = Float32Array.from(b);
  for (let i = 0; i < n; i++) { const v = x[desde + i]; if (v) for (let j = 0, k = i * m; j < m; j++) y[j] += v * W[k + j]; }
  return y;
}
export const relu = x => x.map(v => Math.max(0, v));
export const softmax = z => { const m = Math.max(...z), p = Array.from(z, v => Math.exp(v - m)), t = p.reduce((a, b) => a + b, 0); return p.map(v => v / t); };
