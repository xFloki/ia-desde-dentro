import { tramo, limitar, mezcla } from '../nucleo/lienzo.js';
import { mensajes, nodo, lerpXY } from '../nucleo/piezas.js';

// La conversación está escrita a mano. Lo que se calcula es el bucle (qué se pide, qué vuelve, cuándo se corta) y las horas.
const REUNION = 780, VIAJE = 90, OBRAS = 25, hora = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const TOOL = { ruta: { n: 'route', bien: '142 km, 1 h 30 min', pide: () => 'route("Córdoba", "Sevilla")' }, trafico: { n: 'traffic', bien: 'Roadworks: +25 min', pide: (s) => `traffic("A-4", "${hora(s)}")` } };
const ESTADOS = { va: 'works', falla: 'fails', no: 'removed' }, SIG = { va: 'falla', falla: 'no', no: 'va' };
const respuesta = (r, t, s) => {
  const fin = s + VIAJE + (t ? OBRAS : 0), si = fin <= REUNION;
  if (r) return { si, texto: `${si ? 'Yes' : 'No'}: you would arrive at about ${hora(fin)}.${si ? '' : ` Leave before ${t ? '11:00' : '11:30'}.`}${t ? '' : ' I don\'t know what the traffic is like.'}` };
  return { si: null, texto: t ? 'I don\'t know: there are roadworks that add 25 min, but I don\'t have the length of the journey.' : 'I don\'t know: I have neither the length of the journey nor the traffic.' };
};

export default {
  titulo: 'The loop of an agent',
  entradilla: 'An agent is a model that can use tools and look at what has happened before carrying on.',
  descripcion: 'A model reads the context, asks for a tool, the program runs it and the result goes back into the context. The loop repeats until the model answers.',
  controles: [{ id: 'ruta', tipo: 'libre', valor: 'va' }, { id: 'trafico', tipo: 'libre', valor: 'va' }, { id: 'tope', tipo: 'libre', valor: 3 }, { id: 'salida', tipo: 'libre', valor: 675 }],
  reto: { texto: 'With both tools working, get the agent to say that you will make it and be wrong.', bien: 'With a single round it looks at the route, but has no time to look at the traffic. It answers with what is in its context, and a piece of information is missing there.', solucion: { ruta: 'va', trafico: 'va', tope: 1, salida: 675 }, paso: 5, logrado: (v, d) => v.ruta === 'va' && v.trafico === 'va' && d.enganado },
  preparar({ ruta, trafico, tope, salida }) {
    // Cada herramienta disponible se pide una vez, o dos si la primera falla. Al llegar al límite se corta.
    const est = { ruta, trafico }, todo = Object.keys(est).flatMap((h) => (est[h] === 'va' ? [{ h, ok: true }] : est[h] === 'falla' ? [{ h, ok: false }, { h, ok: false }] : []));
    const V = todo.slice(0, tope), sabe = (h) => V.some((x) => x.h === h && x.ok), r = sabe('ruta'), t = sabe('trafico'), res = respuesta(r, t, salida), real = salida + VIAJE + OBRAS;
    return { est, V, sigue: todo[tope], tope, salida, r, t, res, real, enganado: res.si === true && real > REUNION };
  },
  pasos: (v, { V, sigue, tope, r, t, enganado, real }) => {
    const m = V.length, [a, b] = V, quien = 'The one that calls the tool is your program, not the model.';
    return [
      { titulo: 'Everything starts in the context', dur: 1.8, texto: 'The context is the text the model will see: instructions, list of available tools and request. The model remembers nothing that is not there.', pista: 'Drag the departure time and the request will change.' },
      { titulo: 'The model decides', dur: 2.4, texto: !m ? 'There are no tools left on the list, so it cannot ask for anything. It can only answer with what it already reads in the context.' : `${a.h === 'ruta' ? 'It does not know how long it takes, so instead of making it up it writes a request' : 'It has no way of knowing how long it takes, but it can find out about the traffic, so it writes a request'}: the name of a tool and its data. Nothing has happened in the real world yet, there is only text.` },
      { titulo: m ? 'Your program runs it' : 'There is nothing to run', dur: 2.8, texto: !m ? `${quien} As there is no request this time, the context stays the same.` : a.ok ? `${quien} This is where permissions and data are checked. The result is added to the context.` : `${quien} This time the service fails, and the error is added to the context too. Otherwise the model would not know what happened.`, pista: 'Tap a tool to make it fail, and again to remove it.' },
      { titulo: m > 1 ? 'Another round' : 'This time there is no other round', dur: 3.6 * Math.max(1, m - 1), texto: m > 1 ? (a.h !== b.h ? 'The model reads everything again, now with the new information, and decides to check the traffic. Nobody had programmed that second step: it came out of what it saw in the first.' : `The model reads the error and tries again, with the same result. ${m > 2 ? 'Then it tries the traffic.' : 'Insisting uses up rounds too.'}`)
        : sigue ? `The model would like to ${sigue.h === a.h ? 'try again' : 'check the traffic'}, but the limit is one round and your program accepts no more requests.` : m ? 'It has already used the only tool on the list, so it has nothing more to ask for.' : 'Without tools there is no loop: the model reads the context once and answers.' },
      { titulo: 'Until it can answer', dur: 2.8, texto: `${sigue ? `On reaching the limit of ${tope} ${tope > 1 ? 'rounds' : 'round'}, your program asks it to answer with what it has.` : m ? 'When it asks for no more tools, the loop ends.' : 'Without tools it answers straight away.'} ${enganado ? `It says you will make it, but there are roadworks and you would arrive at ${hora(real)}: it answers with what it has, and a piece of information is missing.` : !r ? 'It lacks the length of the journey and says so. A real model would sometimes make it up.' : 'Each round makes the context longer and costs money, and a mistake can drag on, so a limit on the number of rounds is always set.'} The conversation was written beforehand.`, pista: 'Change the time, the tools or the limit and look at the answer.' },
    ];
  },
  alto: (W) => (W < 560 ? 860 : 474),
  dibujar(g, { W, f, T, d, v }) {
    const est = W < 560, L = est ? W : W * 0.43, bw = est ? 104 : 124, bh = 46, y0 = est ? 6 : 26, pw = est ? 152 : 166, ph = 108, px = L - pw - 4, py = y0 + (est ? 84 : 112), m = d.V.length;
    const C = [[4, y0], [L - bw - 4, y0], null, [4, py + 34]], cx = (n) => C[n][0] + bw / 2;
    const tramos = { '01': [4 + bw + 5, y0 + bh / 2, C[1][0] - 5, y0 + bh / 2], 12: [cx(1), y0 + bh + 5, cx(1), py - 5], 20: [px - 5, py + 18, cx(0), y0 + bh + 6], 13: [C[1][0] + (est ? 2 : 16), y0 + bh + 5, 4 + bw - 14, py + 28] };
    const k = limitar(Math.ceil(T) - 1, 0, 4), ruta = [[0], [0, 1], m ? [1, 2, 0] : [1], m > 1 ? [0, ...d.V.slice(1).flatMap(() => [1, 2, 0])] : [0], [0, 1, 3]][k];
    const s = tramo(f(k), 0, 0.95) * (ruta.length - 1), i = Math.min(ruta.length - 1, Math.floor(s + 1e-6)), q = s - i, vuelta = k === 3 ? Math.min(m - 1, 1 + Math.floor(Math.max(0, i - (q < 0.5 ? 1 : 0)) / 3)) : 0;
    const activo = (n) => (ruta[i] === n && q < 0.5 ? 1 - tramo(q, 0, 0.4) : ruta[i + 1] === n && q >= 0.5 ? tramo(q, 0.6, 1) : 0);
    for (const [id, p] of Object.entries(tramos)) {
      const [a, b] = [+id[0], +id[1]], usado = ruta.some((r, j) => r === a && ruta[j + 1] === b && s > j);
      if ((id === '13') !== (k === 4) && (id === '13' || id === '20')) continue;
      g.flecha(...p, { color: usado ? 'tinta' : 'lineaFuerte', grosor: usado ? 3 : 2, punzon: 10, alfa: id !== '01' && id !== '13' && !m ? 0.3 : 1 });
    }
    [['Context', 'd1'], ['Model', 'd2'], , ['Answer', 'd5']].forEach(([n, color], j) => nodo(g, n, ...C[j], bw, bh, { color, activo: activo(j), alfa: j === 3 && k < 4 ? 0.45 : 1 }));
    // Herramientas: cada fila se toca para que funcione, falle o no esté
    g.caja(px, py, pw, ph, { relleno: 'panel', color: 'd3', grosor: 2 });
    g.texto('Tools', px + 10, py + 14, { tam: 13, peso: 600, color: 'suave' });
    Object.keys(TOOL).forEach((h, j) => {
      const e = d.est[h], y = py + 28 + j * 38, x = px + 6, w = pw - 12, act = d.V[vuelta]?.h === h ? activo(2) : 0, no = e === 'no', c = act > 0.5 ? 'marcadorTinta' : e === 'falla' ? 'mal' : no ? 'suave' : 'bien';
      g.caja(x, y, w, 34, { relleno: no ? undefined : 'fondo', color: e === 'falla' ? 'mal' : no ? 'lineaFuerte' : 'd3', grosor: 1.5, raya: no ? [4, 4] : [] });
      if (act > 0) g.caja(x, y, w, 34, { relleno: 'marcador', color: 'marcadorTinta', alfa: act });
      g.texto(TOOL[h].n, x + 8, y + 17, { mono: true, tam: 13, peso: 600, color: act > 0.5 ? 'marcadorTinta' : no ? 'suave' : 'tinta' });
      if (no) g.linea(x + 6, y + 17, x + 10 + g.ancho(TOOL[h].n, { mono: true, tam: 13, peso: 600 }), y + 17, { color: 'suave', grosor: 1.5 });
      g.texto(ESTADOS[e], x + w - 8, y + 17, { alin: 'right', tam: 12, peso: 600, color: c });
      if (f(0) === 1) g.zona(x, y, w, 34, h, SIG[e], { etiqueta: `Tool ${h === 'ruta' ? 'route' : 'traffic'}: ${ESTADOS[e]}. Tap to change it` });
    });
    if (q > 0.05 && q < 0.95) { const [x1, y1, x2, y2] = tramos[`${ruta[i]}${ruta[i + 1]}`]; g.circulo(...lerpXY([x1, y1], [x2, y2], tramo(q, 0.1, 0.9)), 8, { relleno: 'marcador', color: 'marcadorTinta', grosor: 2 }); }

    // Registro: la petición, una tarjeta por vuelta y la respuesta
    const pide = (j) => limitar(j ? (f(3) * (m - 1) - j + 1) * 3 - 1 : f(1) * 2 - 1), vuelve = (j) => limitar(j ? (f(3) * (m - 1) - j + 1) * 4 - 3 : f(2) * 2 - 1), fin = limitar(f(4) * 2.4 - 1.4);
    const x = est ? 2 : L + 22, w = est ? W - 4 : W - x - 2, yl = est ? py + ph + 220 : 26;
    g.texto('Context the model reads', x, yl - 16, { tam: 13, color: 'suave' });
    let y = mensajes(g, x, yl, w, [{ de: 'Person', texto: `I have a meeting in Sevilla at 13:00. Will I make it if I leave Córdoba at ${hora(d.salida)}?`, color: 'd1', p: f(0) * 2 }], { hueco: 7 });
    d.V.forEach(({ h, ok }, j) => {
      const a = tramo(pide(j), 0, 1), b = tramo(vuelve(j), 0, 1), alto = 42 + 22 * b, e = { tam: 13.5, mono: true }; if (a <= 0) return;
      const yy = y + (1 - a) * 10;
      g.caja(x, yy, w, alto, { relleno: 'panel', color: 'linea', grosor: 1.5, alfa: a });
      g.caja(x, yy, 5, 42, { relleno: 'd2', radio: 2, alfa: a }); g.caja(x, yy + 42, 5, 22 * b, { relleno: ok ? 'd3' : 'mal', radio: 2, alfa: a });
      g.texto(`Round ${j + 1}: the model asks and your program runs it`, x + 14, yy + 13, { tam: 12, peso: 600, color: 'suave', alfa: a });
      g.texto(TOOL[h].pide(d.salida), x + 14, yy + 31, { ...e, alfa: a });
      g.texto(ok ? TOOL[h].bien : 'Error: no response', x + 14, yy + 51, { ...e, peso: 600, color: ok ? 'd3' : 'mal', alfa: b });
      y += (alto + 7) * a;
    });
    mensajes(g, x, y, w, [{ de: 'Model answers', texto: d.res.texto, color: d.enganado ? 'mal' : 'd5', p: fin }]);

    // Límite de vueltas
    const n = d.V.filter((_, j) => vuelve(j) >= 1).length, yt = py + ph + (est ? 18 : 24), men = 1 + d.V.filter((_, j) => pide(j) >= 1).length + n + (fin >= 1);
    g.texto('Limit of rounds', 4, yt, { tam: 13, color: 'suave' });
    [[-1, 4], [1, 130]].forEach(([z, bx]) => {
      const val = limitar(d.tope + z, 1, 4), puede = val !== d.tope;
      g.caja(bx, yt + 12, 34, 34, { relleno: 'panel', color: 'lineaFuerte', alfa: puede ? 1 : 0.4 });
      g.linea(bx + 11, yt + 29, bx + 23, yt + 29, { color: 'tinta', grosor: 2.5, alfa: puede ? 1 : 0.4 }); if (z > 0) g.linea(bx + 17, yt + 23, bx + 17, yt + 35, { color: 'tinta', grosor: 2.5, alfa: puede ? 1 : 0.4 });
      if (puede && f(0) === 1) g.zona(bx, yt + 12, 34, 34, 'tope', val, { etiqueta: `${z > 0 ? 'Raise' : 'Lower'} the limit of rounds to ${val}` });
    });
    for (let j = 0; j < d.tope; j++) g.circulo(84 + (j - (d.tope - 1) / 2) * 20, yt + 29, 7, { relleno: j < n ? 'd4' : 'panel', color: 'd4', grosor: 2 });
    g.texto(`Rounds: ${n}`, 186, yt + 20, { peso: 600 }); g.texto(`Messages: ${men}`, 186, yt + 40, { color: 'suave' });

    // El viaje: lo que el modelo sabe, macizo; lo que le falta, a rayas al final
    const ya = yt + 112, X = (z) => 6 + ((z - 625) / (840 - 625)) * (L - 14), sabeR = d.V.some((z, j) => z.h === 'ruta' && z.ok && vuelve(j) >= 1), sabeT = d.V.some((z, j) => z.h === 'trafico' && z.ok && vuelve(j) >= 1), S = d.salida, ff = tramo(f(4), 0.7, 1);
    g.texto(f(4) === 1 ? 'What the model knows and what would happen' : 'The journey, as far as the model knows', 4, yt + 70, { tam: 13, color: 'suave' });
    g.linea(4, ya, L - 6, ya, { color: 'lineaFuerte', grosor: 1.5 });
    [660, 720, 780, 840].forEach((z) => { g.linea(X(z), ya, X(z), ya + 4, { color: 'lineaFuerte', grosor: 1.5 }); g.texto(hora(z), Math.min(X(z), L - 22), ya + 13, { alin: 'center', tam: 12, color: 'suave', peso: z === REUNION ? 700 : 450 }); });
    const barra = (a, b, sabe, s2, pq) => {
      const w2 = X(b) - X(a);
      if (sabe) { g.caja(X(a), ya - 25, w2, 22, { relleno: 'd3', radio: 3 }); if (w2 > 60) g.texto(s2, X(a) + w2 / 2 + 6, ya - 14, { alin: 'center', tam: 12, peso: 600, color: 'fondo' }); }
      else if (pq > 0) g.caja(X(a) + 1, ya - 24, w2 - 2, 20, { color: 'mal', raya: [4, 3], grosor: 1.75, radio: 3, alfa: pq });
    };
    barra(S, S + VIAJE, sabeR, 'viaje', ff); barra(S + VIAJE, S + VIAJE + OBRAS, sabeT, '', ff);
    g.linea(X(REUNION), ya - 32, X(REUNION), ya + 3, { color: 'd4', grosor: 2.5, raya: [5, 4] });
    g.circulo(X(S), ya - 14, 7, { relleno: 'd1', color: 'fondo', grosor: 2 });
    g.texto(`You leave at ${hora(S)}`, 4, ya + 36, { tam: 13.5, peso: 600 });
    g.texto(`You would arrive at ${hora(d.real)}`, L - 6, ya + 36, { tam: 13.5, peso: 600, alin: 'right', color: d.real > REUNION ? 'mal' : 'bien', alfa: ff });
    if (f(0) === 1) g.asa(X(S), ya - 14, 'salida', (mx) => limitar(Math.round((625 + ((mx - 6) / (L - 14)) * (840 - 625)) / 5) * 5, 630, 720), { eje: 'x', r: 12, etiqueta: `Departure time: ${hora(S)}` });
    if (sabeT || ff === 1) g.nota(X(S + VIAJE), ya - 27, X(OBRAS) - X(0), 26, `Roadworks: 25 more minutes. ${sabeT ? 'The model knows' : 'The model does not know'}.`);
  },
};
