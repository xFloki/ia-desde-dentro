// El buscador y el copista de proyectos/chat-con-documentos, en JavaScript.
const VACIAS = new Set("a al con cual cuando cuanto de del el en es esta la las lo los me mi no o para por que quien se si sin su un una y ya hay hago hace hacer puedo tengo the an of to in is are and or what which who how when where do does did can my your it on for with at".split(" "));
export const palabras = t => (t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").match(/[a-z]+-\d+|[a-z]+|\d+/g) ?? []).filter(p => !VACIAS.has(p)).map(p => p.length > 4 ? p.replace(/(es|s)$/, "") : p);
export class BM25 {
  constructor(textos, k1 = 1.5, b = .75) {
    this.docs = textos.map(t => { const m = new Map(); for (const p of palabras(t)) m.set(p, (m.get(p) ?? 0) + 1); return m; });
    this.largos = this.docs.map(d => [...d.values()].reduce((a, x) => a + x, 0)); this.media = this.largos.reduce((a, x) => a + x, 0) / textos.length; Object.assign(this, { k1, b });
    const f = new Map(); for (const d of this.docs) for (const p of d.keys()) f.set(p, (f.get(p) ?? 0) + 1); this.idf = new Map([...f].map(([p, n]) => [p, Math.log(1 + (textos.length - n + .5) / (n + .5))]));
  }
  puntuar(pregunta) { const q = palabras(pregunta); return this.docs.map((d, i) => q.reduce((s, p) => { const f = d.get(p); return f ? s + this.idf.get(p) * f * (this.k1 + 1) / (f + this.k1 * (1 - this.b + this.b * this.largos[i] / this.media)) : s; }, 0)); }
}
// Deja un texto listo para trocear. El HTML se lee con el propio navegador, sin ejecutar nada.
export function limpiar(nombre, texto) {
  texto = texto.replace(/^\ufeff/, "").replace(/\r\n?/g, "\n");
  if (/\.html?$/i.test(nombre)) { const d = new DOMParser().parseFromString(texto, "text/html"); d.querySelectorAll("script,style,noscript").forEach(n => n.remove()); d.querySelectorAll("h1,h2,h3,h4,h5,h6").forEach(h => h.replaceWith(`\n\n${"#".repeat(+h.tagName[1])} ${h.textContent.trim()}\n\n`)); d.querySelectorAll("p,div,li,tr,br,section,article").forEach(n => n.before("\n\n")); d.querySelectorAll("td,th").forEach(n => n.before(" | ")); texto = d.body.textContent.replace(/[ \t]+/g, " ").replace(/^ ?\| /gm, "").replace(/\n\s*\n+/g, "\n\n"); }
  return texto.trim();
}
// Un .docx es un .zip con un XML dentro. Se busca en el índice del .zip, se descomprime y se quedan párrafos, títulos y tablas.
export async function leerWord(f) {
  const b = await f.arrayBuffer(), v = new DataView(b), letras = new TextDecoder(); let i = b.byteLength - 22; while (i >= 0 && v.getUint32(i, true) !== 0x06054b50) i--; if (i < 0) throw new Error("This is not a .docx file");
  for (let n = v.getUint16(i + 10, true), p = v.getUint32(i + 16, true); n--; p += 46 + v.getUint16(p + 28, true) + v.getUint16(p + 30, true) + v.getUint16(p + 32, true)) {
    if (letras.decode(new Uint8Array(b, p + 46, v.getUint16(p + 28, true))) !== "word/document.xml") continue;
    const q = v.getUint32(p + 42, true), datos = new Blob([new Uint8Array(b, q + 30 + v.getUint16(q + 26, true) + v.getUint16(q + 28, true), v.getUint32(p + 20, true))]);
    const xml = await new Response(v.getUint16(p + 10, true) ? datos.stream().pipeThrough(new DecompressionStream("deflate-raw")) : datos).text();
    const hijos = (x, t) => [...x.getElementsByTagName(t)], texto = x => hijos(x, "*").map(n => n.nodeName === "w:t" ? n.textContent : /^w:(tab|br)$/.test(n.nodeName) ? " " : "").join("").trim();
    const piezas = x => [...x.children].flatMap(h => h.nodeName === "w:sdt" ? [...h.children].filter(c => c.nodeName === "w:sdtContent").flatMap(piezas) : [h]);
    return piezas(hijos(new DOMParser().parseFromString(xml, "application/xml"), "w:body")[0]).map(x => { if (x.nodeName === "w:tbl") return hijos(x, "w:tr").map(r => hijos(r, "w:tc").map(texto).join(" | ")).join("\n\n"); const m = hijos(x, "w:pStyle")[0]?.getAttribute("w:val").match(/^(?:heading|t[ií]?tulo)\s?([1-6])$/i); return (m ? "#".repeat(+m[1]) + " " : "") + texto(x); }).join("\n\n");
  }
  throw new Error("This is not a .docx file");
}
// Un trozo por párrafo, con los títulos que lo cubren y el sitio donde empieza.
export function trocear(nombre, texto, tope = 900) {
  const trozos = [], camino = []; let i = 0;
  for (const parrafo of texto.split(/(\n\s*\n)/)) {
    let cuerpo = parrafo, desde = i; i += parrafo.length;
    const m = cuerpo.match(/^\s*(#{1,6}) +(.+)\n?/); if (m) { camino.length = Math.min(camino.length, m[1].length - 1); camino.push(m[2].replace(/[# ]+$/, "")); if (cuerpo.length > m[0].length) { desde += m[0].length; cuerpo = cuerpo.slice(m[0].length); } else { desde += m[0].indexOf(m[2]); cuerpo = m[2]; if (palabras(cuerpo).length < 3) continue; } }
    if (!palabras(cuerpo).length) continue;
    let parte = "", ini = desde;
    for (const f of cuerpo.match(/[^.!?;:\n]*(?:[.!?;:](?!\s|$)[^.!?;:\n]*)*(?:[.!?;:]+\s*|\n+|$)/g)) { if (parte.trim() && parte.length + f.length > tope) { trozos.push({ nombre, titulos: camino.join(" › "), texto: parte, desde: ini }); ini += parte.length; parte = ""; } parte += f; }
    if (parte.trim()) trozos.push({ nombre, titulos: camino.join(" › "), texto: parte, desde: ini });
  }
  return trozos;
}
export class Indice {
  constructor(documentos) { this.trozos = documentos.flatMap(([n, t]) => trocear(n, t)); this.bm25 = new BM25(this.trozos.map(t => `${t.titulos}. ${t.texto}`)); this.raras = Math.max(0, ...this.bm25.idf.values()); }
  // De 0 a 1: qué parte de la pregunta está en el trozo, contando más las palabras raras.
  cobertura(q, i) { let a = 0, b = 0; for (const p of new Set(palabras(q))) { const v = this.bm25.idf.get(p) ?? this.raras; b += v; if (this.bm25.docs[i].has(p)) a += v; } return b ? a / b : 0; }
  buscar(q, k = 4) { return this.bm25.puntuar(q).map((v, i) => [v, i]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, k).map(([, i]) => ({ ...this.trozos[i], cubre: this.cobertura(q, i) })); }
  // Copia las dos frases seguidas que más comparten con la pregunta, o calla.
  responder(q, minimo = .3) {
    const hallados = this.buscar(q), mejor = Math.max(0, ...hallados.map(h => h.cubre)); if (!hallados.length || mejor < minimo) return { consta: false, cubre: mejor, hallados };
    const frases = hallados.flatMap((h, n) => { const f = [...h.texto.matchAll(/\S[\s\S]*?(?:[.!?](?=\s)|$)/g)]; return f.slice(0, Math.max(1, f.length - 1)).map((x, j) => { const fin = f[j + 1] ?? x; return { h, n, desde: x.index, texto: h.texto.slice(x.index, fin.index + fin[0].length).trim() }; }); });
    const v = new BM25(frases.map(f => f.texto)).puntuar(q).map((x, i) => x - .5 * frases[i].n), f = frases[v.indexOf(Math.max(...v))];
    return { consta: true, cubre: f.h.cubre, hallados, nombre: f.h.nombre, titulos: f.h.titulos, texto: f.texto, desde: f.h.desde + f.desde };
  }
}
