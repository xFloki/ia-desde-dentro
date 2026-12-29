import { num, tramo, turno, mezcla, limitar } from '../nucleo/lienzo.js';

// Candidatas, probabilidades y reglas escritas a mano; el filtro, el reparto y la lectura del JSON se calculan.
// Cada candidata: [token, probabilidad, 1 si la permite el esquema, 1 si aun prohibida deja seguir escribiendo]
const TURNOS = [
  { regla: 'It has to start with {', c: [['Sure', 0.52, 0], ['{', 0.31, 1], ['Here', 0.12, 0], ['[', 0.05, 0]] },
  { regla: 'The key "name" comes next', c: [['"name"', 0.71, 1], ['"person"', 0.17, 0, 1], ['name', 0.08, 0], ['}', 0.04, 0]] },
  { regla: 'After a key comes a colon', c: [[':', 0.95, 1], ['=', 0.03, 0], [',', 0.02, 0]] },
  { regla: 'The value is a text', c: [['"Ana"', 0.83, 1], ['Ana', 0.11, 0], ['"Eva"', 0.04, 1], ['null', 0.02, 0, 1]] },
  { regla: 'The key "age" is missing', c: [[',"age":', 0.64, 1], ['}', 0.29, 0], ['.', 0.07, 0]] },
  { regla: 'The value is a number', c: [['"34"', 0.46, 0, 1], ['34', 0.41, 1], ['thirty', 0.1, 0], ['43', 0.03, 1]] },
  { regla: 'All the keys are there: it has to be closed', c: [['}', 0.77, 1], [' years', 0.2, 0], [',', 0.03, 0]] },
];
const N = TURNOS.length, mayor = (q) => q.indexOf(Math.max(...q));
/** Lo que haría el programa que recibe el texto: leerlo de verdad y compararlo con el esquema. */
const leer = (s) => {
  let o; try { o = JSON.parse(s); } catch { return { ok: false, json: false, por: 'It is not JSON: the program cannot read it.' }; }
  const por = !('name' in o) ? 'It is JSON, but "name" is missing.' : typeof o.name !== 'string' ? 'It is JSON, but the name is not a text.' : !('age' in o) ? 'It is JSON, but "age" is missing.' : typeof o.age !== 'number' ? 'It is JSON, but the age is a text.' : '';
  return { ok: !por, json: true, por, o };
};
/** Escribe turno a turno: manda la elección del lector si vale y, si no hay, la preferida. */
const escribir = (elige, filtro) => {
  const pasos = [];
  for (let k = 0; k < N; k++) {
    const c = TURNOS[k].c, s = c.reduce((a, [, p, ok]) => a + p * ok, 0), q = c.map(([, p, ok]) => (filtro ? (ok ? p / s : 0) : p)), i = elige[k] != null && q[elige[k]] > 0 ? elige[k] : mayor(q);
    pasos.push({ k, q, i, antes: pasos.map((z) => z.s).join(''), s: c[i][0], ok: c[i][2] });
    if (!c[i][2] && !c[i][3]) break;
  }
  return pasos;
};
const LIBRE = escribir([], false); // sin ayuda se rompe en el primer token

export default {
  titulo: 'Structured output',
  entradilla: 'How to force a model to write JSON that your program can always read.',
  descripcion: 'Before each choice the model makes, a schema crosses out the tokens that would break the format. The model chooses among the ones that are left and the JSON is completed token by token.',
  // elige: token escogido en cada turno (null, el preferido). mira: turno que se está viendo (null, el último).
  controles: [{ id: 'filtro', tipo: 'libre', valor: true }, { id: 'juego', tipo: 'libre', valor: { elige: [], mira: null } }],
  reto: { texto: 'Remove the filter and, choosing the tokens yourself, get JSON that meets the schema.', bien: 'You have done the filter\'s work by hand. In the first token and in the age, the model\'s favourite broke the format. In the others it was right on its own.', solucion: { filtro: false, juego: { elige: [1, null, null, null, null, 1], mira: null } }, paso: 5, logrado: (v, d) => !v.filtro && d.fin.ok },
  preparar({ filtro, juego }) {
    const P = escribir(juego.elige, filtro), texto = P.map((p) => p.s).join('');
    return { filtro, P, texto, fin: leer(texto), mira: Math.min(P.length - 1, juego.mira ?? P.length - 1), roto: P.find((p) => !p.ok) };
  },
  pasos: (v, { filtro, P, fin, roto, texto }) => [
    { titulo: 'Asking nicely is not enough', dur: 2.4, texto: 'We ask a model for a person\'s details in JSON. Its favourite token to start with is "Sure", from "Sure, here you have…". The sentence is polite, but the program expecting JSON will fail. The probabilities in this example are written by hand.' },
    { titulo: 'The schema says what may come', dur: 2.2, texto: 'The schema requires a name of type text and an age of type number. From it comes, for each point in the writing, the list of tokens that do not break the format.' },
    { titulo: filtro ? 'The invalid ones are crossed out' : 'Without a filter nothing is crossed out', dur: 2.4, texto: filtro ? 'Before choosing, the probability of the forbidden tokens is set to zero and the rest share out 100%. The model is the same: it has only had options taken away.' : `With the filter removed, the schema is there but nobody applies it. ${P[0].ok ? 'You chose the brace yourself, which was not the favourite.' : `"${P[0].s}" is written and the format is already broken at the first token.`}`, pista: 'Tap the filter to remove it and put it back.' },
    { titulo: 'It repeats with every token', dur: 1 + 8 * P.length / N, texto: filtro ? 'The rules change depending on what is already written. Look at the age: the model preferred "34" in quotes, which would be a text, and the filter makes it write the number.' : !roto ? 'Without a filter, the format was saved because every token chosen was one of the valid ones. With the model\'s preferences it would have broken at the first one.' : `Without a filter, "${roto.s.trim()}" does not fit what the schema asks for at that point. ${fin.json ? 'The JSON can be read, but it does not contain what the program expects.' : 'From there on the text cannot be fixed, and here the writing stops.'}`, pista: 'Tap a token already written to go back to it and choose another.' },
    { titulo: 'The form is guaranteed, the content is not', dur: 2, texto: filtro ? 'The result always meets the schema, unless it is cut off for length. But the age being a number does not mean that it is the right one: the data has to be checked all the same.' : `${fin.ok ? 'This time it meets the schema, but without the filter nothing guaranteed it.' : 'Without the filter there is no guarantee, and this time the result is no use.'} And even if the form were perfect, the data would have to be checked all the same: there being an age does not mean that it is the right one.` },
  ],
  alto: (W) => (W < 560 ? 520 : 316),
  dibujar(g, { W, f, d }) {
    const est = W < 560, { P, filtro } = d, n = P.length, av = f(3) * Math.max(1, n - 1), rep = f(3) >= 1, k = rep ? d.mira : f(3) > 0 ? Math.min(n - 1, 1 + Math.min(n - 2, Math.floor(av))) : 0, loc = rep ? 1 : f(3) > 0 && n > 1 ? av - (k - 1) : f(3) > 0 ? 1 : 0;
    const t = TURNOS[k], p = P[k], filt = !filtro ? 0 : f(3) > 0 ? tramo(loc, 0.15, 0.45) : tramo(f(2), 0, 0.5), elige = f(3) > 0 ? tramo(loc, 0.6, 0.85) : tramo(f(2), 0.6, 0.95), fin = f(4), juega = rep && fin === 0;
    // Lo escrito, token a token. Cada uno se toca para volver a su turno.
    const tam = est ? 12.5 : 18, m = { mono: true, tam, peso: 600 }, hB = est ? 78 : 50, hF = 32, sitios = []; let cx = 12, cy = est ? 31 : 35;
    const escritos = rep || fin > 0 ? n : k + (elige >= 1 ? 1 : 0), verP = (z) => z.s.trim();
    P.forEach((z) => { const w = Math.max(est ? 24 : 34, g.ancho(verP(z), m) + (est ? 8 : 16)); if (cx + w > W - 8) { cx = 12; cy += 35; } sitios.push([cx, cy, w]); cx += w + (est ? 3 : 5); });
    g.texto('Written so far', 4, 10, { tam: 13, color: 'suave' });
    g.caja(4, 24, W - 8, hB, { relleno: 'panel', color: fin > 0 ? (d.fin.ok ? 'd5' : 'mal') : 'lineaFuerte', grosor: 2 });
    P.slice(0, escritos).forEach((z, i) => {
      const [x, y, w] = sitios[i], aqui = juega && i === k, malo = !z.ok, pone = rep || fin > 0 || i < k;
      g.ficha(verP(z), x, y, w, hF - (est ? 2 : 3), { ...m, relleno: aqui ? 'marcador' : 'fondo', tinta: aqui ? 'marcadorTinta' : malo ? 'mal' : 'tinta', color: malo ? 'mal' : aqui ? 'marcadorTinta' : pone ? 'd5' : 'lineaFuerte', grosor: malo ? 2.5 : 1.5 });
      if (juega) g.zona(x, y, w, hF - 2, 'juego', (j) => ({ ...j, mira: i }), { etiqueta: `Token ${i + 1}: ${verP(z)}. Tap to go back to this point`, puesto: aqui });
    });
    if (!rep && fin === 0 && elige < 1) { const s = sitios[Math.min(escritos, n - 1)] ?? [12, 35]; g.caja(s[0] + 1, s[1] + 4, 2.5, 22, { relleno: 'tinta', radio: 1, alfa: 1 - tramo(elige, 0, 0.6) }); }
    // Esquema y filtro
    const pe = tramo(f(1), 0, 0.6), y0 = est ? 124 : 96, xe = est ? 4 : W * 0.6, ye = est ? 318 : y0, we = est ? W - 8 : W * 0.4 - 4;
    if (pe > 0) {
      g.texto('Schema', xe, ye, { tam: 13, color: 'suave', alfa: pe });
      [['name', 'text'], ['age', 'number']].forEach(([a, b], i) => {
        const y = ye + 28 + i * 34, hasta = P.slice(0, juega ? k + 1 : escritos), val = hasta.find((z) => z.k === (i ? 5 : 3)), hay = val && (i || P[1].s === '"name"'), bien = hay && val.ok, toca = fin === 0 && f(2) > 0 && (i ? k >= 4 && k < 6 : k >= 1 && k < 4);
        g.caja(xe, y - 14, we, 28, { relleno: 'panel', color: 'd4', grosor: toca ? 3 : 1.5, alfa: pe });
        g.texto(a, xe + 12, y, { peso: 600, alfa: pe }); g.texto(b, xe + we - (val ? 36 : 12), y, { alin: 'right', color: 'suave', alfa: pe });
        if (bien) g.camino([[xe + we - 24, y], [xe + we - 19, y + 5], [xe + we - 10, y - 6]], { color: 'bien', grosor: 3 });
        else if (val) [[-1, 1], [1, -1]].forEach(([u]) => g.linea(xe + we - 22, y - 5 * u, xe + we - 12, y + 5 * u, { color: 'mal', grosor: 3 }));
      });
      const yf = ye + 86, pf = Math.max(0, Math.min(1, tramo(f(1), 0.5, 1)));
      g.caja(xe, yf, we, 36, { relleno: filtro ? 'd4' : 'panel', alfaRelleno: filtro ? 0.12 : 1, color: filtro ? 'd4' : 'lineaFuerte', grosor: 2, raya: filtro ? [] : [5, 5], alfa: pf });
      g.texto(filtro ? 'Filter on' : 'Filter off', xe + 12, yf + 18, { tam: 14, peso: 600, alfa: pf });
      g.caja(xe + we - 46, yf + 9, 34, 18, { relleno: filtro ? 'd4' : 'fondo', color: filtro ? 'd4' : 'lineaFuerte', radio: 9, alfa: pf }); g.circulo(xe + we - (filtro ? 21 : 37), yf + 18, 6, { relleno: filtro ? 'fondo' : 'lineaFuerte', alfa: pf });
      if (f(2) === 1) g.zona(xe, yf, we, 36, 'filtro', (x) => !x, { etiqueta: `Filter ${filtro ? 'on. Tap to remove it' : 'off. Tap to put it back'}`, puesto: filtro });
      if (fin === 0) g.parrafo(t.regla, xe, yf + 58, we, { tam: 15, peso: 600, alfa: pe });
    }
    // Candidatas: con el filtro puesto, las prohibidas se quedan sin barra y se tachan
    const wB = est ? W - 8 : W * 0.55 - 10, wN = est ? 92 : 112, a0 = 1 - tramo(fin, 0, 0.3), dy = est ? 40 : 46, hC = est ? 32 : 36;
    if (a0 > 0) {
      g.texto(juega && n > 1 ? `Token ${k + 1}: what the model proposes` : 'Tokens the model proposes', 4, y0, { tam: 13, color: 'suave', alfa: a0 });
      t.c.forEach(([s, pr, ok], i) => {
        const y = y0 + (est ? 30 : 36) + i * dy, a = (f(3) === 0 ? turno(f(0), i, 4) : 1) * a0, q = filtro ? mezcla(pr, p.q[i], filt) : pr, x0 = 4, gana = i === p.i ? elige : 0, vale = p.q[i] > 0, ap = ok || !filtro ? 1 : 1 - 0.5 * filt, malo = !ok && (filtro ? filt > 0 : gana > 0);
        const L = (wB - wN - 62) * q;
        g.caja(x0 + wN + 10, y - 9, L, 18, { relleno: 'd2', radio: 3, alfa: a * ap });
        g.texto(`${num(100 * q, 0)}%`, x0 + wN + 18 + L, y, { tam: 14, peso: 600, alfa: a * ap });
        g.ficha(s.trim(), x0, y - hC / 2, wN, hC, { mono: true, tam: 14, peso: 600, alfa: a * ap, relleno: gana > 0.5 ? 'marcador' : 'panel', tinta: gana > 0.5 ? 'marcadorTinta' : 'tinta', color: malo ? 'mal' : 'lineaFuerte', grosor: malo && gana > 0 ? 3 : 1.5 });
        if (!ok && filtro && filt > 0) g.linea(x0 + 4, y, x0 + 4 + (wN - 8) * filt, y, { color: 'mal', grosor: 2.5, alfa: a0 });
        // El token elegido sube a su sitio
        if (gana > 0 && gana < 1) { const [sx, sy, sw] = sitios[k]; g.ficha(s.trim(), mezcla(x0, sx, gana), mezcla(y - hC / 2, sy, gana), mezcla(wN, sw, gana), 29, { ...m, relleno: 'marcador', tinta: 'marcadorTinta', color: 'marcadorTinta' }); }
        if (!juega) return;
        if (vale) g.zona(x0, y - hC / 2, wN, hC, 'juego', ({ elige: e }) => ({ elige: [...Array.from({ length: k }, (_, j) => e[j] ?? null), i], mira: limitar(k + (ok || t.c[i][3] ? 1 : 0), 0, N - 1) }), { etiqueta: `Choose ${s.trim()}, with ${num(100 * p.q[i], 0)}%`, puesto: i === p.i });
        else g.nota(x0, y - hC / 2, wN, hC, `Forbidden here. ${t.regla}. The model gave it ${num(100 * pr, 0)}%.`);
      });
    }
    if (fin > 0) {
      const a = tramo(fin, 0.3, 0.8), ok = d.fin.ok, col = ok ? 'bien' : 'mal', y = y0 + 6;
      g.texto('What your program does', 4, y0, { tam: 13, color: 'suave', alfa: a });
      const filas = ok ? [['name', `"${d.fin.o.name}"`], ['age', String(d.fin.o.age)]] : [];
      g.caja(4, y + 12, wB, ok ? 104 : 74, { relleno: 'panel', color: col, grosor: 2.5, alfa: a });
      g.texto(filtro ? 'Format: always valid' : ok ? 'Format: valid, this time' : d.fin.json ? 'Format: not met' : 'Format: broken', 18, y + 34, { tam: 17, peso: 700, color: col, alfa: a });
      if (ok) filas.forEach(([c, x], i) => { g.texto(c, 18, y + 64 + i * 26, { color: 'suave', alfa: a }); g.texto(x, 92, y + 64 + i * 26, { mono: true, peso: 600, tam: 16, alfa: a }); });
      else g.parrafo(d.fin.por, 18, y + 58, wB - 28, { tam: est ? 13 : 14.5, alfa: a, interlinea: 18 });
      if (ok) g.parrafo(`Is ${d.fin.o.name} ${d.fin.o.age} years old? The filter does not know.`, 4, y + 138, wB, { tam: 15.5, peso: 600, alfa: a, interlinea: 21 });
      else g.parrafo(filtro || d.texto === LIBRE[0].s ? '' : `What the model would have written without help: "${LIBRE[0].s}".`, 4, y + 110, wB, { tam: 14.5, color: 'suave', alfa: a, interlinea: 20 });
    }
  },
};
