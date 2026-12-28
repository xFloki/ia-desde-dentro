import { num, tramo } from '../nucleo/lienzo.js';

// Red mínima: 2 entradas, 2 neuronas ocultas con tanh y 1 salida lineal. Error = (salida − objetivo)².
const x = [1, 0.5], META = 1, TASA = 0.2;
const inicio = { a: [[0.4, -0.6], [0.7, 0.2]], b: [0.5, -0.8] };  // a[j][i]: entrada i → oculta j
const adelante = (p) => {
  const h = p.a.map((f) => Math.tanh(f[0] * x[0] + f[1] * x[1])), y = p.b[0] * h[0] + p.b[1] * h[1];
  return { h, y, e: (y - META) ** 2 };
};
const atras = (p, r) => {
  const dy = 2 * (r.y - META), db = r.h.map((h) => dy * h), dh = p.b.map((b) => dy * b);
  return { dy, db, dh, da: r.h.map((h, j) => x.map((xi) => dh[j] * (1 - h * h) * xi)) };
};

export default {
  titulo: 'Retropropagación',
  entradilla: 'Cómo se reparte la culpa del error entre todos los pesos de una red.',
  descripcion: 'Una red de cinco neuronas calcula su salida hacia delante, el error vuelve hacia atrás repartiéndose por las conexiones y los pesos se corrigen.',
  preparar() {
    const r = adelante(inicio), gr = atras(inicio, r);
    const p2 = { a: inicio.a.map((f, j) => f.map((w, i) => w - TASA * gr.da[j][i])), b: inicio.b.map((w, j) => w - TASA * gr.db[j]) };
    return { r, gr, p2, r2: adelante(p2) };
  },
  pasos: (v, { r, gr, p2, r2 }) => [
    { titulo: 'Hacia delante: la capa oculta', dur: 3, texto: `Cada neurona multiplica sus entradas por los pesos de sus conexiones, las suma y aplica la tangente hiperbólica. La de arriba: tanh(1 × 0,4 + 0,5 × (−0,6)) = ${num(r.h[0])}.` },
    { titulo: 'Hacia delante: la salida y el error', dur: 2.8, texto: `La salida es ${num(r.y)}, pero queríamos 1. El error es la diferencia al cuadrado: ${num(r.e)}. Ahora hay que averiguar qué pesos tienen la culpa.` },
    { titulo: 'Hacia atrás: los últimos pesos', dur: 3, texto: `Empezamos por el final. Si la salida sube una pizca, el error cambia ${num(gr.dy)} veces esa pizca. Multiplicado por lo que valía cada neurona oculta, da el gradiente de su peso: ${num(gr.db[0])} y ${num(gr.db[1])}.` },
    { titulo: 'Hacia atrás: la capa anterior', dur: 3.4, texto: 'El mismo cálculo se encadena una capa más atrás, reutilizando lo ya calculado. Esa es la regla de la cadena, y por eso basta un solo recorrido hacia atrás para tener el gradiente de todos los pesos.' },
    { titulo: 'Se corrigen los pesos', dur: 2.6, texto: `Cada peso se mueve en contra de su gradiente, con una tasa de ${num(TASA, 1)}. El peso de abajo a la derecha, por ejemplo, pasa de −0,80 a ${num(p2.b[1])}.` },
    { titulo: 'La red se equivoca menos', dur: 3, texto: `Repetimos el cálculo hacia delante con los pesos nuevos: la salida pasa de ${num(r.y)} a ${num(r2.y)} y el error, de ${num(r.e)} a ${num(r2.e)}. Entrenar es repetir esto con muchos ejemplos.` },
  ],
  alto: (W) => (W < 560 ? 400 : 360),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, R = est ? 24 : 30, y1 = 100, y2 = H - 92, cx = [R + 8, W * (est ? 0.5 : 0.46), W * (est ? 0.87 : 0.86)], cy = (y1 + y2) / 2;
    const E = [[cx[0], y1], [cx[0], y2]], O = [[cx[1], y1], [cx[1], y2]], S = [cx[2], cy];
    const ida = [tramo(f(0), 0, 0.6), tramo(f(1), 0, 0.5)], vuelta = [tramo(f(2), 0, 0.7), tramo(f(3), 0, 0.7)], cambio = tramo(f(4), 0.1, 0.8), nuevo = f(5);
    const n1 = tramo(nuevo, 0, 0.35), n2 = tramo(nuevo, 0.35, 0.7);
    const tam = est ? 12 : 14;
    const arista = (P, Q, w, w2, grad, pi, pv, pn, donde, dy) => {
      const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), ux = (Q[0] - P[0]) / L, uy = (Q[1] - P[1]) / L;
      const a = [P[0] + ux * R, P[1] + uy * R], b = [Q[0] - ux * R, Q[1] - uy * R];
      const wAct = w + (w2 - w) * cambio;
      g.linea(...a, ...b, { grosor: 1 + 3 * Math.abs(wAct) });
      const pulso = (p, A, B, color) => { if (p > 0 && p < 1) { g.linea(...A, A[0] + (B[0] - A[0]) * p, A[1] + (B[1] - A[1]) * p, { color, grosor: 1 + 3 * Math.abs(wAct) }); g.circulo(A[0] + (B[0] - A[0]) * p, A[1] + (B[1] - A[1]) * p, 6, { relleno: color }); } };
      pulso(pi, a, b, 'd1'); pulso(pn, a, b, 'd1'); pulso(pv, b, a, 'd4');
      if (pv >= 1 && f(5) === 0) g.linea(...a, ...b, { color: 'd4', grosor: 1 + 3 * Math.abs(wAct) });
      const mx = a[0] + (b[0] - a[0]) * donde, my = a[1] + (b[1] - a[1]) * donde + dy;
      const conG = pv > 0.6 && f(5) === 0, hh = conG ? 38 : 22, ww = est ? 48 : 58;
      g.caja(mx - ww / 2, my - 11, ww, hh, { relleno: 'fondo', color: cambio > 0 && cambio < 1 ? 'acento' : 'linea', grosor: 1.5 });
      g.texto(num(wAct), mx, my, { alin: 'center', tam, peso: 600 });
      if (conG) g.texto(`∇ ${num(grad)}`, mx, my + 16, { alin: 'center', tam: tam - 1, color: 'suave' });
    };
    const D = [[0.28, -14], [0.24, 6], [0.24, -20], [0.28, 0]];
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const [donde, dy] = D[j * 2 + i];
      arista(E[i], O[j], inicio.a[j][i], d.p2.a[j][i], d.gr.da[j][i], ida[0], vuelta[1], n1, est && i === j ? 0.5 : donde, dy);
    }
    for (let j = 0; j < 2; j++) arista(O[j], S, inicio.b[j], d.p2.b[j], d.gr.db[j], ida[1], vuelta[0], n2, 0.45, j ? 0 : -14);

    const nodo = (P, valor, listo, color) => {
      g.circulo(...P, R, { relleno: 'panel', color: listo > 0.5 ? color : 'linea', grosor: 2.5 });
      g.texto(listo > 0.5 ? valor : '?', ...P, { alin: 'center', peso: 650, tam: est ? 13 : 15 });
    };
    x.forEach((v, i) => nodo(E[i], num(v, 1), 1, 'd1'));
    O.forEach((P, j) => nodo(P, num(n1 >= 1 ? d.r2.h[j] : d.r.h[j]), tramo(f(0), 0.6, 0.9), 'd2'));
    nodo(S, num(n2 >= 1 ? d.r2.y : d.r.y), tramo(f(1), 0.5, 0.7), 'd5');
    g.texto('Entradas', est ? 4 : cx[0], 24, { alin: est ? 'left' : 'center', tam: 13, color: 'suave' });
    g.texto('Capa oculta', cx[1], 24, { alin: 'center', tam: 13, color: 'suave' });
    g.texto('Salida', S[0], S[1] - R - 16, { alin: 'center', tam: 13, color: 'suave', halo: true });

    // Error: barra debajo de la salida
    const pe = tramo(f(1), 0.6, 1), e = d.r.e + (d.r2.e - d.r.e) * tramo(nuevo, 0.7, 1), bw = W * (est ? 0.36 : 0.3), bx = W - bw - 4, by = H - 34;
    if (pe > 0) {
      g.texto('objetivo 1', S[0], S[1] + R + 16, { alin: 'center', tam: 13, color: 'suave', alfa: pe, halo: true });
      g.texto(`Error ${num(e)}`, bx, by - 14, { peso: 650, alfa: pe });
      g.caja(bx, by, bw, 12, { relleno: 'panel', radio: 4, alfa: pe });
      g.caja(bx, by, bw * Math.min(1, e / d.r.e) * pe, 12, { relleno: 'mal', radio: 4, alfa: pe });
    }
    const dir = f(5) > 0 ? 'Hacia delante, otra vez' : f(4) > 0 ? 'Corrección de los pesos' : f(2) > 0 ? '← El error vuelve hacia atrás' : 'La señal va hacia delante →';
    g.texto(dir, 4, H - 22, { tam: est ? 12 : 14, peso: 600, color: 'tinta' });
  },
};
