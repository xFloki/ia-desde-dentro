import { num, tramo, mezcla, limitar } from '../nucleo/lienzo.js';

// Error de un modelo con un solo peso. Con un valle, E(w) = (w − 3)² + 0,5; con dos, un polinomio de cuarto grado.
const CURVAS = {
  uno: { E: (w) => (w - 3) ** 2 + 0.5, dE: (w) => 2 * (w - 3), fondo: 3 },
  dos: { E: (w) => 0.16 * ((w - 2.8) ** 2 - 5) ** 2 - 0.55 * (w - 2.8) + 3, dE: (w) => 0.64 * (w - 2.8) * ((w - 2.8) ** 2 - 5) - 0.55, fondo: 5.12 },
};
const N = 12, LEJOS = 40;

export default {
  titulo: 'Descenso de gradiente',
  entradilla: 'Cómo encuentra un modelo el peso que menos se equivoca sin probarlos todos.',
  descripcion: 'Una bola baja por la curva del error dando pasos proporcionales a la pendiente, y al lado se dibuja el error de cada paso.',
  controles: [{ id: 'tasa', etiqueta: 'Tasa de aprendizaje', tipo: 'opciones', valor: '0.12',
    opciones: [['0.02', '0,02 (muy pequeña)'], ['0.12', '0,12 (adecuada)'], ['0.9', '0,9 (se pasa de largo)'], ['1.04', '1,04 (diverge)']] },
    { id: 'curva', etiqueta: 'Curva del error', tipo: 'opciones', valor: 'uno', opciones: [['uno', 'Un solo valle'], ['dos', 'Dos valles']] },
    { id: 'inicio', tipo: 'libre', valor: -0.6 }],
  reto: { texto: 'Elige la curva de dos valles y suelta la bola donde se quede atrapada en el menos profundo.', bien: 'Desde ahí todos los caminos suben, así que la bola no puede saber que al otro lado hay un valle mejor.', solucion: { curva: 'dos', tasa: '0.12', inicio: 0.2 }, paso: 4, logrado: (v, d) => v.curva === 'dos' && d.atrapada },
  preparar({ tasa, curva, inicio: W0 }) {
    const { E, dE, fondo } = CURVAS[curva], w = [W0];
    for (let i = 0; i < N; i++) w.push(limitar(w[i] - tasa * dE(w[i]), -LEJOS, LEJOS));
    const fin = w[N], quieta = Math.abs(dE(fin)) < 0.3, atrapada = quieta && E(fin) > E(fondo) + 0.8;
    const saltos = w.slice(1).filter((x, i) => (x - fin) * (w[i] - fin) < 0).length;
    const nota = Math.abs(dE(W0)) < 0.05 ? 'Empieza donde no hay pendiente, así que no se mueve.'
      : E(fin) > E(W0) ? 'Con una tasa excesiva cada salto cae más lejos que el anterior y el error crece.'
      : atrapada ? 'Se ha parado en un valle que no es el más hondo, porque a los dos lados el error sube.'
      : !quieta && saltos < 3 ? 'Con pasos tan pequeños avanza, pero 12 no le bastan para llegar.'
      : saltos >= 3 ? 'Los pasos son tan grandes que salta de un lado a otro del valle.' : 'Cerca del mínimo la pendiente se aplana y los pasos se acortan solos.';
    return { w, tasa: +tasa, E, dE, W0, fondo, atrapada, nota };
  },
  pasos: (v, { w, tasa, E, dE, W0, nota }) => [
    { titulo: 'El error forma una curva', dur: 2.2, texto: 'Cada posible valor del peso produce un error distinto. El modelo empieza con un peso cualquiera y quiere llegar al punto más bajo, pero no ve la curva entera: solo sabe dónde está.', pista: 'Arrastra la bola para empezar en otro peso.' },
    { titulo: 'Se mide la pendiente', dur: 2.2, texto: `En el punto de partida la pendiente vale ${num(dE(W0), 1)}. El signo dice hacia dónde sube el error, así que hay que moverse al revés. El tamaño dice cuánto cambia.`, pista: 'Arrastra la bola y mira cómo cambia la pendiente.' },
    { titulo: 'Se da un paso cuesta abajo', dur: 2.8, texto: `El peso nuevo es el anterior menos la tasa de aprendizaje por la pendiente: ${num(W0, 1)} − ${num(tasa)} × (${num(dE(W0), 1)}) = ${num(w[1])}.` },
    { titulo: 'Se repite muchas veces', dur: 6, texto: `Con cada paso se vuelve a medir la pendiente. ${nota}`, pista: 'Arrastra el punto de partida y se recalculan los 12 pasos.' },
    { titulo: 'La curva de aprendizaje lo resume', dur: 1.8, texto: `Tras 12 pasos el error ha pasado de ${num(E(W0), 1)} a ${num(E(w[N]))}. En un modelo real hay millones de pesos y no se puede dibujar la curva del error, pero esta gráfica de pasos y error sí se mira siempre.` },
  ],
  alto: (W) => (W < 560 ? 480 : 330),
  dibujar(g, { W, H, f, d }) {
    const { E, dE, W0 } = d;
    const estrecho = W < 560, A = estrecho ? { x: 14, y: 24, w: W - 28, h: 250 } : { x: 14, y: 24, w: W * 0.58, h: H - 62 };
    const B = estrecho ? { x: 34, y: 344, w: W - 50, h: 98 } : { x: A.x + A.w + 56, y: 44, w: W - A.w - 86, h: H - 100 };
    const lo = -1.6, hi = 7.6, tope = 20, X = (w) => A.x + ((w - lo) / (hi - lo)) * A.w, Y = (e) => A.y + A.h - (e / tope) * A.h;

    // Curva del error
    g.linea(A.x, A.y + A.h, A.x + A.w, A.y + A.h, { grosor: 1.5 });
    g.texto('Error', A.x, A.y - 10, { color: 'suave', tam: 13 });
    g.texto('Valor del peso', A.x + A.w, A.y + A.h + 16, { color: 'suave', tam: 13, alin: 'right' });
    const p0 = tramo(f(0), 0, 0.8), curva = [], bajo = Y(0);
    for (let i = 0; i <= 90 * p0; i++) { const w = lo + ((hi - lo) * i) / 90; if (E(w) <= tope) curva.push([X(w), Y(E(w))]); }
    if (curva.length > 1) g.camino([[curva[0][0], bajo], ...curva, [curva.at(-1)[0], bajo]], { cerrar: true, relleno: 'suave', alfaRelleno: 0.12 });
    g.camino(curva, { color: 'suave', grosor: 2.5 });

    // Posición actual: primer paso en f(2) y el resto en f(3)
    const avance = tramo(f(2), 0.35, 1) + f(3) * (N - 1), i = Math.min(N - 1, Math.floor(avance)), q = tramo(avance - i, 0, 0.75);
    const w = mezcla(d.w[i], d.w[i + 1], avance >= N ? 1 : q), ver = tramo(f(0), 0.75, 1);
    const dentro = E(w) <= tope;
    for (let k = 0; k <= i && avance > 0; k++) if (E(d.w[k]) <= tope) g.circulo(X(d.w[k]), Y(E(d.w[k])), 4, { relleno: 'd2', alfa: 0.35 });
    // Saltos entre un paso y el siguiente
    if (avance > 0) for (let k = 0; k <= i; k++) { const a = d.w[k], b = d.w[k + 1], e = k < i ? 1 : avance >= N ? 1 : q; if (E(a) <= tope && E(b) <= tope && Math.abs(a - b) > 0.12) g.camino([...Array(13)].map((_, j) => { const u = (j / 12) * e; return [mezcla(X(a), X(b), u), mezcla(Y(E(a)), Y(E(b)), u) - 4 * u * (1 - u) * Math.min(46, 10 + 0.3 * Math.abs(X(a) - X(b)))]; }), { color: 'd2', grosor: 2, alfa: 0.55 }); }

    // Tangente
    const pt = tramo(f(1), 0, 0.7) * ver;
    if (pt > 0 && dentro) {
      const m = dE(w), L = 1.05 * pt / Math.max(1, Math.abs(m) / 5);
      g.linea(X(w - L), Y(E(w) - m * L), X(w + L), Y(E(w) + m * L), { color: 'd4', grosor: 3 });
      const der = X(w) < A.x + A.w * (m <= 0 ? 0.62 : 0.4), tx = X(w) + (der ? 20 : -20);
      if (f(3) === 0 || f(3) === 1) g.texto(`pendiente ${num(m, 1)}`, tx, Math.max(A.y + 8, Y(E(w)) - (f(3) === 1 && Math.abs(m) < 3 ? 26 : 8)), { alin: der ? 'left' : 'right', peso: 600, alfa: pt, halo: true });
    }
    // Flecha del primer paso
    const pf = tramo(f(2), 0, 0.35);
    if (pf > 0 && f(3) === 0 && E(d.w[1]) <= tope) g.flecha(X(d.w[0]), A.y + A.h - 14, X(d.w[1]), A.y + A.h - 14, { color: 'd2', grosor: 2.5, p: pf });
    g.circulo(X(w), Y(Math.min(tope, E(w))), 9, { relleno: 'd2', color: 'fondo', grosor: 2.5, alfa: ver });
    if (!dentro) g.texto('fuera de la gráfica', limitar(X(w), 80, A.w - 60), A.y + 16, { alin: 'center', color: 'mal', peso: 600 });
    if (Math.abs(w - d.fondo) > 1.4 || !dentro) g.texto('mínimo', X(d.fondo), Y(E(d.fondo)) + 13, { alin: 'center', color: 'suave', tam: 12, alfa: ver });

    if (ver === 1 && (f(2) === 0 || f(3) === 1)) {
      const y = Y(Math.min(tope, E(W0)));
      if (f(3) === 1) g.circulo(X(W0), y, 6, { relleno: 'panel', color: 'd2', grosor: 3 });
      g.asa(X(W0), y, 'inicio', (x) => { const z = lo + ((x - A.x) / A.w) * (hi - lo), c = +limitar(z, lo, hi).toFixed(2); return E(c) <= tope ? c : undefined; }, { eje: 'x', r: 15, etiqueta: `Peso inicial: ${num(W0, 1)}` });
    }

    // Historial del error
    const pb = tramo(f(2), 0, 0.4), max = limitar(Math.max(...d.w.map(E)), 14, 60);
    g.texto('Error en cada paso', B.x - 20, B.y - 20, { color: 'suave', tam: 13, alfa: pb });
    g.linea(B.x, B.y + B.h, B.x + B.w, B.y + B.h, { grosor: 1.5, alfa: pb });
    const px = (k) => B.x + (k / N) * B.w, py = (e) => B.y + B.h - Math.min(1.04, e / max) * B.h, puntos = [];
    for (let k = 0; k <= Math.min(N, Math.floor(avance)); k++) puntos.push([px(k), py(E(d.w[k]))]);
    if (avance < N) puntos.push([px(i + q), py(mezcla(E(d.w[i]), E(d.w[i + 1]), q))]);
    if (pb > 0) { g.camino(puntos, { color: 'd5', grosor: 2.5, alfa: pb }); const u = puntos.at(-1); g.circulo(...u, 5, { relleno: 'd5', color: 'fondo', alfa: pb }); }
    [0, 6, 12].forEach((k) => g.texto(String(k), px(k), B.y + B.h + 14, { tam: 12, color: 'suave', alin: 'center', alfa: pb }));
    const pfin = tramo(f(4), 0, 0.6);
    g.texto(num(E(W0), 1), px(0) + 10, py(E(W0)) - 2, { peso: 600, alfa: pfin, halo: true });
    g.texto(num(E(d.w[N])), px(N), py(E(d.w[N])) + (py(E(d.w[N])) < B.y + 24 ? 20 : -16), { peso: 600, alin: 'right', alfa: pfin, halo: true });
  },
};
