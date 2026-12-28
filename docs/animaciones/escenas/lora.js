import { num, tramo, turno, azar, normal } from '../nucleo/lienzo.js';
import { rejilla } from '../nucleo/piezas.js';

// Una matriz de 12 × 12 y su corrección de rango bajo: ΔW = B · A. El producto se calcula de verdad.
const N = 12, r0 = azar(21), M = (a, b) => [...Array(a)].map(() => [...Array(b)].map(() => Math.max(-1, Math.min(1, normal(r0) * 0.5))));
const W0 = M(N, N), B = M(N, 4), A = M(4, N);

export default {
  titulo: 'LoRA',
  entradilla: 'Cómo se adapta un modelo enorme entrenando solo una parte diminuta.',
  descripcion: 'Una matriz grande de pesos queda congelada. A su lado, dos matrices estrechas se multiplican para formar una corrección del mismo tamaño que se suma a la original.',
  controles: [{ id: 'r', etiqueta: 'Rango', tipo: 'opciones', valor: '2', opciones: [['1', '1'], ['2', '2'], ['4', '4']] }],
  preparar({ r }) {
    r = +r;
    return { r, delta: W0.map((_, i) => W0.map((_, j) => { let s = 0; for (let k = 0; k < r; k++) s += B[i][k] * A[k][j]; return Math.max(-1, Math.min(1, s * 1.5 / Math.sqrt(r))); })) };
  },
  pasos: (v, { r }) => [
    { titulo: 'Un modelo son matrices de pesos', dur: 1.8, texto: 'Aquí se ve una de 12 × 12, o sea, 144 pesos. En un modelo real hay cientos de matrices, muchas con millones de pesos cada una. Azul es positivo y rojo, negativo.' },
    { titulo: 'Entrenarlo entero sale caro', dur: 2, texto: 'El ajuste fino completo cambia todos los pesos. Hace falta memoria para el modelo, sus gradientes y el estado del optimizador, y hay que guardar una copia entera por cada tarea.' },
    { titulo: 'LoRA congela y añade dos tiras', dur: 2.4, texto: `La matriz original no se toca. Se entrenan solo dos matrices estrechas, B y A, con rango ${r}: ${N} × ${r} y ${r} × ${N}. Son ${2 * N * r} pesos en vez de 144.` },
    { titulo: 'Su producto es una corrección completa', dur: 4, texto: `Cada casilla de la corrección sale de una fila de B y una columna de A. ${r === 1 ? 'Con rango 1 todas las filas son la misma, más o menos intensa: es una corrección muy simple.' : 'Cuanto mayor es el rango, más detalle cabe en la corrección.'}` },
    { titulo: 'Se suma a la original', dur: 2.4, texto: 'El modelo adaptado es la matriz congelada más la corrección. Quitar la corrección devuelve el modelo de partida, así que un mismo modelo puede tener muchos adaptadores intercambiables.' },
    { titulo: 'La ventaja crece con el tamaño', dur: 2.4, texto: 'En una matriz de 4096 × 4096 hay 16,8 millones de pesos. Con rango 8, LoRA entrena 65 536: el 0,4 %. A cambio, si la tarea exige un cambio muy profundo, un rango bajo se puede quedar corto.' },
  ],
  alto: (W) => (W < 560 ? 500 : 346),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, l = est ? Math.min(11.5, (W - 60) / 24) : 15, S = N * l, y0 = 40, p2 = tramo(f(2), 0, 0.6), p3 = f(3), p4 = f(4), p5 = tramo(f(5), 0, 0.3), r = d.r;
    // Posiciones: W congelada a la izquierda; B, A y su producto a la derecha (abajo en móvil).
    const xW = 4, xB = est ? 4 : W * 0.36, yB = est ? 238 : y0 + 22 + 4 * l, xD = xB + 4 * l + 14, yA = yB - 4 * l - 14;
    const todo = tramo(f(1), 0.1, 0.8) * (1 - p2), a5 = 1 - p5;
    g.texto(p2 > 0.5 ? 'Original, congelada' : 'Matriz de pesos', xW, 16, { tam: 13, color: 'suave', alfa: a5 });
    rejilla(g, xW, y0, N, N, l, (i, j) => { const a = turno(tramo(f(0), 0, 1), i, N); return a > 0 ? W0[i][j] * a * 0.9 : 0; }, { sep: 1, alfa: (1 - 0.45 * p2) * a5 });
    if (todo > 0) { g.caja(xW - 3, y0 - 3, S + 5, S + 5, { color: 'marcador', grosor: 4, alfa: todo }); g.texto('144 pesos por entrenar', xW, y0 + S + 18, { peso: 600, alfa: todo }); }
    if (p2 > 0 && a5 > 0) {
      const a = p2 * a5;
      g.texto('B', xB + (4 - r) * l + (r * l) / 2, yB + S + 14, { alin: 'center', peso: 600, alfa: a });
      rejilla(g, xB + (4 - r) * l, yB, N, r, l, (i, k) => B[i][k], { sep: 1, alfa: a });
      g.texto('A', xD + S + 12, yA + (4 - r / 2) * l, { peso: 600, alfa: a });
      rejilla(g, xD, yA + (4 - r) * l, r, N, l, (k, j) => A[k][j], { sep: 1, alfa: a });
      g.caja(xD, yB, S - 1, S - 1, { color: 'lineaFuerte', raya: [4, 4], grosor: 1.5, alfa: a * (1 - tramo(p3, 0.8, 1)) });
      const n = p3 * N * N;
      rejilla(g, xD, yB, N, N, l, (i, j) => (i * N + j < n ? d.delta[i][j] : null), { sep: 1, alfa: a5 });
      if (p3 > 0 && p3 < 1) {
        const i = Math.floor(n / N), j = Math.floor(n % N);
        g.caja(xB + (4 - r) * l - 2, yB + i * l - 2, r * l + 3, l + 3, { color: 'marcador', grosor: 3 });
        g.caja(xD + j * l - 2, yA + (4 - r) * l - 2, l + 3, r * l + 3, { color: 'marcador', grosor: 3 });
        g.caja(xD + j * l - 2, yB + i * l - 2, l + 3, l + 3, { color: 'tinta', grosor: 2 });
      }
      g.texto('Corrección B × A', xD + S / 2, yB + S + 14, { alin: 'center', tam: 13, color: 'suave', alfa: a * tramo(p3, 0, 0.2) });
    }
    if (p4 > 0 && a5 > 0) {
      const xs = est ? W - S - 2 : W - S - 2, ys = y0, a = tramo(p4, 0, 0.3) * a5;
      g.texto('Matriz adaptada', xs, 16, { tam: 13, color: 'suave', alfa: a });
      const q = tramo(p4, 0.3, 1);
      rejilla(g, xs, ys, N, N, l, (i, j) => Math.max(-1, Math.min(1, W0[i][j] * 0.9 + d.delta[i][j] * q)), { sep: 1, alfa: a });
      g.caja(xs - 3, ys - 3, S + 5, S + 5, { color: 'd5', grosor: 2.5, alfa: a });
    }
    if (p5 > 0) {
      // Comparación a escala: el área es proporcional al número de pesos.
      const L = Math.min(W * 0.5, H - 90, 230), k = L * Math.sqrt(65536 / 16777216), x = est ? 8 : W * 0.12, y = 56, q = tramo(f(5), 0.3, 1);
      g.texto('Pesos que se entrenan, a escala', x, 24, { tam: 13, color: 'suave', alfa: p5 });
      g.caja(x, y, L * q, L * q, { relleno: 'd2', alfaRelleno: 0.3, color: 'd2', grosor: 2, alfa: p5 });
      const x2 = x + L + (est ? 24 : 60);
      g.caja(x2, y + L - k, k, k, { relleno: 'd5', radio: 1, alfa: q });
      g.texto('Completo', x, y + L + 18, { peso: 600, alfa: q }); g.texto('16,8 millones', x, y + L + 36, { tam: 13, color: 'suave', alfa: q });
      g.texto('LoRA, rango 8', x2, y + L + 18, { peso: 600, alfa: q }); g.texto('65 536 (0,4 %)', x2, y + L + 36, { tam: 13, color: 'suave', alfa: q });
    }
  },
};
