import { num, tramo, turno, mezcla, azar, coseno, punto } from '../nucleo/lienzo.js';

// Entrenamiento real en miniatura: cada palabra es un vector de 2 números. Las parejas que aparecen
// juntas en las frases se acercan y las que no, se alejan (pérdida logística, descenso de gradiente).
const GRUPOS = [['gato', 'perro', 'ratón'], ['pan', 'queso', 'tomate'], ['coche', 'moto', 'camión']];
const PALABRAS = GRUPOS.flat(), PASOS = 260, n = PALABRAS.length;
// Alguna palabra aparece en contextos de dos grupos: el ratón come queso y el camión reparte pan.
const EXTRA = [['ratón', 'queso'], ['camión', 'pan']];
// Con qué frecuencia comparten frase (0 a 1). Varía entre parejas para que no acaben en el mismo punto.
const juntas = (a, b) => {
  if (EXTRA.some((e) => e.includes(a) && e.includes(b))) return 0.55;
  const g = GRUPOS.find((x) => x.includes(a) && x.includes(b));
  return g ? [0, 0.93, 0.72, 0.82][g.indexOf(a) + g.indexOf(b)] : 0;
};
let rastro;
const entrenar = () => {
  if (rastro) return rastro;
  const r = azar(11);
  let v = PALABRAS.map(() => [r() * 2.6 - 1.3, r() * 2.6 - 1.3]);
  rastro = [v];
  for (let t = 0; t < PASOS; t++) {
    const g = v.map(() => [0, 0]);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) {
      const y = juntas(PALABRAS[i], PALABRAS[j]), e = 1 / (1 + Math.exp(-3 * punto(v[i], v[j]))) - y;
      g[i][0] += e * v[j][0] * (y ? 2 : 1); g[i][1] += e * v[j][1] * (y ? 2 : 1);
    }
    v = v.map((p, i) => p.map((x, k) => x - 0.02 * (g[i][k] + 0.4 * x)));
    rastro.push(v);
  }
  return rastro;
};

export default {
  titulo: 'Embeddings',
  entradilla: 'Cómo se convierten las palabras en vectores que guardan parecido.',
  descripcion: 'Nueve palabras empiezan en puntos al azar de un plano. Al entrenar, las que aparecen en las mismas frases acaban juntas, y el ángulo entre dos vectores mide cuánto se parecen.',
  controles: [{ id: 'p', etiqueta: 'Buscar vecinas de', tipo: 'opciones', valor: 'gato', opciones: ['gato', 'ratón', 'pan', 'moto'].map((p) => [p, p]) }],
  preparar({ p }) {
    const r = entrenar(), i = PALABRAS.indexOf(p), fin = r.at(-1);
    const orden = PALABRAS.map((q, j) => ({ q, j, c: coseno(fin[i], fin[j]) })).filter((x) => x.j !== i).sort((a, b) => b.c - a.c);
    return { r, i, p, orden, antes: coseno(r[0][i], r[0][orden[0].j]) };
  },
  pasos: (v, { p, orden, antes, i, r }) => [
    { titulo: 'Una lista no dice qué se parece', dur: 1.8, texto: 'Si cada palabra es solo un número de una lista, gato (1) está igual de lejos de perro (2) que de camión (9). El modelo no tiene de dónde sacar el parecido.' },
    { titulo: 'Cada palabra recibe un vector al azar', dur: 2.4, texto: `Aquí son dos números, para poder dibujarlos en un plano. «${p}» empieza en (${r[0][i].map((x) => num(x)).join('; ')}). Todavía no significa nada.` },
    { titulo: 'El entrenamiento las mueve', dur: 7, texto: 'Se leen frases. Si dos palabras salen juntas, sus vectores se acercan un poco; si no, se alejan. Repetido muchas veces, aparecen grupos que nadie ha etiquetado.' },
    { titulo: 'El ángulo mide el parecido', dur: 2.6, texto: `La similitud coseno compara la dirección de dos vectores: 1 si apuntan igual, 0 si forman un ángulo recto, −1 si son opuestos. «${p}» y «${orden[0].q}» han pasado de ${num(antes)} a ${num(orden[0].c)}.` },
    { titulo: 'Buscar es ordenar por parecido', dur: 2.6, texto: `Estas son las palabras más cercanas a «${p}». Un modelo real usa cientos o miles de dimensiones, donde cabe mucho más matiz que en un plano. Es la base de los buscadores semánticos y de RAG.` },
  ],
  alto: (W) => (W < 560 ? 520 : 390),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, L = est ? W - 8 : Math.min(H - 8, W * 0.6), Lh = est ? 340 : H - 8, cx = 4 + L / 2, cy = 4 + Lh / 2;
    const max = (k) => Math.max(...[d.r[0], d.r.at(-1)].flat().map((v) => Math.abs(v[k]))), e = Math.min((L / 2 - 66) / max(0), (Lh / 2 - 24) / max(1));
    const p1 = tramo(f(1), 0, 0.8), t = tramo(f(2), 0, 1) * PASOS, k = Math.min(PASOS - 1, Math.floor(t));
    const pos = (j) => { const a = d.r[k][j], b = d.r[k + 1][j]; return [cx + mezcla(a[0], b[0], t - k) * e, cy - mezcla(a[1], b[1], t - k) * e]; };
    g.linea(cx, 8, cx, Lh, { grosor: 1.5, alfa: p1 }); g.linea(8, cy, L, cy, { grosor: 1.5, alfa: p1 });

    const p3 = tramo(f(3), 0, 0.5), vec = d.orden[0].j, lej = d.orden.at(-1).j;
    if (p3 > 0) for (const [j, alfa] of [[vec, 1], [lej, 1], [d.i, 1]]) { const [x, y] = pos(j); g.flecha(cx, cy, x, y, { color: j === d.i ? 'd2' : 'lineaFuerte', grosor: 2.5, p: p3, alfa }); }
    if (f(2) > 0 && f(2) < 1) PALABRAS.forEach((_, j) => g.camino(d.r.slice(Math.max(0, k - 24), k + 1).map((v) => [cx + v[j][0] * e, cy - v[j][1] * e]), { color: 'd1', alfa: 0.35, grosor: 2 }));

    const lista = (j) => { const c = j % 2; return [est ? W * 0.12 + c * W * 0.46 : W * 0.2 + c * W * 0.32, (est ? 60 : 50) + Math.floor(j / 2) * 56]; };
    // Cada etiqueta busca un hueco libre junto a su punto, al principio y al final, y viaja de uno a otro.
    const sitio = (vs) => {
      const pts = vs.map((v) => [cx + v[0] * e, cy - v[1] * e]), puestas = [];
      return PALABRAS.map((q, j) => {
        const w = g.ancho(q, { tam: 14, peso: 600 }), [x, y] = pts[j], fuera = x < cx ? -1 : 1;
        const ops = [[fuera, 0], [0, -1], [0, 1], [-fuera, 0], [fuera, -1], [fuera, 1], [-fuera, -1], [-fuera, 1], [0, -2], [0, 2], [fuera, 2], [fuera, -2]].map(([a, b]) => [a * (b ? w / 2 + 2 : w / 2 + 11), b * 16]);
        const choca = ([a, b]) => pts.some((p, k) => k !== j && Math.abs(p[0] - x - a) < w / 2 + 7 && Math.abs(p[1] - y - b) < 14) || puestas.some((r) => Math.abs(r.x - x - a) < (r.w + w) / 2 + 5 && Math.abs(r.y - y - b) < 17);
        const o = ops.find((z) => !choca(z)) ?? ops[0];
        puestas.push({ x: x + o[0], y: y + o[1], w });
        return o;
      });
    };
    const s0 = sitio(d.r[0]), s1 = sitio(d.r.at(-1));
    const etiquetas = PALABRAS.map((q, j) => {
      const a = lista(j), b = pos(j), x = mezcla(a[0], b[0], p1), y = mezcla(a[1], b[1], p1), w = g.ancho(q, { tam: 14, peso: 600 }), pt = t / PASOS;
      const dx = mezcla(w / 2 + 10, mezcla(s0[j][0], s1[j][0], pt), p1), dy = p1 * mezcla(s0[j][1], s1[j][1], pt);
      return { q, j, x, y, w, tx: x + dx - w / 2, ty: y + dy };
    });
    for (const o of etiquetas) {
      const a = turno(f(0), o.j, n), elegida = o.j === d.i && f(3) > 0;
      if (elegida) g.caja(o.tx - 4, o.ty - 11, o.w + 8, 22, { relleno: 'marcador', radio: 4 });
            g.circulo(o.x, o.y, elegida ? 7 : 5, { relleno: elegida ? 'd2' : 'd1', color: 'fondo', grosor: 1.5, alfa: a * p1 });
      g.texto(o.q, o.tx, o.ty, { peso: 600, alfa: a, halo: !elegida, color: elegida ? 'marcadorTinta' : 'tinta' });
      if (p1 < 0.5) g.texto(String(o.j + 1), o.x, o.ty, { alin: 'right', color: 'suave', alfa: a * (1 - 2 * p1) });
    }

    // Lista de vecinas
    const p4 = f(4), x = est ? 4 : L + 26, y = est ? 372 : 40, w = est ? W - 8 : W - x - 4, m = est ? 5 : 6;
    if (p3 > 0) {
      g.texto(`Parecido con «${d.p}»`, x, y - 14, { tam: 14, color: 'suave', alfa: p3 });
      const filas = p4 > 0 ? d.orden.slice(0, m) : [d.orden[0], d.orden.at(-1)];
      filas.forEach((o, i) => {
        const a = p4 > 0 ? (i ? turno(p4, i, m) : 1) : p3, yy = y + 12 + i * (est ? 26 : 34), bx = x + 74, bw = w - 74 - 46;
        g.texto(o.q, x, yy, { tam: 15, alfa: a });
        g.caja(bx, yy - 6, Math.max(0, bw * o.c) * a, 12, { relleno: 'd5', radio: 3 });
        g.texto(num(o.c), x + w, yy, { alin: 'right', tam: 14, peso: 600, alfa: a });
      });
    }
    if (f(2) > 0 && f(3) === 0) g.texto(`Vuelta ${Math.round(t)} de ${PASOS}`, est ? 8 : L + 26, est ? 372 : 40, { color: 'suave', tam: 14 });
  },
};
