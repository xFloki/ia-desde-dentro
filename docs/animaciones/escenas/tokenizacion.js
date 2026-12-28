import { tramo, turno, mezcla } from '../nucleo/lienzo.js';

// BPE de verdad sobre un corpus diminuto: en cada vuelta se une la pareja de fichas más frecuente.
const CORPUS = ['bajo', 'bajito', 'trabajo', 'trabajar', 'trabajito', 'rebajar'], VUELTAS = 7;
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
const aprender = () => {
  const estados = [CORPUS.map((p) => [...p])], reglas = [];
  for (let k = 0; k < VUELTAS; k++) {
    const top = contar(estados[k]), [a, b] = top[0][0].split('|');
    reglas.push({ a, b, veces: top[0][1], top: top.slice(0, 4) });
    estados.push(estados[k].map((p) => unir(p, a, b)));
  }
  return { estados, reglas };
};
/** Para una palabra ya partida: en qué ficha cae cada letra. */
const grupos = (fichas) => fichas.flatMap((t, i) => [...t].map(() => i));

export default {
  titulo: 'Tokenización BPE',
  entradilla: 'Cómo aprende un tokenizador a partir el texto en trozos que se repiten.',
  descripcion: 'Seis palabras separadas en letras. En cada vuelta se unen las dos fichas vecinas que más se repiten, y con las reglas aprendidas se parte una palabra nueva.',
  controles: [{ id: 'nueva', etiqueta: 'Palabra nueva', tipo: 'opciones', valor: 'trabajando', opciones: ['trabajando', 'rebajito', 'atajo', 'gato'].map((p) => [p, p]) }],
  preparar({ nueva }) {
    const { estados, reglas } = aprender(), fases = [[...nueva]];
    for (const r of reglas) fases.push(unir(fases.at(-1), r.a, r.b));
    const vocab = [...new Set([...CORPUS.join('') + nueva].sort()), ...reglas.map((r) => r.a + r.b)];
    return { estados, reglas, fases, vocab, nueva };
  },
  pasos: (v, { reglas: r, estados, fases, nueva }) => [
    { titulo: 'Todo empieza en letras', dur: 2, texto: 'Partimos de seis palabras de ejemplo separadas letra a letra. Un tokenizador real hace lo mismo con bytes y con gigas de texto.' },
    { titulo: 'Se cuentan las parejas de vecinas', dur: 2.2, texto: `La pareja que más se repite es «${r[0].a}» seguida de «${r[0].b}», que aparece ${r[0].veces} veces.` },
    { titulo: 'La pareja ganadora se une', dur: 2, texto: `A partir de ahora «${r[0].a + r[0].b}» es una ficha más del vocabulario, y así se apunta la primera regla.` },
    { titulo: 'Se vuelve a contar y a unir', dur: 9, texto: `Tras ${VUELTAS} vueltas han aparecido ${r.slice(1).map((q) => `«${q.a + q.b}»`).join(', ')}. Nadie le ha explicado qué es una raíz: salen de contar. De ${estados[0].flat().length} fichas hemos bajado a ${estados.at(-1).flat().length}.` },
    { titulo: 'Las reglas parten palabras nuevas', dur: 4.5, texto: `«${nueva}» no estaba en los ejemplos. Se aplican las reglas en el mismo orden y queda en ${fases.at(-1).length} fichas: ${fases.at(-1).join(' + ')}. ${fases.at(-1).length >= nueva.length ? 'Ninguna regla le sirve, así que se queda en letras y sale más cara.' : 'Lo que no conoce se queda en letras.'}` },
    { titulo: 'El modelo solo ve números', dur: 1.8, texto: 'Cada ficha se cambia por su posición en el vocabulario. Por eso a un modelo le cuesta contar las letras de una palabra: no las ve por separado.' },
  ],
  alto: (W) => (W < 560 ? 520 : 316),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, cw = est ? 21 : 25, alto = est ? 30 : 34, hueco = est ? 4 : 6;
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
    const k = f(3) === 0 ? 0 : Math.min(VUELTAS - 1, 1 + Math.floor(f(3) * (VUELTAS - 1))), fin = f(3) >= 1;
    const pk = f(3) === 0 ? f(2) : f(3) >= 1 ? 1 : f(3) * (VUELTAS - 1) - (k - 1);
    const union = tramo(pk, 0.45, 0.85), regla = d.reglas[k], busca = f(1) > 0.35 && union <= 0.5 && !fin;
    const resalta = (t, i) => busca && ((t[i] === regla.a && t[i + 1] === regla.b) || (t[i - 1] === regla.a && t[i] === regla.b));
    const cols = est ? 1 : 2, bw = est ? 0 : 286, atenua = 1 - 0.65 * tramo(f(4), 0, 0.2);
    CORPUS.forEach((_, i) => palabra(4 + (i % cols) * bw, 8 + Math.floor(i / cols) * (alto + (est ? 9 : 16)), d.estados[k][i], d.estados[k + 1][i], union, resalta, tramo(turno(f(0), i, 6), 0, 1) * atenua));

    // Panel: recuento o reglas
    const px = est ? 4 : W - 188, py = est ? 252 : 16, pa = tramo(f(1), 0, 0.4), ancho = est ? W - 8 : 184;
    g.texto(fin ? 'Reglas aprendidas' : 'Parejas más repetidas', px, py, { color: 'suave', tam: 13, alfa: pa });
    if (!fin) regla.top.forEach(([par, n], i) => {
      const [a, b] = par.split('|'), y = py + 24 + i * 24, gana = i === 0;
      g.texto(`${a} + ${b}`, px, y, { mono: true, tam: 14, peso: gana ? 700 : 450, alfa: pa });
      g.caja(px + 92, y - 6, (ancho - 122) * (n / 8) * pa, 12, { relleno: gana ? 'marcador' : 'lineaFuerte', radio: 3, alfa: gana ? pa : 0.5 * pa });
      g.texto(String(n), px + ancho, y, { alin: 'right', tam: 13, alfa: pa });
    });
    else d.reglas.forEach((r, i) => {
      const col = est ? i % 2 : 0, y = py + 24 + (est ? Math.floor(i / 2) : i) * 22, activa = f(4) > 0 && f(4) < 1 && Math.floor(tramo(f(4), 0.25, 0.95) * 6.99) === i;
      g.texto(`${i + 1}. ${r.a} + ${r.b}`, px + col * (ancho / 2), y, { mono: true, tam: 13, peso: activa ? 700 : 450, color: activa ? 'tinta' : 'suave' });
    });

    // Palabra nueva
    const p4 = tramo(f(4), 0, 0.2);
    if (p4 > 0) {
      const t = tramo(f(4), 0.25, 0.95) * VUELTAS, r = Math.min(VUELTAS - 1, Math.floor(t)), y = est ? 400 : 214;
      g.linea(4, y - 34, est ? W - 4 : W - 210, y - 34, { grosor: 1, alfa: p4 });
      g.texto('Palabra nueva', 4, y - 14, { color: 'suave', tam: 13, alfa: p4 });
      palabra(4, y + 4, d.fases[r], d.fases[r + 1], tramo(t - r, 0.2, 0.8), null, p4, tramo(f(5), 0, 0.6));
      if (f(5) > 0) g.texto('Esto es lo que recibe el modelo', 4, y + alto + 44, { color: 'suave', tam: 13, alfa: tramo(f(5), 0.4, 1) });
    }
  },
};
