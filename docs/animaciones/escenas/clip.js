import { num, tramo, turno, softmax, punto, azar, normal } from '../nucleo/lienzo.js';

// CLIP en miniatura: cuatro imágenes y cuatro textos, cada uno con un vector de 4 números que se entrena
// de verdad con la pérdida contrastiva. La «imagen nueva» es una variación del vector del barco.
const TEXTOS = ['un sol', 'un barco', 'una casa', 'un árbol'], N = 4, D = 4, VUELTAS = 120, TEMP = 0.2, r = azar(8);
const uni = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
let I = TEXTOS.map(() => uni([...Array(D)].map(() => normal(r)))), T = TEXTOS.map(() => uni([...Array(D)].map(() => normal(r))));
const FOTOS = [], I0 = I, T0 = T;
const matriz = () => I.map((a) => T.map((b) => punto(a, b)));
FOTOS.push(matriz());
for (let k = 0; k < VUELTAS; k++) {
  const S = matriz(), pf = S.map((f) => softmax(f, TEMP)), pc = T.map((_, j) => softmax(S.map((f) => f[j]), TEMP));
  const G = S.map((f, i) => f.map((_, j) => pf[i][j] + pc[j][i] - 2 * (i === j)));
  const I2 = I.map((v, i) => uni(v.map((x, d) => x - 0.05 * G[i].reduce((s, z, j) => s + z * T[j][d], 0))));
  T = T.map((v, j) => uni(v.map((x, d) => x - 0.05 * I.reduce((s, z, i) => s + G[i][j] * z[d], 0)))); I = I2;
  FOTOS.push(matriz());
}
const NUEVA = uni(I[1].map((x) => x + 0.28 * normal(r))), SN = T.map((t) => punto(NUEVA, t)), PN = softmax(SN, TEMP);

const icono = (g, i, x, y, l, a = 1, otro) => {
  g.caja(x, y, l, l, { relleno: 'panel', color: 'd1', grosor: 2, alfa: a });
  const m = (u, v) => [x + (u * l) / 40, y + (v * l) / 40], e = { color: 'tinta', grosor: 2, alfa: a };
  if (i === 0) { g.circulo(...m(20, 20), l * 0.17, { relleno: 'marcador', color: 'marcadorTinta', grosor: 1.5, alfa: a }); for (let k = 0; k < 8; k++) { const t = (k * Math.PI) / 4; g.linea(...m(20 + 10 * Math.cos(t), 20 + 10 * Math.sin(t)), ...m(20 + 14 * Math.cos(t), 20 + 14 * Math.sin(t)), e); } }
  if (i === 1) { g.camino([m(7, 25), m(33, 25), m(28, 32), m(12, 32)], { cerrar: true, relleno: 'd2', ...e }); g.linea(...m(20, 25), ...m(20, 7), e); g.camino(otro ? [m(18, 9), m(18, 22), m(8, 22)] : [m(22, 9), m(22, 22), m(32, 22)], { cerrar: true, relleno: 'panel2', ...e }); if (otro) g.camino([m(22, 12), m(22, 22), m(30, 22)], { cerrar: true, relleno: 'panel2', ...e }); }
  if (i === 2) { g.caja(...m(11, 19), l * 0.45, l * 0.35, { relleno: 'panel2', radio: 0, ...e }); g.camino([m(8, 19), m(20, 8), m(32, 19)], { cerrar: true, relleno: 'd4', ...e }); }
  if (i === 3) { g.linea(...m(20, 33), ...m(20, 22), { ...e, grosor: 3.5 }); g.circulo(...m(20, 16), l * 0.21, { relleno: 'd5', ...e }); }
};

export default {
  titulo: 'Imágenes y texto en el mismo espacio',
  entradilla: 'Cómo aprende un modelo como CLIP a relacionar fotos con palabras.',
  descripcion: 'Cuatro imágenes y cuatro frases se convierten en vectores. Una tabla compara todas con todas y, al entrenar, los parecidos altos se quedan en la diagonal. Después se clasifica una imagen nueva.',
  pasos: [
    { titulo: 'Se parte de parejas', dur: 2, texto: 'El material son imágenes con su descripción, sacadas de la web: cientos de millones. Nadie las ha clasificado a mano en categorías.' },
    { titulo: 'Dos modelos, un mismo espacio', dur: 2.2, texto: 'Un modelo convierte cada imagen en un vector y otro hace lo mismo con cada texto. Los dos vectores tienen el mismo tamaño, así que se pueden comparar.' },
    { titulo: 'Se comparan todas con todas', dur: 2.6, texto: 'Cada casilla es el parecido entre una imagen y un texto. Antes de entrenar, los números no dicen nada: una foto puede parecerse más a la frase equivocada.' },
    { titulo: 'Entrenar es encender la diagonal', dur: 6, texto: 'Se sube el parecido de cada pareja correcta y se baja el de todas las demás. Las otras frases del lote hacen de respuestas falsas, sin tener que preparar ninguna.' },
    { titulo: 'Clasificar sin haber entrenado para ello', dur: 3, texto: `Llega un dibujo nuevo. Se compara con varias frases y gana la más parecida: «una foto de un barco», con un ${num(100 * PN[1], 0)} %. Para tener otras categorías basta con escribir otras frases.` },
  ],
  alto: (W) => (W < 560 ? 420 : 380),
  dibujar(g, { W, H, f }) {
    const est = W < 560, l = est ? 46 : 58, sale = 1 - tramo(f(4), 0, 0.15);
    if (sale > 0) {
      const q = tramo(f(2), 0, 0.35), lado = est ? 52 : 66, x0 = est ? 62 : W / 2 - 90, y0 = est ? 84 : 72, pares = 1 - q;
      const xi = (i) => (est ? 6 : W * 0.2) * pares + (x0 - l - 12) * q, yi = (i) => (12 + i * (est ? 92 : 90)) * pares + (y0 + i * lado + (lado - l) / 2) * q;
      for (let i = 0; i < N; i++) {
        const a = turno(f(0), i, N) * sale, y = yi(i);
        icono(g, i, xi(i), y, l, a);
        const xt = est ? W - 98 : W * 0.62, tx = xt * pares + (x0 + i * lado) * q, ty = (y + l / 2) * pares + (y0 - 24) * q, wT = (est ? 94 : 130) * pares + (lado - 4) * q;
        if (q < 1) g.ficha(TEXTOS[i], tx, ty - 17, wT, 34, { alfa: a * (1 - q), peso: 600, tam: est ? 14 : 16 });
        if (q > 0) g.parrafo(TEXTOS[i], x0 + i * lado + lado / 2 - 1, y0 - 32, 40, { alin: 'center', tam: est ? 13 : 14, peso: 600, alfa: q * sale, interlinea: 16 });
        // Vectores
        const pv = turno(f(1), i, N) * pares * sale;
        if (pv > 0) {
          const c = est ? 13 : 20, v0 = xi(i) + l + (est ? 8 : 18), v1 = tx - 4 * c - (est ? 8 : 18);
          I0[i].forEach((_, k) => { for (const [vx, z] of [[v0, I0[i][k]], [v1, T0[i][k]]]) { g.caja(vx + k * c, y + l / 2 - 11, c - 2, 22, { relleno: 'panel', color: 'linea', grosor: 1, radio: 2, alfa: pv }); g.caja(vx + k * c, y + l / 2 - 11, c - 2, 22, { relleno: z < 0 ? 'd4' : 'd1', alfaRelleno: 0.1 + 0.9 * Math.abs(z), radio: 2, alfa: pv }); } });
        }
      }
      if (q >= 1) {
        const t = tramo(f(3), 0, 1) * VUELTAS, k = Math.min(VUELTAS - 1, Math.floor(t)), M = FOTOS[k].map((fl, i) => fl.map((v, j) => v + (FOTOS[k + 1][i][j] - v) * (t - k)));
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const a = turno(tramo(f(2), 0.35, 1), i * N + j, 16) * sale, x = x0 + j * lado, y = y0 + i * lado, v = M[i][j];
          g.caja(x, y, lado - 4, lado - 4, { relleno: 'panel', color: i === j && f(3) > 0 ? 'tinta' : 'linea', grosor: i === j && f(3) > 0 ? 2.5 : 1, alfa: a });
          g.caja(x, y, lado - 4, lado - 4, { relleno: 'd5', alfaRelleno: Math.max(0, v) * 0.6, alfa: a });
          g.texto(num(v), x + lado / 2 - 2, y + lado / 2 - 2, { alin: 'center', peso: 600, tam: est ? 14 : 15, alfa: a });
        }
        if (f(3) > 0) g.texto(`Vuelta ${Math.round(t)} de ${VUELTAS}`, x0, y0 + N * lado + 14, { tam: 14, color: 'suave', alfa: sale });
      }
    }
    const p = tramo(f(4), 0.15, 0.35);
    if (p > 0) {
      const L = est ? 96 : 150, xt = est ? 4 : W * 0.33, y0 = est ? 160 : 60, wB = W - xt - 8;
      icono(g, 1, est ? W / 2 - L / 2 : 20, est ? 14 : 100, L, p, true);
      if (!est) g.texto('Dibujo nuevo', 20 + L / 2, 100 + L + 18, { alin: 'center', tam: 14, color: 'suave', alfa: p });
      TEXTOS.forEach((s, i) => {
        const y = y0 + i * 62, a = turno(tramo(f(4), 0.3, 0.9), i, N), gana = i === 1 ? tramo(f(4), 0.85, 1) : 0, st = `una foto de ${s}`;
        if (gana > 0) g.caja(xt - 6, y - 14, g.ancho(st, { tam: 16, peso: 600 }) + 12, 28, { relleno: 'marcador', radio: 4, alfa: gana });
        g.texto(st, xt, y, { tam: 16, peso: 600, alfa: p, color: gana > 0.5 ? 'marcadorTinta' : 'tinta' });
        g.caja(xt, y + 18, (wB - 56) * PN[i] * a, 14, { relleno: 'd5', radio: 3 });
        g.texto(`${num(100 * PN[i], 0)} %`, xt + (wB - 56) * PN[i] * a + 8, y + 25, { tam: 14, peso: 600, alfa: a });
      });
    }
  },
};
