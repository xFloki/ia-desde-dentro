import { num, tramo, turno, softmax, limitar } from '../nucleo/lienzo.js';

// Puntuaciones del repartidor escritas a mano; el softmax, la selección y las cuentas se calculan.
const FICHAS = [['The', 'A'], ['cat', 'dog'], ['def', 'moon'], ['sum', 'blue'], ['3.14', 'print']], NE = 4;
const PUNTOS = [[[2.2, 1.5, -0.5, 0.1], [2.1, 1.6, -0.4, 0.2]], [[2.6, 0.4, 0.2, -0.3], [2.5, 0.6, 0.1, -0.2]], [[-0.6, 0.6, 2.7, 1.0], [2.4, 0.9, 0.0, 0.2]], [[0.3, 0.2, 2.1, 1.9], [2.0, 0.8, 0.3, 0.1]], [[-0.8, 1.1, 0.7, 2.6], [-0.5, 0.4, 2.8, 0.9]]];
const lista = (xs) => `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`, B = (t, a, b) => { const m = (a[0] + b[0]) / 2, r = 1 - t; return [r ** 3 * a[0] + 3 * r * r * t * m + 3 * r * t * t * m + t ** 3 * b[0], (r ** 3 + 3 * r * r * t) * a[1] + (3 * r * t * t + t ** 3) * b[1]]; };

export default {
  titulo: 'Mixture of experts',
  entradilla: 'How a model can be huge and use only a part of itself for each word.',
  descripcion: 'Five tokens arrive at a router that scores four expert networks. Each token is sent only to the best ones and their answers are combined.',
  controles: [{ id: 'k', etiqueta: 'Experts per token', tipo: 'opciones', valor: '2', opciones: [['1', '1'], ['2', '2']] },
    { id: 'tok', tipo: 'libre', valor: [0, 0, 0, 0, 0] }, { id: 'caidos', tipo: 'libre', valor: [] }, { id: 'sesgo', tipo: 'libre', valor: [0, 0, 0, 0] }],
  reto: { texto: 'With a single expert per token, and without changing the tokens or switching off experts, get all four to work.', bien: 'The bias is added to the score only for choosing. When you raise that of the expert without work, the tokens that hesitated most come to it first. DeepSeek-V3 shares out the work like this while it trains.', solucion: { k: '1', tok: [0, 0, 0, 0, 0], caidos: [], sesgo: [0, 1, 0, 0] }, paso: 5, logrado: (v, d) => d.k === 1 && !v.caidos.length && !v.tok.some(Boolean) && d.carga.every(Boolean) },
  preparar({ k, tok, caidos, sesgo }) {
    // El sesgo cuenta para elegir, no para pesar las respuestas. Un experto apagado no puntúa.
    const vivos = [0, 1, 2, 3].filter((e) => !caidos.includes(e)), z = PUNTOS.map((x, i) => x[tok[i]]);
    const p = z.map((x) => { const s = softmax(vivos.map((e) => x[e])); return x.map((_, e) => s[vivos.indexOf(e)] ?? 0); });
    const elige = z.map((x) => [...vivos].sort((a, b) => x[b] + sesgo[b] - x[a] - sesgo[a] || a - b).slice(0, +k));
    const peso = p.map((q, i) => { const s = elige[i].reduce((t, e) => t + q[e], 0); return q.map((x, e) => (elige[i].includes(e) ? x / s : 0)); });
    return { k: +k, nombres: FICHAS.map((x, i) => x[tok[i]]), p, elige, peso, vivos, conSesgo: sesgo.some(Boolean), fav: p.map((q) => q.indexOf(Math.max(...q))), carga: [...Array(NE)].map((_, e) => elige.filter((x) => x.includes(e)).length) };
  },
  pasos: (v, d) => {
    const t = `"${d.nombres[1]}"`, [a, b] = d.elige[1], ap = v.caidos.length, sin = d.vivos.filter((e) => !d.carga[e]).map((e) => `number ${e + 1}`);
    return [
      { titulo: 'The neural network is divided into experts', dur: 2, texto: 'In a normal transformer, all the tokens go through the same network. Here there are four networks in its place. A real model may have tens or hundreds in each layer.', pista: 'Tap a token to swap it for another.' },
      { titulo: 'A router gives scores', dur: 2.6, texto: `A very small layer looks at each token and shares out a probability among the experts${ap ? ' that are on' : ''}. For ${t}, the favourite is number ${d.fav[1] + 1} with ${num(100 * d.p[1][d.fav[1]], 0)}%.`, pista: 'Change tokens by tapping them and see who they prefer.' },
      { titulo: `Each token goes to ${d.k === 1 ? 'one expert' : 'two experts'}`, dur: 3, texto: `Only the best-scored ones are activated${d.conSesgo ? ', counting the bias,' : ''} and the rest are not even calculated. With ${d.k} out of 4, each token uses ${25 * d.k}% of the experts' weights.${ap ? ` ${ap === 1 ? 'The one that is off hands over its tokens' : 'The ones that are off hand over their tokens'} to the others.` : ''}`, pista: 'Tap an expert to switch it off and see where its tokens go.' },
      { titulo: 'The answers are combined', dur: 2.6, texto: d.k === 1 ? 'With a single expert per token, its answer goes through as it is.' : `Each answer counts according to its probability, readjusted so that they add up to 100%. ${t} mixes ${num(100 * d.peso[1][a], 0)}% of expert ${a + 1} and ${num(100 * d.peso[1][b], 0)}% of expert ${b + 1}.`, pista: 'Tap tokens and experts: the mixture is recalculated.' },
      { titulo: 'The challenge is to share things out well', dur: 2.2, texto: `Here the experts receive ${lista(d.carga)} tokens. ${sin.length ? `${(sin.length > 1 ? `${lista(sin)} would not learn` : `${sin[0]} would not learn`).replace('and', 'E')} anything, so the split is corrected during training.` : 'If they all went to the same one, the others would not learn, so the split is corrected during training.'} In practice the experts rarely have a subject as clear as in this example.`, pista: 'Drag an expert\'s bias to attract or push away tokens.' },
    ];
  },
  alto: () => 410,
  dibujar(g, { W, H, f, v, d }) {
    const est = W < 560, yf = (i) => 46 + i * 68, xF = 4, wF = est ? 62 : 92, wE = est ? 82 : 150, xE = est ? 140 : W * 0.5 - 55, ye = (e) => 32 + e * 84, hE = 50, xS = W - (est ? 32 : 60), wS = est ? 28 : 40;
    const p1 = f(1), p2 = f(2), p3 = tramo(f(3), 0, 0.7), p4 = tramo(f(4), 0, 0.5), viaja = tramo(p2, 0.3, 1);
    g.texto('Tokens', xF, 12, { tam: 13, color: 'suave' }); g.texto('Experts', xE + wE / 2, 12, { tam: 13, color: 'suave', alin: 'center' });
    if (p3 > 0) g.texto('Mixture', est ? W : xS + wS / 2, 12, { tam: 13, color: 'suave', alin: est ? 'right' : 'center', alfa: p3 });
    d.nombres.forEach((_, i) => {
      for (const e of d.vivos) {
        const si = d.elige[i].includes(e), a = turno(p1, i, 5) * (si ? 1 : 1 - tramo(p2, 0, 0.3)), A = [xF + wF, yf(i)], Z = [xE, ye(e) + hE / 2];
        g.enlace(...A, ...Z, { color: 'd4', grosor: 1 + 7 * d.p[i][e], alfa: 0.55 * a, p: turno(p1, i, 5), punta: 'butt' });
        if (si && viaja > 0) { const q = turno(viaja, i, 5); if (q < 1) g.circulo(...B(q, A, Z), 7, { relleno: 'd1', color: 'fondo', alfa: tramo(q, 0, 0.1) }); }
        if (si && p3 > 0) {
          const D = [xE + wE, ye(e) + hE / 2], S = [xS, yf(i)], q = tramo(f(3), 0.35, 0.95); g.enlace(...D, ...S, { color: 'd2', grosor: 1 + 6 * d.peso[i][e], alfa: 0.6, p: p3, punta: 'butt' });
          if (q > 0 && q < 1) g.circulo(...B(q, D, S), 3 + 5 * d.peso[i][e], { relleno: 'd5', color: 'fondo' });
        }
      }
    });
    for (let e = 0; e < NE; e++) {
      const vivo = d.vivos.includes(e), uso = vivo ? tramo(p2, 0.6, 1) * d.carga[e] : 0, a = turno(f(0), e, NE), y = ye(e), s = v.sesgo[e], nombre = est ? `Network ${e + 1}` : `Expert ${e + 1}`, puntos = vivo ? tramo(p2, 0.75, 1) : 0;
      g.caja(xE, y, wE, hE, { relleno: vivo ? 'panel' : 'fondo', color: vivo ? 'd2' : 'lineaFuerte', raya: vivo ? [] : [6, 5], grosor: 2, alfa: a }); g.caja(xE, y, wE, hE, { relleno: 'd2', alfaRelleno: 0.09 * uso, alfa: a });
      g.texto(vivo ? nombre : `${nombre}${est ? '' : ', off'}`, xE + wE / 2, y + (vivo && puntos > 0 ? 16 : hE / 2), { alin: 'center', peso: 600, tam: 15, alfa: a, color: vivo ? 'tinta' : 'suave' });
      if (vivo && puntos > 0 && !d.carga[e]) g.texto('no work', xE + wE / 2, y + 35, { alin: 'center', tam: 12, color: 'mal', peso: 600, alfa: puntos });
      for (let k = 0; k < d.carga[e]; k++) g.circulo(xE + wE / 2 + (k - (d.carga[e] - 1) / 2) * 14, y + 35, 5, { relleno: 'd1', alfa: puntos });
      if (p2 === 1) g.zona(xE, y, wE, hE, 'caidos', (c) => (vivo ? (c.length < 2 ? [...c, e] : c) : c.filter((x) => x !== e)), { etiqueta: `${nombre}: ${vivo ? `${d.carga[e]} ${d.carga[e] === 1 ? 'token' : 'tokens'}. Switch it off` : 'apagado. Encenderlo'}`, puesto: vivo, nota: vivo && d.vivos.length === 2 ? 'At least two have to stay on.' : undefined });
      // Sesgo: se suma a la puntuación de todos los tokens para ese experto
      if (p4 > 0 && vivo) {
        const yy = y + hE + 13, x0 = xE + 12, w = wE - 24, x = x0 + ((s + 2) / 4) * w;
        g.caja(x0, yy - 3, w, 6, { relleno: 'lineaFuerte', radio: 3, alfa: p4 }); g.caja(Math.min(x, x0 + w / 2), yy - 3, Math.abs(x - x0 - w / 2), 6, { relleno: 'd4', radio: 3, alfa: p4 }); g.linea(x0 + w / 2, yy - 7, x0 + w / 2, yy + 7, { color: 'tinta', alfa: p4 });
        g.circulo(x, yy, 6, { relleno: 'd4', color: 'panel', alfa: p4 }); g.texto(est ? `${s > 0 ? '+' : ''}${num(s, 1)}` : `bias ${s > 0 ? '+' : ''}${num(s, 1)}`, xE - 4, yy, { alin: 'right', tam: 13, peso: 600, alfa: p4, halo: true });
        if (f(4) === 1) g.asa(x, yy, 'sesgo', (px) => v.sesgo.map((z, j) => (j === e ? +limitar(((px - x0) / w) * 4 - 2, -2, 2).toFixed(1) : z)), { eje: 'x', r: 9, paso: w / 40, etiqueta: `Bias of expert ${e + 1}: ${num(s, 1)}` });
      }
    }
    d.nombres.forEach((t, i) => {
      g.ficha(t, xF, yf(i) - 17, wF, 34, { alfa: turno(f(0), i, 5), peso: 600, color: 'd1', tam: est ? 14 : 16 });
      if (f(0) === 1) g.zona(xF, yf(i) - 17, wF, 34, 'tok', (z) => z.map((x, j) => (j === i ? 1 - x : x)), { etiqueta: `"${t}". Swap it for "${FICHAS[i].find((x) => x !== t)}"`, nota: p1 === 1 ? d.vivos.map((e) => `Expert ${e + 1}: ${num(100 * d.p[i][e], 0)}%`).join('. ') + '.' : undefined });
      if (p1 > 0) g.texto(`${num(100 * d.p[i][d.fav[i]], 0)}% al ${d.fav[i] + 1}`, xF + wF / 2, yf(i) + 26, { alin: 'center', tam: 12, color: 'suave', alfa: turno(p1, i, 5) });
      if (p3 > 0) {
        let ac = 0;
        d.elige[i].forEach((e) => { const h = 38 * d.peso[i][e]; g.caja(xS, yf(i) - 19 + ac, wS, h - 1.5, { relleno: 'd5', alfaRelleno: 0.3 + 0.7 * d.peso[i][e], radio: 3, alfa: p3 }); ac += h; });
        if (p3 === 1) g.nota(xS - 2, yf(i) - 20, wS + 4, 40, `Mixture of "${t}": ${d.elige[i].map((e) => `${num(100 * d.peso[i][e], 0)}% of expert ${e + 1}`).join(' and ')}.`);
      }
    });
    const pu = tramo(p2, 0.5, 1), s = `Expert weights in use per token: ${(100 * d.k) / NE}%`, tam = est ? 13 : 15;
    g.texto(s, 4, H - 20, { peso: 600, tam, alfa: pu });
    if (!est) for (let e = 0; e < NE; e++) g.caja(16 + g.ancho(s, { peso: 600, tam }) + e * 20, H - 29, 17, 17, { relleno: 'd2', alfaRelleno: e < d.k ? 1 : 0.12, color: 'd2', grosor: 1.5, radio: 3, alfa: pu });
  },
};
