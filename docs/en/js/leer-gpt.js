// Un GPT como el del módulo 7, ejecutado en el navegador con los pesos que se le digan, en 8 bits.
// Guarda claves y valores de lo ya leído (la caché del módulo 21), así que añadir una letra cuesta muy poco.
const carpeta = new URL("../../datos/", import.meta.url);
export function softmax(z) {
  const m = Math.max(...z), p = z.map(v => Math.exp(v - m)), t = p.reduce((a, b) => a + b, 0);
  return p.map(v => v / t);
}
export async function abrirGPT(nombre) {
  const [ficha, crudo] = await Promise.all([
    fetch(new URL(`${nombre}.json`, carpeta)).then(r => r.json()),
    fetch(new URL(`${nombre}.bin`, carpeta)).then(r => r.arrayBuffer()),
  ]);
  const { letras, d, cabezas, capas, contexto: CONTEXTO, n_vocab: V } = ficha;
  const LETRAS = [...letras], ID = new Map(LETRAS.map((l, i) => [l, i]));

  // Deshacer la cuantización: cada fila se multiplica por su escala.
  const pesos = (() => {
    const filas = ficha.formas.reduce((a, [f]) => a + f, 0);
    const escalas = new Float32Array(crudo, 0, filas), enteros = new Int8Array(crudo, filas * 4);
    let e = 0, q = 0;
    return ficha.formas.map(([f, c]) => {
      const W = new Float32Array(f * c);
      for (let i = 0; i < f; i++, e++) for (let j = 0; j < c; j++) W[i * c + j] = enteros[q++] * escalas[e];
      return W;
    });
  })();
  let i = 0;
  const tokens = pesos[i++], posiciones = pesos[i++];
  const bloques = Array.from({ length: capas }, () => ({ n1: pesos[i++], n2: pesos[i++], qkv: pesos[i++], sale: pesos[i++], sube: pesos[i++], baja: pesos[i++] }));
  const normaFinal = pesos[i++], cabeza = pesos[i++];

  function porMatriz(x, W, salida) {           // y = xW
    const y = new Float32Array(salida);
    for (let a = 0; a < x.length; a++) { const v = x[a]; if (v) for (let b = 0, k = a * salida; b < salida; b++, k++) y[b] += v * W[k]; }
    return y;
  }
  function norma(x, ganancia) {
    let s = 0; for (const v of x) s += v * v;
    s = 1 / Math.sqrt(s / x.length + 1e-5);
    return x.map((v, k) => v * s * ganancia[k]);
  }
  const D = d / cabezas;
  class Lectura {
    // apagadas: conjunto de «capa,cabeza» que no aportan nada (módulo 24). lente: guardar lo que diría tras cada capa.
    constructor({ apagadas = new Set(), lente = false } = {}) { this.apagadas = apagadas; this.lente = lente; this.ids = []; this.cache = bloques.map(() => ({ k: [], v: [] })); this.atencion = []; }
    leer(id) {                                 // añade una letra y devuelve los logits de la siguiente
      const t = this.ids.length;
      let x = tokens.slice(id * d, id * d + d).map((v, k) => v + posiciones[t * d + k]);
      this.ids.push(id);
      const miradas = []; this.capas = [];
      bloques.forEach((b, n) => {
        const y = porMatriz(norma(x, b.n1), b.qkv, 3 * d), { k, v } = this.cache[n];
        k.push(y.slice(d, 2 * d)); v.push(y.slice(2 * d));
        const mezcla = new Float32Array(d), porCabeza = [];
        for (let h = 0; h < cabezas; h++) {
          const o = h * D, z = new Float32Array(t + 1);
          for (let s = 0; s <= t; s++) { let a = 0; for (let j = 0; j < D; j++) a += y[o + j] * k[s][o + j]; z[s] = a / Math.sqrt(D); }
          const p = softmax(z);
          if (!this.apagadas.has(`${n},${h}`)) for (let s = 0; s <= t; s++) for (let j = 0; j < D; j++) mezcla[o + j] += p[s] * v[s][o + j];
          porCabeza.push(p);
        }
        miradas.push(porCabeza);
        const a = porMatriz(mezcla, b.sale, d); x = x.map((e, j) => e + a[j]);
        const m = porMatriz(porMatriz(norma(x, b.n2), b.sube, 4 * d).map(e => Math.max(e, 0)), b.baja, d); x = x.map((e, j) => e + m[j]);
        if (this.lente) this.capas.push(porMatriz(norma(x, normaFinal), cabeza, V));
      });
      this.atencion.push(miradas);             // [posición][capa][cabeza] → pesos sobre las anteriores
      this.logits = porMatriz(norma(x, normaFinal), cabeza, V);
      return this.logits;
    }
  }

  // Última lectura guardada: si el texto solo ha crecido, se aprovecha.
  let actual = new Lectura();
  const codificar = texto => [...texto].map(l => ID.get(l)).filter(x => x !== undefined);
  const letra = id => LETRAS[id];
  function lectura(texto) {
    let ids = codificar(texto);
    if (!ids.length) ids = [ID.get("\n")];
    // Al pasarse del contexto se olvida el principio, de 32 en 32 letras para no releer cada vez.
    if (ids.length > CONTEXTO) ids = ids.slice(Math.ceil((ids.length - CONTEXTO) / 32) * 32);
    if (actual.ids.length > ids.length || actual.ids.some((x, j) => x !== ids[j])) actual = new Lectura();
    for (const id of ids.slice(actual.ids.length)) actual.leer(id);
    return actual;
  }
  function distribucion(texto) {
    const p = softmax(lectura(texto).logits);
    return [...p].map((v, j) => [LETRAS[j], v]).sort((a, b) => b[1] - a[1]);
  }
  // LoRA (módulo 9): W + fuerza · escala · A·B en cada matriz, con A y B diminutas. Con fuerza 0 vuelve el original.
  const originales = bloques.map(b => ({ ...b })), NOMBRE = { qkv: "qkv", salida: "sale", sube: "sube", baja: "baja" };
  async function cargarAdaptador(nombre) {
    const [f, crudo] = await Promise.all([fetch(new URL(`${nombre}.json`, carpeta)).then(r => r.json()), fetch(new URL(`${nombre}.bin`, carpeta)).then(r => r.arrayBuffer())]);
    const todo = new Float32Array(crudo), r = f.rango; let o = 0;
    const cambios = bloques.map((b, n) => Object.fromEntries(f.capas.map(c => {
      const W = originales[n][NOMBRE[c]], salida = { qkv: 3 * d, salida: d, sube: 4 * d, baja: d }[c], entrada = W.length / salida;
      const A = todo.subarray(o, o += entrada * r), B = todo.subarray(o, o += r * salida), delta = new Float32Array(W.length);
      for (let i = 0; i < entrada; i++) for (let k = 0; k < r; k++) { const a = A[i * r + k] * f.escala; for (let j = 0; j < salida; j++) delta[i * salida + j] += a * B[k * salida + j]; }
      return [NOMBRE[c], delta];
    })));
    return { ficha: f, cambios };
  }
  function ajustar(adaptador, fuerza) {
    bloques.forEach((b, n) => { for (const [c, delta] of Object.entries(adaptador?.cambios[n] ?? {})) b[c] = fuerza ? originales[n][c].map((w, k) => w + fuerza * delta[k]) : originales[n][c]; });
    actual = new Lectura();
  }
  return { ficha, letras, d, cabezas, capas, CONTEXTO, V, Lectura, codificar, letra, lectura, distribucion, cargarAdaptador, ajustar };
}
