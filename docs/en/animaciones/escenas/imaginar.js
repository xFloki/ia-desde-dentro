import { num, tramo, turno, limitar, azar } from '../nucleo/lienzo.js';

// Un barco en un plano de 0 a 1. El mundo real tiene una corriente que cambia con la altura; el agente solo conoce
// lo que aprende de 60 movimientos al azar, ajustando un modelo lineal por mínimos cuadrados.
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const DIR = [...Array(8)].map((_, i) => [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)]), FUERZA = 0.022, SALIDA = [0.1, 0.18], BANDERA = [0.88, 0.78], ROCAS = [[0.36, 0.66], [0.47, 0.6], [0.56, 0.5], [0.61, 0.38], [0.6, 0.26]], RR = 0.075, choca = (p, m = 0) => ROCAS.some((c) => dist(p, c) < RR + m);
const real = ([x, y, u, v], a) => { const nu = 0.72 * u + FUERZA * DIR[a][0] + 0.010 * Math.sin(7 * y), nv = 0.72 * v + FUERZA * DIR[a][1] - 0.007 * Math.sin(6 * x); return [x + nu, y + nv, nu, nv]; };
const ra = azar(31), EXP = [...Array(60)].map(() => { let s; do s = [0.06 + 0.88 * ra(), 0.06 + 0.88 * ra(), 0.06 * (ra() - 0.5), 0.06 * (ra() - 0.5)]; while (choca(s, 0.07)); const a = Math.floor(ra() * 8); return { s, a, z: real(s, a) }; });
const rasgos = (s, a) => [...s, ...DIR[a], 1];
/** Mínimos cuadrados por eliminación de Gauss. */
const ajustar = (F, y) => { const n = F[0].length, M = [...Array(n)].map((_, i) => [...[...Array(n)].map((_, j) => F.reduce((s, f) => s + f[i] * f[j], 0) + (i === j ? 1e-9 : 0)), F.reduce((s, f, k) => s + f[i] * y[k], 0)]); for (let i = 0; i < n; i++) { let p = i; for (let k = i; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; for (let k = 0; k < n; k++) if (k !== i) { const q = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= q * M[i][j]; } } return M.map((f, i) => f[n] / f[i]); };
const FX = EXP.map((e) => rasgos(e.s, e.a)), PESOS = [2, 3].map((k) => ajustar(FX, EXP.map((e) => e.z[k])));
const modelo = (s, a) => { const f = rasgos(s, a), [u, v] = PESOS.map((w) => w.reduce((t, x, i) => t + x * f[i], 0)); return [s[0] + u, s[1] + v, u, v]; };
const rodar = (m, s, plan) => { const t = [s]; for (const a of plan) t.push(m(t.at(-1), a)); return t; };
const ERR1 = EXP.reduce((s, e) => s + dist(modelo(e.s, e.a), e.z), 0) / EXP.length;
/** Distancia a la meta sumada paso a paso: al llegar deja de contar, y chocar o salirse sale muy caro. */
const coste = (t, META) => { let s = 0; for (let i = 1; i < t.length; i++) { const p = t[i], e = dist(p, META); if (choca(p, 0.025)) return 50 + s; if (Math.min(p[0], p[1]) < 0.02 || Math.max(p[0], p[1]) > 0.98) return 50 + s; if (e < 0.05) return s; s += e; } return s + 3 * dist(t.at(-1), META); };
const NP = 120, imaginar = (s, H, q, META, n = NP) => { const F = [...Array(n)].map(() => { const c = 1 + Math.floor(q() * H), c2 = c + Math.floor(q() * H), a = [0, 1, 2].map(() => Math.floor(q() * 8)), plan = [...Array(H)].map((_, i) => (i < c ? a[0] : i < c2 ? a[1] : a[2])), t = rodar(modelo, s, plan); return { plan, t, c: coste(t, META) }; }); return { F, m: F.reduce((a, b) => (b.c < a.c ? b : a)) }; };
const PL = 18, NL = 3000;
const preparar = ({ h, salida, bandera: META }) => {
  const H = +h, q = azar(5), V = [], INI = [...salida, 0, 0]; let s = INI, choque = false;
  for (let i = 0; i < 36 && dist(s, META) > 0.06; i++) { const im = imaginar(s, H, q, META); const z = real(s, im.m.plan[0]); V.push({ s, im, z }); s = z; if (choca(s) || Math.min(s[0], s[1]) < 0 || Math.max(s[0], s[1]) > 1) { choque = true; break; } }
  // Un plan largo seguido a ciegas: el mejor de muchos, según el modelo. Lo real se corta si choca.
  const largo = imaginar(INI, PL, azar(1), META, NL).m, A = largo.t, B0 = rodar(real, INI, largo.plan), TOPE = B0.findIndex((p) => choca(p)), FIN = TOPE < 0 ? PL : TOPE, B = B0.slice(0, FIN + 1).map((p) => [limitar(p[0], 0, 1), limitar(p[1], 0, 1)]), ERR = B0.slice(0, FIN + 1).map((p, i) => dist(p, A[i]));
  return { H, V, INI, META, llega: dist(s, META) <= 0.06, choque, fuera: choque && !choca(s), fin: s, A, B, ERR, TOPE, FIN, cabeza: A.some((p) => dist(p, META) < 0.06), cerca: dist(B0[FIN], META) };
};
const cien = (x) => num(100 * x, 1);

export default {
  titulo: 'Imagining before moving',
  entradilla: 'How an agent plans with a model of the world that it has learned by itself.',
  descripcion: 'A boat learns to predict what happens after each action. It imagines many plans without moving, chooses the best, takes a single step and imagines again. The further ahead it imagines, the more it drifts from reality.',
  controles: [{ id: 'h', etiqueta: 'Steps it imagines', tipo: 'opciones', valor: '12', opciones: [['3', '3'], ['12', '12'], ['16', '16']] }, { id: 'salida', tipo: 'libre', valor: SALIDA }, { id: 'bandera', tipo: 'libre', valor: BANDERA }],
  reto: { texto: 'Get it to arrive imagining only 3 steps, with the start and the flag more than 70 apart.', bien: 'With few steps it only sees what is close by. If moving towards the flag in a straight line is enough, it will do; if something has to be avoided, it will not.', solucion: { h: '3', salida: [0.1, 0.1], bandera: [0.92, 0.12] }, paso: 4, logrado: (v, d) => d.H === 3 && d.llega && dist(d.INI, d.META) > 0.7 },
  preparar,
  pasos: (v, d) => [
    { titulo: 'Trying and taking notes', dur: 3, texto: `A boat wants to reach the flag without touching the rocks. There are currents it does not know about. First it makes ${EXP.length} moves at random and notes where it was, what it did and where it ended up.`, pista: 'Drag the boat or the flag to change the journey.' },
    { titulo: 'Learning to predict', dur: 2.6, texto: `With those notes it fits a model: "if I am here and I do this, I will end up there". Over one step it is off by ${cien(ERR1)} on average, on a map with sides of 100. The model is simple and does not fully capture the currents.` },
    { titulo: 'Imagining many plans', dur: 3.4, texto: `Without moving, it imagines ${NP} plans of ${d.H} steps with its model. It discards the ones that crash and prefers the ones that end near the flag. Being wrong here costs nothing.`, pista: 'Move the boat or the flag and it will imagine again.' },
    { titulo: 'One step, and imagine again', dur: 8, texto: `It carries out only the first step of the best plan, looks at where it really is and imagines again. ${d.llega ? `It arrives in ${d.V.length} steps` : d.choque ? (d.fuera ? 'Here the current takes it off the map' : 'Here it ends up hitting the rocks') : `After ${d.V.length} steps it has not arrived${d.H < 5 ? ': it imagines so few steps that it cannot see how to get round the rocks' : ': none of the plans it imagines is any good'}`}. Correcting at every step keeps the errors from piling up.`, pista: 'Move the start or the flag and repeat the whole journey.' },
    { titulo: 'Imagining far ahead goes wrong', dur: 3.4, texto: `Now it imagines ${NL} plans of ${PL} steps and follows the best one blindly. In its head it ${d.cabeza ? 'arrives' : 'gets closer'}. In reality it ${d.TOPE < 0 ? (d.cerca > 0.1 ? 'drifts off' : 'ends up close') : `crashes at step ${d.TOPE}`}: the gap goes from ${cien(d.ERR[1])} to ${cien(d.ERR[d.FIN])}. Each prediction carries over the error of the one before.` },
  ],
  alto: (W) => (W < 560 ? W + 110 : 390),
  dibujar(g, { W, H, f, d }) {
    const { INI, META, A, B, ERR, TOPE, FIN } = d;
    const est = W < 560, L = est ? W - 6 : 372, X = (p) => 3 + p[0] * L, Y = (p) => 6 + (1 - p[1]) * L, P = (p) => [X(p), Y(p)], linea = (t, o) => g.camino(t.map(P), o);
    g.caja(3, 6, L, L, { relleno: 'panel', color: 'lineaFuerte', grosor: 1.5, radio: 4 });
g.camino(ROCAS.map(P), { color: 'lineaFuerte', grosor: 2 * RR * L, alfa: 0.45 }); g.texto('rocas', ...P(ROCAS[2]), { alin: 'center', tam: 15, peso: 600 });
    const [mx, my] = P(META); g.linea(mx, my + 12, mx, my - 16, { color: 'tinta', grosor: 2.5 }); g.camino([[mx, my - 16], [mx + 18, my - 9], [mx, my - 2]], { cerrar: true, relleno: 'marcador', color: 'marcadorTinta', grosor: 1.5 });
    const barco = (p, a = 1) => { const [x, y] = P(p); g.circulo(x, y, est ? 8 : 9, { relleno: 'd2', color: 'panel', grosor: 3, alfa: a }); };
    // Experiencia y predicción de un paso (los movimientos se dibujan ampliados)
    const ex = 1 - tramo(f(2), 0, 0.12);
    if (ex > 0) EXP.forEach((e, i) => { const q = turno(f(0), i, EXP.length, 0.9), am = (z) => [e.s[0] + 1.6 * (z[0] - e.s[0]), e.s[1] + 1.6 * (z[1] - e.s[1])], A = P(e.s); g.circulo(...A, 2.5, { relleno: 'd1', alfa: q * ex }); g.flecha(...A, ...P(am(e.z)), { color: 'd1', grosor: 2, punzon: 6, p: q, alfa: q * ex }); const b = turno(f(1), i, EXP.length, 0.9) * ex; if (b > 0) g.linea(...A, ...P(am(modelo(e.s, e.a))), { color: 'd2', grosor: 2, raya: [3, 3], alfa: b }); });
    const xp = est ? 6 : L + 36, y0 = est ? L + 34 : 30, wp = W - xp - 8, ley = (i, c, t, a, raya) => { const y = y0 + i * 30; g.linea(xp, y, xp + 24, y, { color: c, grosor: 3, raya: raya ?? [], alfa: a }); g.texto(t, xp + 34, y, { tam: 15, alfa: a }); };
    if (ex > 0 && f(0) > 0) { ley(0, 'd1', 'what happened', tramo(f(0), 0.2, 0.5) * ex); ley(1, 'd2', 'what it predicts', tramo(f(1), 0, 0.3) * ex, [4, 4]); g.texto('moves, enlarged', xp, y0 + 62, { tam: 13, color: 'suave', alfa: tramo(f(0), 0.2, 0.5) * ex }); }
    const abanico = (V, a, q, me) => { if (a <= 0) return; g.c.save(); g.c.beginPath(); g.c.rect(3, 6, L, L); g.c.clip(); V.im.F.forEach((p, i) => { const e = limitar(q * 1.6 - (i / NP) * 0.6), n = Math.max(2, Math.ceil(e * (d.H + 1))); if (e > 0) linea(p.t.slice(0, n), { color: 'd2', grosor: 1, alfa: 0.28 * a }); }); if (me > 0) linea(V.im.m.t, { color: 'marcador', grosor: 7, alfa: me * a }), linea(V.im.m.t, { color: 'd2', grosor: 3, alfa: me * a }); g.c.restore(); };
    if (f(2) > 0 && f(3) === 0) {
      const a = tramo(f(2), 0, 0.12); abanico(d.V[0], a, tramo(f(2), 0.1, 0.65), tramo(f(2), 0.75, 1));
      g.texto(`${Math.round(NP * tramo(f(2), 0.1, 0.65))} plans`, xp, y0, { tam: 22, peso: 700, alfa: a }); g.texto(`of ${d.H} steps, imagined`, est ? xp + 112 : xp, est ? y0 : y0 + 30, { tam: 15, color: 'suave', alfa: a });
      const b = tramo(f(2), 0.75, 1), y = est ? y0 + 32 : y0 + 76; g.linea(xp, y, xp + 24, y, { color: 'marcador', grosor: 8, alfa: b }); g.linea(xp, y, xp + 24, y, { color: 'd2', grosor: 3, alfa: b }); g.texto('the best', xp + 34, y, { tam: 15, peso: 600, alfa: b });
    }
    let pos = INI;
    if (f(3) > 0 && f(4) < 0.15) {
      const a = 1 - tramo(f(4), 0, 0.15), t = f(3) * d.V.length, k = Math.min(d.V.length - 1, Math.floor(t)), q = f(3) >= 1 ? 1 : t - k, V = d.V[k], m = tramo(q, 0.5, 1);
      if (f(3) < 1) abanico(V, a * (1 - 0.7 * m), 1, 1);
      pos = [V.s[0] + (V.z[0] - V.s[0]) * m, V.s[1] + (V.z[1] - V.s[1]) * m];
      linea([...d.V.slice(0, k + 1).map((z) => z.s), pos], { color: 'd5', grosor: 4, alfa: a }); d.V.slice(0, k + 1).forEach((z) => g.circulo(...P(z.s), 3.5, { relleno: 'd5', alfa: a }));
      g.texto(`Step ${k + 1}`, xp, y0, { tam: 22, peso: 700, alfa: a }); g.linea(est ? xp + 110 : xp, est ? y0 : y0 + 38, (est ? xp + 110 : xp) + 24, est ? y0 : y0 + 38, { color: 'd5', grosor: 4, alfa: a }); g.texto('real path', (est ? xp + 110 : xp) + 34, est ? y0 : y0 + 38, { tam: 15, alfa: a });
      g.texto(`Plans imagined: ${(k + 1) * NP}`, xp, est ? y0 + 32 : y0 + 74, { tam: 15, color: 'suave', alfa: a });
      if (a < 1) pos = d.fin;
    }
    if (f(4) > 0) {
      const a = tramo(f(4), 0.1, 0.2), s = tramo(f(4), 0.2, 0.95) * PL, n = Math.min(FIN, Math.floor(s)), av = (t) => { const z = Math.min(s, t.length - 1), n = Math.floor(z), o = t.slice(0, n + 1); if (z > n) o.push([0, 1].map((e) => t[n][e] + (t[n + 1][e] - t[n][e]) * (z - n))); return o; }, I = av(A), R = av(B);
      for (let i = 1; i <= n; i++) g.linea(...P(A[i]), ...P(B[i]), { color: 'mal', grosor: 1.5, alfa: 0.6 * a });
      linea(I, { color: 'd2', grosor: 3, raya: [6, 5], alfa: a }); linea(R, { color: 'd5', grosor: 4, alfa: a }); g.circulo(...P(I.at(-1)), 7, { color: 'd2', grosor: 3, relleno: 'panel', alfa: a }); pos = R.at(-1);
      const bx = est ? xp + 150 : xp, by = est ? y0 + 64 : y0 + 250, bw = est ? W - bx - 12 : wp - 20, bh = est ? 54 : 130, M = Math.max(...ERR); ley(0, 'd2', 'imagined', a, [6, 5]); ley(1, 'd5', 'real', a);
      g.texto(est ? 'Gap' : 'Gap at each step', bx, by - bh - (est ? 14 : 22), { tam: 14, color: 'suave', alfa: a }); g.linea(bx, by, bx + bw, by, { color: 'lineaFuerte', alfa: a });
      const ps = ERR.slice(0, n + 1).map((z, i) => [bx + (i / FIN) * bw, by - (z / M) * bh]); g.camino(ps, { color: 'mal', grosor: 3, alfa: a }); if (n > 0) { const [x, y] = ps.at(-1); g.circulo(x, y, 5, { relleno: 'mal', alfa: a }); g.texto(cien(ERR[n]), x - 10, y - 4, { alin: 'right', tam: 16, peso: 700, alfa: a * tramo(f(4), 0.5, 0.7), halo: true }); }
    }
    const cr = TOPE < 0 ? 0 : tramo(f(4), 0.2 + (0.75 * FIN) / PL, 0.95); if (cr > 0) g.circulo(...P(pos), 17, { color: 'mal', grosor: 3.5, alfa: cr });
    barco(pos, tramo(f(0), 0, 0.15) || 1);
    if ((f(0) === 1 && f(1) === 0) || (f(2) === 1 && f(3) === 0) || (f(3) === 1 && (f(4) === 0 || f(4) === 1))) {
      const mover = (px, py) => { const p = [(px - 3) / L, 1 - (py - 6) / L].map((z) => +limitar(z, 0.06, 0.94).toFixed(3)); return choca(p, 0.04) ? undefined : p; };
      if (f(3) === 1) g.circulo(...P(INI), 6, { relleno: 'panel', color: 'd2', grosor: 3 });
      g.asa(...P(INI), 'salida', mover, { r: 16, etiqueta: 'Where the boat starts' }); g.asa(mx + 5, my - 4, 'bandera', (x, y) => mover(x - 5, y + 4), { r: 20, etiqueta: 'Flag' });
    }
  },
};
