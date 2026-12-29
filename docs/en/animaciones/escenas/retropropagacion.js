import { num, tramo, mezcla, limitar } from '../nucleo/lienzo.js';

// Red mínima: 2 entradas, 2 neuronas ocultas con tanh y 1 salida lineal. Error = (salida − objetivo)².
const TASA = 0.2, TOPE = 1.5;
const PESOS = { a: [[0.4, -0.6], [0.7, 0.2]], b: [0.5, -0.8] };  // a[j][i]: entrada i → oculta j
const adelante = (p, x, meta) => {
  const h = p.a.map((f) => Math.tanh(f[0] * x[0] + f[1] * x[1])), y = p.b[0] * h[0] + p.b[1] * h[1];
  return { h, y, e: (y - meta) ** 2 };
};
const atras = (p, x, meta, r) => {
  const dy = 2 * (r.y - meta), db = r.h.map((h) => dy * h), dh = p.b.map((b) => dy * b);
  return { dy, db, dh, da: r.h.map((h, j) => x.map((xi) => dh[j] * (1 - h * h) * xi)) };
};
// Un peso se nombra con su sitio: 'b1' es de la oculta 1 a la salida y 'a01', de la entrada 1 a la oculta 0.
const leer = (o, s) => (s[0] === 'b' ? o.b[+s[1]] : o.a[+s[1]][+s[2]]);
const con = (p, s, w) => ({ a: p.a.map((f, j) => f.map((z, i) => (s === `a${j}${i}` ? w : z))), b: p.b.map((z, j) => (s === `b${j}` ? w : z)) });
const corto = (z) => num(z).replace(/,?0+$/, ''), par = (z) => (z < 0 ? `(${corto(z)})` : corto(z));

export default {
  titulo: 'Backpropagation',
  entradilla: 'How the blame for the error is shared among all the weights of a network.',
  descripcion: 'A network of five neurons calculates its output going forwards, the error comes back spreading along the connections, and the weights are corrected. Alongside, you see how the error changes when a single weight moves.',
  controles: [{ id: 'x', tipo: 'libre', valor: [1, 0.5] }, { id: 'meta', tipo: 'libre', valor: 1 }, { id: 'pesos', tipo: 'libre', valor: PESOS }, { id: 'sel', tipo: 'libre', valor: 'b1' }],
  reto: {
    texto: 'Without setting any input to zero, get the four weights on the left to have zero gradient even though the error is still above 0.5.',
    bien: 'The blame reaches the first layer multiplied by the output weights. If those are zero, nothing arrives, and that layer stops learning even though the network is wrong.',
    solucion: { x: [1, 0.5], meta: 1, pesos: { ...PESOS, b: [0, 0] }, sel: 'a00' }, paso: 4,
    logrado: (v, d) => d.r.e > 0.5 && v.x.every((z) => Math.abs(z) > 0.05) && d.gr.da.flat().every((z) => Math.abs(z) < 0.005),
  },
  preparar({ x, meta, pesos: p }) {
    const r = adelante(p, x, meta), gr = atras(p, x, meta, r);
    const p2 = { a: p.a.map((f, j) => f.map((w, i) => w - TASA * gr.da[j][i])), b: p.b.map((w, j) => w - TASA * gr.db[j]) };
    return { r, gr: { ...gr, a: gr.da, b: gr.db }, p2, r2: adelante(p2, x, meta) };
  },
  pasos: ({ x, meta, pesos: p }, { r, gr, p2, r2 }) => {
    const bien = r.e < 0.005, peor = r2.e > r.e + 0.005, plano = [...gr.da.flat(), ...gr.db].every((z) => Math.abs(z) < 0.005);
    return [
      { titulo: 'Forwards: the hidden layer', dur: 3, texto: `Each neuron multiplies its inputs by the weights of its connections, adds them up and applies the hyperbolic tangent. The top one: tanh(${par(x[0])} × ${par(p.a[0][0])} + ${par(x[1])} × ${par(p.a[0][1])}) = ${num(r.h[0])}.`, pista: 'Turn the knob on the inputs and look at the hidden layer.' },
      { titulo: 'Forwards: the output and the error', dur: 2.8, texto: `The output is ${num(r.y)}, ${bien ? 'almost what we wanted:' : 'but we wanted'} ${corto(meta)}. The error is the difference squared: ${num(r.e)}. ${bien ? 'There is almost nothing to correct here.' : 'Now we have to find out which weights are to blame.'}`, pista: 'Turn the knob on the output to change the target.' },
      { titulo: 'Backwards: the last weights', dur: 3, texto: `We start at the end. If the output goes up a touch, the error changes by ${num(gr.dy)} times that touch. Multiplied by the value of each hidden neuron, it gives the gradient of its weight: ${num(gr.db[0])} and ${num(gr.db[1])}.`, pista: 'Tap one of the two weights on the right and drag the ball: its gradient is the slope.' },
      { titulo: 'Backwards: the layer before', dur: 3.4, texto: 'The same calculation is chained one layer further back, reusing what has already been calculated. That is the chain rule, and it is why a single backward pass is enough to get the gradient of all the weights.', pista: 'Tap any weight and change it with the ball. The thickness of each connection is its share of the blame.' },
      { titulo: 'The weights are corrected', dur: 2.6, texto: `Each weight moves against its gradient, with a rate of ${num(TASA, 1)}. The weight at the bottom right, for example, ${Math.abs(p2.b[1] - p.b[1]) < 0.005 ? `stays at ${num(p.b[1])}, because its gradient is almost zero` : `goes from ${num(p.b[1])} to ${num(p2.b[1])}`}.`, pista: 'Tap a weight to see its step: it always goes downhill.' },
      { titulo: plano ? 'The network does not change' : peor ? 'This time it overshoots' : 'The network is less wrong', dur: 3, texto: `We repeat the forward calculation with the new weights: the output goes from ${num(r.y)} to ${num(r2.y)} and the error, from ${num(r.e)} to ${num(r2.e)}. ${plano ? 'Without a gradient there is no correction.' : peor ? 'All the weights moved at once and the step was too big.' : 'Training means repeating this with many examples.'}`, pista: 'Change the inputs or the target and see whether the step still improves things.' },
    ];
  },
  alto: (W) => (W < 560 ? 540 : 380),
  dibujar(g, { W, H, f, v, d }) {
    const est = W < 560, R = est ? 24 : 30, qp = tramo(f(2), 0, 0.2), gw = est ? W : mezcla(W, W * 0.6, qp), gh = est ? 330 : H, y1 = est ? 80 : 100, y2 = gh - (est ? 98 : 104), cy = (y1 + y2) / 2;
    const cx = [R + 14, gw * (est ? 0.5 : 0.48), gw - R - 14], E = [[cx[0], y1], [cx[0], y2]], O = [[cx[1], y1], [cx[1], y2]], S = [cx[2], cy], { x, meta, pesos: p } = v;
    const ida = [tramo(f(0), 0, 0.6), tramo(f(1), 0, 0.5)], vuelta = [tramo(f(2), 0.2, 0.75), tramo(f(3), 0, 0.7)], cambio = tramo(f(4), 0.1, 0.8), nuevo = f(5);
    const n1 = tramo(nuevo, 0, 0.35), n2 = tramo(nuevo, 0.35, 0.7), tam = est ? 12 : 14, quieto = f(0) === 1, sel = v.sel[0] === 'a' && f(3) === 0 ? 'b1' : v.sel;

    const arista = (P, Q, s, pi, pv, pn, donde, dy, nota) => {
      const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), ux = (Q[0] - P[0]) / L, uy = (Q[1] - P[1]) / L, w = leer(p, s), grad = leer(d.gr, s);
      const a = [P[0] + ux * R, P[1] + uy * R], b = [Q[0] - ux * R, Q[1] - uy * R], wAct = mezcla(w, leer(d.p2, s), cambio), nulo = Math.abs(wAct) < 0.005;
      const M = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t)], grosor = 1 + 3 * Math.abs(wAct), culpa = Math.abs(grad) < 0.005 ? 0 : 1.5 + 3 * Math.min(2.5, Math.abs(grad));
      g.linea(...a, ...b, { grosor, raya: nulo ? [4, 5] : [] });
      for (const t of [pi, pn]) if (t > 0 && t < 1) { g.linea(...a, ...M(t), { color: 'd1', grosor }); g.circulo(...M(t), 6, { relleno: 'd1' }); }
      if (pv > 0 && nuevo === 0 && culpa) { g.linea(...b, ...M(1 - pv), { color: 'd4', grosor: culpa }); if (pv < 1) g.circulo(...M(1 - pv), 4 + culpa, { relleno: 'd4' }); }
      const [mx, my0] = M(donde), my = my0 + dy, conG = pv > 0.6 && nuevo === 0, hh = conG ? 38 : 22, ww = est ? 48 : 60, activo = qp === 1 && sel === s;
      g.caja(mx - ww / 2, my - 11, ww, hh, { relleno: activo ? 'marcador' : 'fondo', color: activo ? 'marcadorTinta' : cambio > 0 && cambio < 1 ? 'acento' : 'linea', grosor: 1.5 });
      g.texto(num(wAct), mx, my, { alin: 'center', tam, peso: 600, color: activo ? 'marcadorTinta' : 'tinta' });
      if (conG) g.texto(`∇ ${num(grad)}`, mx, my + 16, { alin: 'center', tam: Math.max(12, tam - 1), color: activo ? 'marcadorTinta' : 'suave' });
      if (pv === 1) g.zona(mx - ww / 2, my - (conG ? 11 : 16), ww, conG ? hh : 32, 'sel', s, { puesto: activo, etiqueta: `Weight ${num(wAct)}, gradient ${num(grad)}`, nota });
    };
    const D = est ? [[0.5, -30], [0.3, 0], [0.3, -16], [0.5, 14]] : [[0.36, -30], [0.24, 6], [0.24, -20], [0.36, 14]], dy = num(d.gr.dy);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) arista(E[i], O[j], `a${j}${i}`, ida[0], vuelta[1], n1, ...D[j * 2 + i], `Blame arriving through the output: ${dy} × ${par(p.b[j])}. Times the slope of the tanh, ${num(1 - d.r.h[j] ** 2)}, and times the input, ${corto(x[i])}: ${num(d.gr.da[j][i])}.`);
    for (let j = 0; j < 2; j++) arista(O[j], S, `b${j}`, ida[1], vuelta[0], n2, 0.45, j ? 0 : -14, `Blame of the output (${dy}) × neuron (${num(d.r.h[j])}) = ${num(d.gr.db[j])}.`);

    // Mandos: el valor es un ángulo de media vuelta, −1 abajo y 1 arriba.
    const en = (P, lado, z, r = R) => { const t = limitar(z, -1, 1) * Math.PI / 2; return [P[0] + lado * r * Math.cos(t), P[1] - r * Math.sin(t)]; };
    const arco = (P, lado, a, b, color) => g.camino([...Array(17)].map((_, k) => en(P, lado, mezcla(limitar(a, -1, 1), limitar(b, -1, 1), k / 16))), { color, grosor: 6 });
    const girar = (P, lado, tope) => (px, py) => +(limitar(Math.atan2(P[1] - py, lado * (px - P[0])) / (Math.PI / 2), -1, 1) * tope).toFixed(1);
    const nodo = (P, valor, listo, color, dx = 0) => { g.circulo(...P, R, { relleno: 'panel', color: listo > 0.5 ? color : 'linea', grosor: 2.5 }); g.texto(listo > 0.5 ? valor : '?', P[0] + dx, P[1], { alin: 'center', peso: 650, tam: est ? 13 : 15 }); };
    x.forEach((z, i) => {
      nodo(E[i], num(z, 1), 1, 'd1', 5); arco(E[i], -1, 0, z, 'd1');
      if (quieto) g.asa(...en(E[i], -1, z), 'x', (px, py) => { const n = girar(E[i], -1, 1)(px, py); return x.map((q, k) => (k === i ? n : q)); }, { r: est ? 12 : 13, etiqueta: `Input ${i + 1}: ${num(z, 1)}` });
    });
    O.forEach((P, j) => {
      nodo(P, num(n1 >= 1 ? d.r2.h[j] : d.r.h[j]), tramo(f(0), 0.6, 0.9), 'd2');
      if (quieto && nuevo === 0) g.nota(P[0] - R, P[1] - R, 2 * R, 2 * R, `Sum: ${par(x[0])} × ${par(p.a[j][0])} + ${par(x[1])} × ${par(p.a[j][1])} = ${num(Math.atanh(d.r.h[j]))}. Its tanh is ${num(d.r.h[j])}.`, { redonda: true });
    });
    const y = n2 >= 1 ? d.r2.y : d.r.y, pe = tramo(f(1), 0.6, 1);
    nodo(S, num(y), tramo(f(1), 0.5, 0.7), 'd5', -4);
    if (pe > 0) {
      // El hueco entre la salida y el objetivo, sobre el propio mando
      arco(S, 1, y / TOPE, mezcla(y, meta, pe) / TOPE, 'mal'); g.circulo(...en(S, 1, y / TOPE), 5, { relleno: 'd5', color: 'fondo', grosor: 1.5 });
      g.circulo(...en(S, 1, meta / TOPE), 5, { relleno: 'tinta', alfa: pe });
      if (f(1) === 1) g.asa(...en(S, 1, meta / TOPE), 'meta', girar(S, 1, TOPE), { r: est ? 12 : 13, etiqueta: `Target: ${num(meta, 1)}` });
    }
    g.texto('Inputs', est ? 4 : cx[0], 24, { alin: est ? 'left' : 'center', tam: 13, color: 'suave' });
    g.texto('Hidden layer', cx[1], 24, { alin: 'center', tam: 13, color: 'suave' });
    g.texto('Output', S[0], S[1] - R - 24, { alin: 'center', tam: 13, color: 'suave', halo: true });

    // Error: barra debajo de la red, con la marca de cuánto era antes de corregir
    const e = mezcla(d.r.e, d.r2.e, tramo(nuevo, 0.7, 1)), max = Math.max(d.r.e, d.r2.e, 0.01), bw = est ? W * 0.42 : gw * mezcla(0.3, 0.42, qp), bx = gw - bw - 4, by = gh - 24;
    if (pe > 0) {
      g.texto(`target ${corto(meta)}`, S[0], S[1] + R + 24, { alin: 'center', tam: 13, color: 'suave', alfa: pe, halo: true });
      g.texto(`Error ${num(e)}`, bx, by - 14, { peso: 650, alfa: pe });
      g.caja(bx, by, bw, 12, { relleno: 'panel', radio: 4, alfa: pe }); g.caja(bx, by, bw * (e / max) * pe, 12, { relleno: 'mal', radio: 4, alfa: pe });
      if (nuevo > 0) g.linea(bx + bw * (d.r.e / max), by - 4, bx + bw * (d.r.e / max), by + 16, { color: 'tinta', grosor: 2.5 });
    }
    g.parrafo(nuevo > 0 ? 'Forwards, once more' : f(4) > 0 ? 'Correction of the weights' : f(2) > 0 ? 'The error comes back' : 'The signal goes forwards', 4, by - 14, est ? W * 0.42 : bx - 14, { tam: est ? 13 : 14, peso: 600 });

    // El error si solo se mueve el peso elegido: su pendiente es el gradiente
    if (qp <= 0) return;
    const w0 = leer(p, sel), w2 = leer(d.p2, sel), gr = leer(d.gr, sel), err = (w) => adelante(con(p, sel, w), x, meta).e;
    const px = est ? 16 : gw + 42, pw = est ? W - 32 : W - px - 18, py = est ? gh + 50 : 60, ph = est ? 122 : H - 120, ps = [...Array(61)].map((_, k) => [(k / 30 - 1) * TOPE, err((k / 30 - 1) * TOPE)]), tope = Math.max(0.4, ...ps.map((q) => q[1])) * 1.08;
    const X = (w) => px + ((limitar(w, -TOPE, TOPE) + TOPE) / (2 * TOPE)) * pw, Y = (z) => py + ph * (1 - z / tope), a = tramo(f(2), 0.2, 0.4);
    g.texto('Error if only this weight changes', px, py - 24, { tam: 14, peso: 600, alfa: a });
    g.linea(px, py + ph, px + pw, py + ph, { color: 'lineaFuerte', grosor: 1.5, alfa: a }); g.linea(X(0), py, X(0), py + ph, { grosor: 1, raya: [3, 5], alfa: a });
    [-TOPE, 0, TOPE].forEach((w, k) => g.texto(corto(w), X(w), py + ph + 14, { alin: ['left', 'center', 'right'][k], tam: 13, color: 'suave', alfa: a }));
    const pc = ps.map(([w, z]) => [X(w), Y(z)]);
    g.camino([[px, py + ph], ...pc, [px + pw, py + ph]], { cerrar: true, relleno: 'mal', alfaRelleno: 0.1, alfa: a }); g.camino(pc, { color: 'mal', grosor: 2.5, alfa: a });
    const pt = sel[0] === 'a' ? vuelta[1] : tramo(f(2), 0.7, 1);
    if (pt > 0) {
      const m = (-gr * ph / tope) / (pw / (2 * TOPE)), L = (pt * 46) / Math.hypot(1, m), izq = X(w0) > px + pw * 0.5;
      g.linea(X(w0) - L, Y(err(w0)) - m * L, X(w0) + L, Y(err(w0)) + m * L, { color: 'd4', grosor: 4 });
      g.texto(`slope ${num(gr)}`, izq ? px + 2 : px + pw, py - 2, { alin: izq ? 'left' : 'right', tam: 14, peso: 600, color: 'd4', alfa: pt, halo: true });
    }
    // Paso de la corrección, siempre cuesta abajo en esta curva
    if (cambio > 0) { const ya = py + ph - 8; g.flecha(X(w0), ya, X(mezcla(w0, w2, cambio)), ya, { color: 'd2', grosor: 3 }); g.linea(X(w0), Y(err(w0)), X(w0), ya, { color: 'd2', grosor: 1.5, raya: [3, 4] }); if (Math.abs(w2) <= TOPE) g.circulo(X(mezcla(w0, w2, cambio)), Y(err(mezcla(w0, w2, cambio))), 6, { relleno: 'panel', color: 'd2', grosor: 3 }); }
    g.circulo(X(w0), Y(err(w0)), 8, { relleno: 'd2', color: 'fondo', grosor: 2, alfa: a });
    if (f(2) === 1) g.asa(X(w0), Y(err(w0)), 'pesos', (qx) => con(p, sel, limitar(Math.round((((qx - px) / pw) * 2 * TOPE - TOPE) * 20) / 20, -TOPE, TOPE)), { eje: 'x', r: 15, paso: (pw * 0.05) / (2 * TOPE), etiqueta: `Chosen weight: ${num(w0)}` });
  },
};
