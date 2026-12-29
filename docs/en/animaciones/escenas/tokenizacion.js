import { tramo, turno, mezcla } from '../nucleo/lienzo.js';

// BPE de verdad sobre un corpus diminuto: en cada vuelta se une la pareja de tokens más frecuente.
const CORPUS = ['bajo', 'bajito', 'trabajo', 'trabajar', 'trabajito', 'rebajar'], OTRAS = ['pato', 'gatito', 'plato', 'zapato', 'gatera', 'rato'], NUEVAS = ['trabajando', 'rebajito', 'atajo', 'gato'], VUELTAS = 7;
const unir = (fichas, a, b) => {
  const r = [];
  for (let i = 0; i < fichas.length; i++) if (fichas[i] === a && fichas[i + 1] === b) { r.push(a + b); i++; } else r.push(fichas[i]);
  return r;
};
const contar = (ps) => {
  const m = new Map();
  for (const p of ps) for (let i = 0; i + 1 < p.length; i++) { const k = `${p[i]}|${p[i + 1]}`; m.set(k, (m.get(k) ?? 0) + 1); }
  return [...m].sort((a, b) => b[1] - a[1]);   // a igualdad, la que apareció antes
};
/** Une hasta VUELTAS veces, o hasta que ninguna pareja se repita. */
const aprender = (palabras) => {
  const estados = [palabras.map((p) => [...p])], reglas = [];
  for (let k = 0; k < VUELTAS; k++) {
    const top = contar(estados[k]); if (!top.length || top[0][1] < 2) break;
    const [a, b] = top[0][0].split('|');
    reglas.push({ a, b, veces: top[0][1], empate: top[1]?.[1] === top[0][1] ? top[1][0].split('|') : null, top: top.slice(0, 4) });
    estados.push(estados[k].map((p) => unir(p, a, b)));
  }
  return { estados, reglas };
};
/** Para una palabra ya partida: en qué token cae cada letra. */
const grupos = (fichas) => fichas.flatMap((t, i) => [...t].map(() => i));

export default {
  titulo: 'Tokenización BPE',
  entradilla: 'Cómo aprende un tokenizador a partir el texto en trozos que se repiten.',
  descripcion: 'Seis palabras separadas en letras. En cada vuelta se unen los dos tokens vecinos que más se repiten, y con las reglas aprendidas se parte una palabra nueva.',
  controles: [{ id: 'nueva', etiqueta: 'Palabra nueva', tipo: 'opciones', valor: 'trabajando', opciones: NUEVAS.map((p) => [p, p]) },
    { id: 'corpus', tipo: 'libre', valor: [0, 0, 0, 0, 0, 0] }, { id: 'tope', tipo: 'libre', valor: VUELTAS }],
  reto: { texto: 'Cambia palabras de ejemplo hasta que «gato» se quede en dos tokens sin que «trabajando» pase de seis.', bien: 'Hay pocas reglas y se las llevan los trozos más repetidos. Lo mismo pasa con los idiomas: el que sale poco en los ejemplos se parte en más tokens y cuesta más.', solucion: { nueva: 'gato', corpus: [1, 1, 0, 0, 1, 0], tope: VUELTAS }, paso: 5, logrado: (v, d) => d.cuesta.gato <= 2 && d.cuesta.trabajando <= 6 },
  preparar({ nueva, corpus, tope }) {
    const palabras = CORPUS.map((p, i) => (corpus[i] ? OTRAS[i] : p)), { estados, reglas } = aprender(palabras), n = Math.min(tope, reglas.length);
    const partir = (p) => reglas.slice(0, n).reduce((f, r) => [...f, unir(f.at(-1), r.a, r.b)], [[...p]]);
    const vocab = [...new Set([...palabras.join('') + nueva].sort()), ...reglas.slice(0, n).map((r) => r.a + r.b)];
    return { palabras, estados, reglas, n, fases: partir(nueva), vocab, nueva, cuesta: Object.fromEntries(NUEVAS.map((p) => [p, partir(p).at(-1).length])) };
  },
  pasos: (v, { reglas: r, estados, fases, nueva, n }) => [
    { titulo: 'Todo empieza en letras', dur: 2, texto: 'Partimos de seis palabras de ejemplo separadas letra a letra. Un tokenizador real hace lo mismo con bytes y con gigas de texto.', pista: 'Toca una palabra para cambiarla por otra.' },
    { titulo: 'Se cuentan las parejas de vecinas', dur: 2.2, texto: `La pareja que más se repite es «${r[0].a}» seguida de «${r[0].b}», que aparece ${r[0].veces} veces.${r[0].empate ? ` Empata con «${r[0].empate[0]}» y «${r[0].empate[1]}», y gana la que salió antes.` : ''}`, pista: 'Cambia palabras tocándolas y mira cómo se mueve el recuento.' },
    { titulo: 'La pareja ganadora se une', dur: 2, texto: `A partir de ahora «${r[0].a + r[0].b}» es un token más del vocabulario, y así se apunta la primera regla.` },
    { titulo: 'Se vuelve a contar y a unir', dur: Math.max(1.5, 1.5 * (n - 1)), texto: n < 2 ? `Aquí nos hemos quedado con una sola regla, y de ${estados[0].flat().length} tokens hemos bajado a ${estados[n].flat().length}. Con más reglas bajarían más, a cambio de un vocabulario mayor.` : `Tras ${n} vueltas han aparecido ${r.slice(1, n).map((q) => `«${q.a + q.b}»`).join(', ')}. Nadie le ha explicado qué es una raíz: salen de contar. De ${estados[0].flat().length} tokens hemos bajado a ${estados[n].flat().length}.`, pista: 'Toca una regla para parar en ella, o una palabra para cambiar los ejemplos.' },
    { titulo: 'Las reglas parten palabras nuevas', dur: 4.5, texto: `«${nueva}» no estaba en los ejemplos. Se aplican las reglas en el mismo orden y queda en ${fases.at(-1).length} tokens: ${fases.at(-1).join(' + ')}. ${fases.at(-1).length >= nueva.length ? 'Ninguna regla le sirve, así que se queda en letras y sale más cara.' : 'Lo que no conoce se queda en letras.'}`, pista: 'Cambia los ejemplos o toca una regla, y mira cuántos tokens cuesta cada palabra.' },
    { titulo: 'El modelo solo ve números', dur: 1.8, texto: 'Cada token se cambia por su posición en el vocabulario. Por eso a un modelo le cuesta contar las letras de una palabra: no las ve por separado.', pista: 'Toca otra palabra nueva y mira qué números recibe el modelo.' },
  ],
  alto: (W) => (W < 560 ? 740 : 384),
  dibujar(g, { W, H, f, v, d }) {
    const est = W < 560, cw = est ? 21 : W < 730 ? 23 : 25, alto = est ? 30 : 34, hueco = est ? 4 : 6, V = d.n;
    const palabra = (x0, y, A, B, p, resalta, alfa = 1, ids) => {
      // Las letras se deslizan de la agrupación A a la B.
      const ga = grupos(A), gb = grupos(B), letras = A.join('');
      const X = (i) => x0 + i * cw + mezcla(ga[i], gb[i], p) * hueco;
      const fichas = p > 0.5 ? B : A, gr = p > 0.5 ? gb : ga;
      const tinta = [];
      let i = 0;
      fichas.forEach((t, k) => {
        const n = [...t].length, a = X(i), b = X(i + n - 1) + cw, marca = resalta?.(fichas, k);
        g.caja(a, y, b - a, alto, { relleno: marca ? 'marcador' : n > 1 ? 'd1' : 'panel', alfaRelleno: n > 1 && !marca ? 0.18 : 1, color: marca ? 'marcadorTinta' : n > 1 ? 'd1' : 'linea', grosor: 1.5, alfa });
        if (ids) g.texto(String(d.vocab.indexOf(t)), (a + b) / 2, y + alto + 14, { alin: 'center', peso: 650, alfa: ids, tam: 14 });
        for (let j = i; j < i + n; j++) tinta[j] = marca ? 'marcadorTinta' : 'tinta';
        i += n;
      });
      [...letras].forEach((l, j) => g.texto(l, X(j) + cw / 2, y + alto / 2, { alin: 'center', tam: est ? 15 : 17, mono: true, alfa, color: tinta[j] }));
    };
    const k = f(3) === 0 ? 0 : Math.min(V - 1, 1 + Math.floor(f(3) * (V - 1))), fin = f(3) >= 1;
    const pk = f(3) === 0 ? f(2) : f(3) >= 1 ? 1 : f(3) * (V - 1) - (k - 1);
    const union = tramo(pk, 0.45, 0.85), regla = d.reglas[k], busca = f(1) > 0.35 && union <= 0.5 && !fin;
    const resalta = (t, i) => busca && ((t[i] === regla.a && t[i + 1] === regla.b) || (t[i - 1] === regla.a && t[i] === regla.b));
    const cols = est ? 1 : 2, bw = est ? 0 : 286, atenua = 1 - 0.5 * tramo(f(4), 0, 0.2);
    d.palabras.forEach((s, i) => {
      const x = 4 + (i % cols) * bw, y = 8 + Math.floor(i / cols) * (alto + (est ? 9 : 16)), A = d.estados[k][i], B = d.estados[k + 1][i];
      palabra(x, y, A, B, union, resalta, tramo(turno(f(0), i, 6), 0, 1) * atenua);
      if (f(0) === 1) g.zona(x - 3, y - 3, s.length * cw + (B.length - 1) * hueco + 6, alto + 6, 'corpus', (c) => c.map((z, j) => (j === i ? 1 - z : z)), { etiqueta: `Ejemplo «${s}». Cambiarlo por «${v.corpus[i] ? CORPUS[i] : OTRAS[i]}»` });
    });

    // Panel: recuento o reglas
    const px = est ? 4 : W - 188, py = est ? 252 : 16, pa = tramo(f(1), 0, 0.4), ancho = est ? W - 8 : 184;
    g.texto(fin ? 'Reglas aprendidas' : 'Parejas más repetidas', px, py, { color: 'suave', tam: 13, alfa: pa });
    if (!fin) regla.top.forEach(([par, n], i) => {
      const [a, b] = par.split('|'), y = py + 24 + i * 24, gana = i === 0;
      g.texto(`${a} + ${b}`, px, y, { mono: true, tam: 14, peso: gana ? 700 : 450, alfa: pa });
      g.caja(px + 92, y - 6, (ancho - 122) * (n / 6) * pa, 12, { relleno: gana ? 'marcador' : 'lineaFuerte', radio: 3, alfa: gana ? pa : 0.5 * pa });
      g.texto(String(n), px + ancho, y, { alin: 'right', tam: 13, alfa: pa });
    });
    else d.reglas.forEach((r, i) => {
      const dentro = i < V, x = px + (est ? i % 2 : 0) * (ancho / 2), y = py + 26 + (est ? Math.floor(i / 2) : i) * 27, activa = dentro && f(4) > 0 && f(4) < 1 && Math.floor(tramo(f(4), 0.25, 0.95) * (V - 0.01)) === i;
      if (activa || (i === V - 1 && V < d.reglas.length)) g.caja(x - 4, y - 13, est ? ancho / 2 - 4 : ancho, 26, { relleno: activa ? 'marcador' : undefined, color: activa ? undefined : 'd4', radio: 4 });
      g.texto(`${i + 1}. ${r.a} + ${r.b}`, x, y, { mono: true, tam: 13, peso: activa ? 700 : 450, color: activa ? 'marcadorTinta' : 'tinta', alfa: dentro ? 1 : 0.35 });
      g.zona(x - 4, y - 13, est ? ancho / 2 - 4 : ancho, 26, 'tope', i + 1, { etiqueta: `Regla ${i + 1}: ${r.a} + ${r.b}. Parar aquí`, puesto: V === i + 1 });
    });

    // Vocabulario: letras y, detrás, lo que añade cada regla. En el móvil sale solo al final.
    const p6 = tramo(f(5), 0, 0.6), va = est ? p6 : tramo(f(0), 0.6, 1), yv = est ? 582 : 176;
    if (va > 0) {
      const hechas = k + (union > 0.5 ? 1 : 0), letras = d.vocab.length - V, L = est ? W - 4 : W - 214, usados = new Set(f(5) > 0 ? d.fases.at(-1) : []);
      g.texto(f(5) > 0 ? 'Vocabulario: cada token tiene su número' : 'Vocabulario', 4, yv, { color: 'suave', tam: 13, alfa: va });
      let x = 4, y = yv + 14;
      d.vocab.forEach((t, i) => {
        const w = 11 + 8.4 * t.length, nuevo = i - letras, a = va * (nuevo < 0 ? 1 : nuevo < hechas ? 1 : nuevo === hechas - 1 ? union : 0);
        if (x + w > L) { x = 4; y += 46; }
        const si = usados.has(t), m = si ? p6 : 0;
        g.caja(x, y, w, 26, { relleno: nuevo < 0 ? 'panel' : 'd1', alfaRelleno: nuevo < 0 ? 1 : 0.18, color: nuevo < 0 ? 'linea' : 'd1', alfa: a, radio: 4 });
        if (m > 0) g.caja(x, y, w, 26, { relleno: 'marcador', color: 'marcadorTinta', alfa: a * m, radio: 4 });
        g.texto(t, x + w / 2, y + 13, { alin: 'center', mono: true, tam: 14, alfa: a, color: m > 0.5 ? 'marcadorTinta' : 'tinta' });
        g.texto(String(i), x + w / 2, y + 34, { alin: 'center', tam: 12, color: si ? 'tinta' : 'suave', peso: si ? 700 : 450, alfa: a });
        if (nuevo >= 0 && a === 1) g.nota(x, y, w, 26, `Lo añadió la regla ${nuevo + 1}: ${d.reglas[nuevo].a} + ${d.reglas[nuevo].b}`);
        x += w + 3;
      });
    }

    // Palabra nueva y lo que cuesta cada una
    const p4 = tramo(f(4), 0, 0.2);
    if (p4 > 0) {
      const t = tramo(f(4), 0.25, 0.95) * V, r = Math.min(V - 1, Math.floor(t)), y = est ? 414 : 312;
      g.linea(4, y - 34, est ? W - 4 : W - 210, y - 34, { grosor: 1, alfa: p4 });
      g.texto(f(5) > 0 ? 'Palabra nueva: estos números recibe el modelo' : 'Palabra nueva', 4, y - 14, { color: 'suave', tam: 13, alfa: p4 });
      palabra(4, y + 4, d.fases[r], d.fases[r + 1], tramo(t - r, 0.2, 0.8), null, p4, p6);
      const xc = est ? 4 : px, yc = est ? 488 : 248, wc = est ? (W - 16) / 2 : 184, pc = tramo(f(4), 0.9, 1);
      g.texto('Tokens que cuesta cada una', xc, yc, { color: 'suave', tam: 13, alfa: pc });
      NUEVAS.forEach((s, i) => {
        const x = xc + (est ? (i % 2) * (wc + 8) : 0), yy = yc + 12 + (est ? Math.floor(i / 2) * 34 : i * 29), n = d.cuesta[s], si = s === d.nueva;
        g.caja(x, yy, wc, 26, { relleno: 'panel', color: si ? 'tinta' : 'linea', grosor: si ? 2.5 : 1.5, alfa: pc, radio: 4 });
        g.caja(x + 3, yy + 20, (wc - 6) * (n / 10), 4, { relleno: 'd5', alfa: pc, radio: 2 });
        g.texto(s, x + 8, yy + 11, { tam: 13, peso: si ? 700 : 500, alfa: pc }); g.texto(String(n), x + wc - 8, yy + 11, { tam: 14, peso: 700, alin: 'right', alfa: pc });
        if (pc === 1) g.zona(x, yy, wc, 27, 'nueva', s, { etiqueta: `${s}: ${n} tokens`, puesto: si });
      });
    }
  },
};
