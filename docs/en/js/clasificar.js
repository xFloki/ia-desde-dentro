// El clasificador de proyectos/clasificador-de-mensajes, en JavaScript: mismos rasgos, mismo modelo.
export const plano = t => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
export const palabras = t => plano(t).match(/[a-z0-9]+/g) ?? [];
// [rasgo, palabras de las que sale]
export function rasgos(texto) {
  const p = palabras(texto), s = p.map((w, i) => [w, [i]]); for (let i = 1; i < p.length; i++) s.push([`${p[i - 1]} ${p[i]}`, [i - 1, i]]);
  p.forEach((w, i) => { w = `<${w}>`; for (const n of [3, 4, 5]) if (n < w.length) for (let j = 0; j + n <= w.length; j++) s.push(["~" + w.slice(j, j + n), [i]]); });
  return s;
}
const softmax = z => { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); };
// ejemplos: [{texto, etiqueta, veces?}]. Los que enseña la persona llevan veces: 3.
export function entrenar(ejemplos, { freno = 1e-3, pasos = 100, ritmo = 8 } = {}) {
  const clases = [...new Set(ejemplos.map(e => e.etiqueta))].sort(), C = clases.length, N = ejemplos.reduce((a, e) => a + (e.veces ?? 1), 0), en = new Map();
  for (const e of ejemplos) for (const r of new Set(rasgos(e.texto).map(x => x[0]))) en.set(r, (en.get(r) ?? 0) + (e.veces ?? 1));
  const columna = new Map(), idf = []; for (const [r, n] of en) if (n > 1) { columna.set(r, idf.length); idf.push(Math.log((1 + N) / (1 + n)) + 1); } // lo que solo sale una vez no enseña nada
  const vector = texto => {
    const n = new Map(); for (const [r] of rasgos(texto)) if (columna.has(r)) n.set(r, (n.get(r) ?? 0) + 1);
    const v = [...n].map(([r, k]) => [columna.get(r), (1 + Math.log(k)) * idf[columna.get(r)], r]), l = Math.sqrt(v.reduce((a, x) => a + x[1] ** 2, 0)) || 1; return v.map(([i, x, r]) => [i, x / l, r]);
  };
  const X = ejemplos.map(e => vector(e.texto)), Y = ejemplos.map(e => clases.indexOf(e.etiqueta)), W = new Float64Array(idf.length * C), b = new Float64Array(C);
  const notas = v => { const z = [...b]; for (const [i, x] of v) for (let c = 0; c < C; c++) z[c] += x * W[i * C + c]; return z; };
  for (let paso = 0; paso < pasos; paso++) {
    const E = X.map((v, k) => softmax(notas(v)).map((p, c) => (p - (c === Y[k])) * (ejemplos[k].veces ?? 1) / N));
    for (let i = 0; i < W.length; i++) W[i] -= ritmo * freno * W[i];
    X.forEach((v, k) => { for (const [i, x] of v) for (let c = 0; c < C; c++) W[i * C + c] -= ritmo * x * E[k][c]; });
    for (const e of E) for (let c = 0; c < C; c++) b[c] -= ritmo * e[c];
  }
  return {
    clases, probabilidades: texto => softmax(notas(vector(texto))),
    // Cuánto empuja cada palabra hacia la etiqueta c. En un modelo lineal la cuenta es exacta.
    empujes(texto, c) {
      const p = palabras(texto).map(() => 0), v = new Map(vector(texto).map(([i, x, r]) => { let m = 0; for (let k = 0; k < C; k++) m += W[i * C + k] / C; return [r, x * (W[i * C + c] - m)]; })), veces = new Map(), R = rasgos(texto);
      for (const [r] of R) veces.set(r, (veces.get(r) ?? 0) + 1);
      for (const [r, de] of R) for (const i of de) p[i] += (v.get(r) ?? 0) / veces.get(r) / de.length; return p;
    },
  };
}
// Cada ejemplo lo predice un modelo que no lo ha visto.
export function examinar(ejemplos, k = 5) {
  const cuenta = {}, grupo = ejemplos.map(e => (cuenta[e.etiqueta] = (cuenta[e.etiqueta] ?? -1) + 1) % k); let bien = 0;
  for (let g = 0; g < k; g++) { const m = entrenar(ejemplos.filter((_, i) => grupo[i] !== g)); ejemplos.forEach((e, i) => { if (grupo[i] === g) { const p = m.probabilidades(e.texto); bien += m.clases[p.indexOf(Math.max(...p))] === e.etiqueta; } }); }
  return bien / ejemplos.length;
}
// CSV sencillo: comillas, coma o punto y coma, con las columnas texto y etiqueta.
export function leerCsv(crudo) {
  const filas = [[""]]; let dentro = false; crudo = crudo.replace(/^\ufeff/, "").replace(/\r\n?/g, "\n"); const cabeza = crudo.split("\n", 1)[0], separa = [";", "\t"].find(s => cabeza.split(s).length > cabeza.split(",").length) ?? ",";
  for (let i = 0; i < crudo.length; i++) { const c = crudo[i], f = filas.at(-1); if (c === '"') { if (dentro && crudo[i + 1] === '"') { f[f.length - 1] += c; i++; } else dentro = !dentro; } else if (!dentro && c === separa) f.push(""); else if (!dentro && c === "\n") filas.push([""]); else f[f.length - 1] += c; }
  const [t, e] = ["texto", "etiqueta"].map(n => filas[0].findIndex(x => x.trim().toLowerCase() === n)); if (t < 0 || e < 0) throw new Error("The CSV needs the columns texto (text) and etiqueta (label) in its first line.");
  return filas.slice(1).map(f => ({ texto: (f[t] ?? "").trim(), etiqueta: (f[e] ?? "").trim() })).filter(x => x.texto && x.etiqueta);
}
