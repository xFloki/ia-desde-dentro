import { num, tramo, turno, limitar, mezcla, azar } from '../nucleo/lienzo.js';

const VACIO = '_', T = 9;
// Lo que el modelo ve más probable en cada instante (escrito a mano) y el mismo camino sin el vacío que separa la letra doble.
const PALABRAS = {
  hello: { camino: 'hhe_l_loo', junto: 'hhe_llloo', otros: ['h_el_l_oo', 'hhel__llo', 'hellll_lo', '_hel_looo'] },
  sorry: { camino: 'soo_r_ryy', junto: 'soo_rrryy', otros: ['s_or_r_yy', 'ssoo_r_ry', 'sorrr_ryy', '_sor_ryyy'] },
  llama: { camino: 'l_laammaa', junto: 'lllaammaa', otros: ['l_l_a_m_a', 'll_lammaa', '_l_lla_ma', 'l__lamaa_'] },
};
const grupos = (c) => { const g = []; [...c].forEach((s, i) => { const u = g.at(-1); u && u.s === s ? (u.b = i) : g.push({ s, a: i, b: i }); }); return g; };
const leer = (c) => grupos(c).map((x) => x.s).filter((s) => s !== VACIO).join('');
const preparar = ({ palabra, caminos: tuyos, hueco }) => {
  const { camino: modelo, junto, otros } = PALABRAS[palabra], filas = tuyos?.p === palabra ? tuyos.c : [modelo, ...otros], camino = filas[0], letras = [...new Set(palabra), VACIO], r = azar(5);
  const P = [...modelo].map((s) => { const w = letras.map((x) => (x === s ? 3.2 + 1.6 * r() : 0.12 + 0.75 * r())), t = w.reduce((a, b) => a + b); return w.map((x) => x / t); });
  // Suma de todos los caminos con programación dinámica; con pesos 1 los cuenta.
  const suma = (peso) => {
    const e = [VACIO, ...[...palabra].flatMap((s) => [s, VACIO])]; let al = e.map((s, i) => (i < 2 ? peso(0, s) : 0));
    for (let t = 1; t < T; t++) al = al.map((_, i) => (al[i] + (al[i - 1] ?? 0) + (i > 2 && e[i] !== VACIO && e[i] !== e[i - 2] ? al[i - 2] : 0)) * peso(t, e[i]));
    return al.at(-1) + al.at(-2);
  };
  const prob = (c) => [...c].reduce((a, s, t) => a * P[t][letras.indexOf(s)], 1), buenas = [...new Set(filas.filter((c) => leer(c) === palabra))];
  return { palabra, modelo, camino, junto, filas, letras, P, hueco, prob, leido: leer(camino), buenas, vistas: buenas.reduce((a, c) => a + prob(c), 0), caminos: suma(() => 1), total: suma((t, s) => P[t][letras.indexOf(s)]), mejor: P.reduce((a, p) => a * Math.max(...p), 1), posibles: letras.length ** T };
};
const pct = (x) => (x < 0.001 ? 'less than 0.1%' : `${num(100 * x, 1)}%`);
/** Porcentaje con los decimales justos para que se vea una cifra. */
const cien = (p) => `${num(100 * p, p > 0.0001 ? 2 : Math.ceil(-Math.log10(100 * p)))}%`;
/** Cambia el símbolo del instante t en la fila i y devuelve el control entero. */
const con = (d, i, t, s) => ({ p: d.palabra, c: d.filas.map((c, k) => (k === i ? c.slice(0, t) + s + c.slice(t + 1) : c)) });
const nom = (s) => (s === VACIO ? '∅' : s), deci = (s) => (s === VACIO ? 'blank' : `"${s}"`);
const miles = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');

export default {
  titulo: 'From voice to letters',
  entradilla: 'How a model learns to transcribe without anyone telling it when each letter sounds.',
  descripcion: 'The model gives one symbol for each instant of audio, including a blank. Repeated symbols in a row are merged, the blanks are removed, and the word is left. Many different paths give the same text, and their probabilities are added up.',
  controles: [{ id: 'palabra', etiqueta: 'Word', tipo: 'opciones', valor: 'hello', opciones: Object.keys(PALABRAS).map((p) => [p, p]) }, { id: 'caminos', tipo: 'libre', valor: null }, { id: 'hueco', tipo: 'libre', valor: false }],
  reto: { texto: 'Draw on the grid a path that starts and ends with a blank and still gives the chosen word.', bien: 'The blanks at the ends are deleted without a trace. The only one that cannot be missing is the one separating the two equal letters.', solucion: { palabra: 'hello', caminos: { p: 'hello', c: ['_hel_loo_', ...PALABRAS.hello.otros] } }, paso: 3, logrado: (v, d) => d.camino[0] === VACIO && d.camino.at(-1) === VACIO && d.leido === d.palabra },
  preparar,
  pasos: (v, d) => {
    const doble = /(.)\1/.exec(d.palabra)[1], bien = d.leido === d.palabra;
    return [
      { titulo: 'One symbol per instant', dur: 3.8, texto: 'The audio is cut into instants. At each one, the model shares its probability among the letters and a blank, which means "there is no new letter here". The probabilities in the drawing are written by hand.', pista: 'Tap or drag over the grid to draw another path.' },
      { titulo: 'Repeats are merged', dur: 2.4, texto: 'A letter can last several instants. If the same symbol comes up several times in a row, it counts as one.', pista: 'Change the path on the grid and see what is merged.' },
      { titulo: 'The blanks are removed', dur: 2.6, texto: d.camino === d.modelo ? `Once the blanks are deleted, "${d.leido}" is left. Nobody has had to write down at what moment each letter began.` : `${d.leido ? `Once the blanks are deleted, "${d.leido}" is left.` : 'It was all blanks and no letters are left.'} The model gives your path ${pct(d.prob(d.camino))} probability, ${bien ? `and it also counts for "${d.palabra}".` : `but it does not count for "${d.palabra}".`}`, pista: 'Draw paths on the grid and read which word comes out.' },
      { titulo: 'The blank makes double letters possible', dur: 3, texto: d.hueco ? `With a blank between the two "${doble}" they are not merged, and it reads "${leer(d.modelo)}". Without it, the same audio would read "${leer(d.junto)}".` : `If there were no blank between the two "${doble}", they would be merged into one. The same audio would read "${leer(d.junto)}".`, pista: 'Tap the yellow cell to add or remove the blank.' },
      { titulo: 'Many paths, a single text', dur: 4, texto: `Of the ${miles(d.posibles)} possible paths, ${miles(d.caminos)} give "${d.palabra}". The probability of the text is the sum of them all: ${num(100 * d.total, 1)}%, when the best path on its own has ${num(100 * d.mejor, 1)}%. Training raises that sum.`, pista: 'Tap a cell to change its symbol and see whether the path is still valid.' },
    ];
  },
  alto: (W) => (W < 560 ? 400 : 380),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, izq = est ? 50 : 120, c = Math.min(66, (W - izq) / T), l = est ? 28 : 30, X = (i) => izq + (i + 0.5) * c, y0 = est ? 26 : 24;
    const L = d.letras, yC = y0 + L.length * l + 34, yU = yC + 62, yT = yU + 72, fin = tramo(f(4), 0, 0.15), a = 1 - fin, junto = f(3) > 0, camb = tramo(f(3), 0.05, 0.3);
    const caj = Math.min(c - 3, 44), alt = est ? 32 : 36;
    if (a > 0) {
      g.texto('Instants', est ? W - 2 : izq, 8, { alin: est ? 'right' : 'left', tam: 13, color: 'suave', alfa: a });
      const av = f(0) * 1.25 * T;
      L.forEach((s, k) => {
        g.texto(s === VACIO ? 'blank' : s, izq - 10, y0 + (k + 0.5) * l, { alin: 'right', tam: s === VACIO ? 13 : 17, peso: 600, alfa: a });
        for (let t = 0; t < T; t++) { const q = tramo(av, t, t + 1) * a * (1 - 0.55 * camb); g.caja(X(t) - c / 2 + 1, y0 + k * l + 1, c - 2, l - 2, { relleno: 'panel', color: 'linea', grosor: 1, radio: 3, alfa: a }); g.caja(X(t) - c / 2 + 1, y0 + k * l + 1, c - 2, l - 2, { relleno: 'd2', alfaRelleno: d.P[t][k], radio: 3, alfa: q }); }
      });
      if (!est) { g.texto(d.camino === d.modelo || junto ? 'Most likely' : 'Your path', 0, yC, { tam: 14, color: 'suave', alfa: tramo(f(0), 0.2, 0.4) * a }); g.texto('Merged', 0, yU, { tam: 14, color: 'suave', alfa: tramo(f(1), 0, 0.3) * a }); g.texto('Text', 0, yT, { tam: 14, color: 'suave', alfa: tramo(f(2), 0, 0.3) * a }); }
      else { g.texto('Path', 0, yC, { tam: 12, color: 'suave', alfa: tramo(f(0), 0.2, 0.4) * a }); g.texto('Merged', 0, yU, { tam: 12, color: 'suave', alfa: tramo(f(1), 0, 0.3) * a }); g.texto('Text', 0, yT, { tam: 12, color: 'suave', alfa: tramo(f(2), 0, 0.3) * a }); }
      if (!junto && [0, 1, 2].some((q) => f(q) === 1 && f(q + 1) === 0)) L.forEach((s, k) => { for (let t = 0; t < T; t++) g.zona(X(t) - c / 2, y0 + k * l, c, l, 'caminos', () => con(d, 0, t, s), { pintar: true, etiqueta: `Instant ${t + 1}, ${deci(s)}${d.camino[t] === s ? ', chosen' : ''}`, nota: `Instant ${t + 1}, ${deci(s)}: ${num(100 * d.P[t][k], 0)}%` }); });
      const pinta = (C, al, uni, tex, marca) => {
        if (al <= 0) return;
        if (!marca) { const tt = limitar(av - 1.1, 0, T - 1), pt = (t) => [X(t), y0 + (L.indexOf(C[t]) + 0.5) * l], i = Math.min(T - 2, Math.floor(tt)), A = pt(i), B = pt(i + 1); g.camino([...Array(i + 1).keys()].map(pt).concat([[mezcla(A[0], B[0], tt - i), mezcla(A[1], B[1], tt - i)]]), { color: 'tinta', grosor: 2, alfa: 0.5 * al * (av > 1.1) }); }
        [...C].forEach((s, t) => {
          const q = tramo(av, t + 0.6, t + 1.6) * al, k = L.indexOf(s), dif = marca && d.junto[t] !== d.modelo[t];
          if (!marca) g.caja(X(t) - c / 2 + 1, y0 + k * l + 1, c - 2, l - 2, { color: 'tinta', grosor: 2.5, radio: 3, alfa: q });
          g.caja(X(t) - caj / 2, yC - alt / 2, caj, alt, { relleno: dif ? 'marcador' : 'panel', color: s === VACIO ? 'lineaFuerte' : 'd2', grosor: 1.5, raya: s === VACIO ? [4, 4] : [], alfa: q, radio: 4 });
          g.texto(nom(s), X(t), yC, { alin: 'center', tam: 17, peso: 600, alfa: q, color: dif ? 'marcadorTinta' : s === VACIO ? 'suave' : 'tinta' });
          if (dif && f(3) === 1) g.zona(X(t) - Math.max(caj, 34) / 2, yC - 18, Math.max(caj, 34), 36, 'hueco', !d.hueco, { puesto: d.hueco, etiqueta: d.hueco ? 'Remove the blank' : 'Add a blank' });
        });
        const G = grupos(C), vis = G.filter((x) => x.s !== VACIO), xm = izq + (T * c) / 2;
        G.forEach((x, i) => {
          const q = turno(uni, i, G.length, 0.6) * al, xa = X(x.a) - caj / 2, xb = X(x.b) + caj / 2, m = (xa + xb) / 2, w = mezcla(xb - xa, Math.min(caj, 40), tramo(q, 0.4, 1)), es = s0(x);
          if (q <= 0) return;
          g.camino([[xa, yC + alt / 2 + 3], [m - 6, yU - alt / 2 - 3], [m + 6, yU - alt / 2 - 3], [xb, yC + alt / 2 + 3]], { relleno: 'lineaFuerte', alfaRelleno: 0.25, cerrar: true, alfa: q });
          g.caja(m - w / 2, yU - alt / 2, w, alt, { relleno: 'panel', color: es ? 'lineaFuerte' : 'd2', grosor: 2, raya: es ? [4, 4] : [], radio: 4, alfa: q * (es ? 1 - 0.6 * tramo(tex, 0, 0.3) : 1) });
          g.texto(nom(x.s), m, yU, { alin: 'center', tam: 18, peso: 700, alfa: q * (es ? 1 - 0.45 * tramo(tex, 0, 0.3) : 1), color: es ? 'suave' : 'tinta' });
          if (!es && tex > 0) {
            const j = vis.indexOf(x), dj = j * Math.min(0.06, 0.35 / vis.length), p = tramo(tex, 0.25 + dj, 0.65 + dj), sep = Math.min(40, (T * c) / vis.length), xf = xm + (j - (vis.length - 1) / 2) * sep;
            g.caja(mezcla(m, xf, p) - sep / 2 + 2, mezcla(yU, yT, p) - 20, sep - 4, 40, { relleno: 'd5', alfaRelleno: 0.22, color: 'd5', grosor: 2, radio: 4, alfa: al * tramo(p, 0, 0.3) });
            g.texto(x.s, mezcla(m, xf, p), mezcla(yU, yT, p), { alin: 'center', tam: 22, peso: 700, alfa: al * tramo(p, 0, 0.3) });
          }
        });
      };
      pinta(d.camino, a * (junto ? 1 - tramo(f(3), 0, 0.15) : 1), f(1), f(2));
      if (junto) pinta(d.hueco ? d.modelo : d.junto, a * tramo(f(3), 0.15, 0.3), tramo(f(3), 0.3, 0.6), limitar((f(3) - 0.6) / 0.4), true);
    }
    if (fin > 0) {
      const cc = est ? 24.4 : 40, w = est ? 58 : 130, xt = W - w, yy = 32, sep = est ? 60 : 62, ym = yy + 2 * sep + 4, xL = 2 + T * cc, top = Math.max(...d.filas.map(d.prob), d.mejor);
      g.texto('Some paths and their probability', 2, 6, { tam: 13, color: 'suave', alfa: fin });
      d.filas.forEach((C, i) => {
        const q = turno(f(4), i + 1, 7, 0.5), y = yy + i * sep, lee = leer(C), ok = lee === d.palabra, p = d.prob(C), wb = est ? 88 : 240;
        [...C].forEach((s, t) => {
          const x = 2 + t * cc; g.caja(x + 1, y - 15, cc - 3, 30, { relleno: s === VACIO ? 'fondo' : 'panel', color: s === VACIO ? 'lineaFuerte' : 'd2', raya: s === VACIO ? [3, 3] : [], grosor: 1.5, radio: 4, alfa: q * fin }); g.texto(nom(s), x + cc / 2 - 0.5, y, { alin: 'center', tam: est ? 15 : 17, peso: 600, color: s === VACIO ? 'suave' : 'tinta', alfa: q * fin });
          if (f(4) === 1) g.zona(x, y - 17, cc, 34, 'caminos', () => con(d, i, t, d.letras[(d.letras.indexOf(s) + 1) % d.letras.length]), { etiqueta: `Path ${i + 1}, instant ${t + 1}: ${deci(s)}` });
        });
        // Barra: probabilidad de ese camino, comparada con la del mejor
        g.caja(3, y + 20, wb, 7, { relleno: 'panel2', radio: 3, alfa: q * fin }); g.caja(3, y + 20, Math.max(2, (wb * p) / top) * q, 7, { relleno: ok ? 'd5' : 'lineaFuerte', radio: 3, alfa: q * fin });
        g.texto(ok || !est ? cien(p) : `it reads ${lee ? `"${lee}"` : 'nothing'}`, 3 + wb + 8, y + 23.5, { tam: 13, color: ok || !est ? 'suave' : 'd4', peso: ok || !est ? 450 : 600, alfa: q * fin });
        if (ok) g.enlace(xL + 2, y, xt - 3, ym, { color: 'd5', grosor: mezcla(1.5, 6, p / top), p: q, alfa: fin });
        else if (!est) { g.linea(xL + 6, y, xL + 24, y, { color: 'd4', grosor: 2, alfa: q * fin }); g.texto(lee || 'nothing', xL + 32, y, { tam: 16, peso: 600, color: 'd4', alfa: q * fin, halo: true }); }
      });
      const b = tramo(f(4), 0.75, 1);
      g.caja(xt, ym - 24, w - 2, 48, { relleno: 'd5', alfaRelleno: 0.22, color: 'd5', grosor: 2.5, alfa: b }); g.texto(d.palabra, xt + w / 2 - 1, ym, { alin: 'center', tam: est ? 19 : 26, peso: 700, alfa: b }); g.texto(`${num(100 * d.total, 1)}%`, xt + w / 2 - 1, ym + 38, { alin: 'center', tam: est ? 14 : 17, peso: 600, alfa: b, halo: true });
      g.texto(`and ${miles(d.caminos - d.buenas.length)} more paths, which add up to ${num(100 * (d.total - d.vistas), 1)}%`, 2, yy + 5 * sep - 6, { tam: est ? 13 : 16, peso: 600, alfa: b });
    }
  },
};
const s0 = (x) => x.s === VACIO;
