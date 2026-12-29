import { num, tramo, turno, mezcla, limitar, azar, normal } from '../nucleo/lienzo.js';
import { rejilla } from '../nucleo/piezas.js';

// Una matriz de 12 × 12 y su corrección de rango bajo: ΔW = B · A. El producto se calcula de verdad, redondeado a centésimas para que las cuentas cuadren a la vista.
const red = (x) => Math.round(x * 100) / 100 || 0, N = 12, r0 = azar(21), M = (a, b) => [...Array(a)].map(() => [...Array(b)].map(() => red(limitar(normal(r0) * 0.5, -1, 1))));
const W0 = M(N, N), B0 = M(N, 4), A0 = M(4, N), TAM = [512, 1024, 2048, 4096], RANGOS = [8, 16, 64];
const miles = (x) => (x >= 1e6 ? `${num(x / 1e6, 1)} millones` : String(x).replace(/\B(?=(\d{3})+$)/g, '\u00a0')), parte = (n, r) => { const x = (200 * r) / n; return `${num(x, x < 10 ? 1 : 0)} %`; };

export default {
  titulo: 'LoRA',
  entradilla: 'Cómo se adapta un modelo enorme entrenando solo una parte diminuta.',
  descripcion: 'Una matriz grande de pesos queda congelada. A su lado, dos matrices estrechas se multiplican para formar una corrección del mismo tamaño que se suma a la original.',
  // mira: casilla que se está calculando. ed: pesos cambiados a mano, «b fila,columna» o «a fila,columna».
  controles: [{ id: 'r', etiqueta: 'Rango', tipo: 'opciones', valor: '2', opciones: [['1', '1'], ['2', '2'], ['4', '4']] },
    { id: 'mira', tipo: 'libre', valor: [4, 3] }, { id: 'ed', tipo: 'libre', valor: {} }, { id: 'fuerza', tipo: 'libre', valor: 1 }, { id: 'gran', tipo: 'libre', valor: 4096 }, { id: 'rg', tipo: 'libre', valor: 8 }],
  reto: { texto: 'Deja en blanco una fila entera de la corrección sin que cambie ninguna otra casilla.', bien: 'Cada fila de la corrección mezcla las filas de A según los pesos de su fila de B. Con esos pesos a cero no le llega nada, y las demás no se enteran.', solucion: { r: '2', ed: { 'b4,0': 0, 'b4,1': 0 } }, paso: 4, logrado: (v, d) => d.vacia },
  preparar({ r, ed }) {
    r = +r;
    const B = B0.map((f, i) => f.map((x, k) => ed[`b${i},${k}`] ?? x)), A = A0.map((f, k) => f.map((x, j) => ed[`a${k},${j}`] ?? x));
    const delta = W0.map((_, i) => W0.map((_, j) => { let s = 0; for (let k = 0; k < r; k++) s += red(B[i][k] * A[k][j]); return red(s); }));
    const filas = new Set(Object.keys(ed).filter((c) => +c.split(',')[c[0] === 'b' ? 1 : 0].replace('a', '') < r).map((c) => (c[0] === 'a' ? 'a' : c.split(',')[0])));
    return { r, B, A, delta, vacia: filas.size === 1 && !filas.has('a') && delta.some((f) => f.every((x) => Math.abs(x) < 1e-9)) };
  },
  pasos: (v, { r }) => [
    { titulo: 'Un modelo son matrices de pesos', dur: 1.8, texto: 'Aquí se ve una de 12 × 12, o sea, 144 pesos. En un modelo real hay cientos de matrices, muchas con millones de pesos cada una. Azul es positivo y rojo, negativo.', pista: 'Arrastra el aro para leer cada peso.' },
    { titulo: 'Entrenarlo entero sale caro', dur: 2, texto: 'El ajuste fino completo cambia todos los pesos. Hace falta memoria para el modelo, sus gradientes y el estado del optimizador, y hay que guardar una copia entera por cada tarea.' },
    { titulo: 'LoRA congela y añade dos tiras', dur: 2.4, texto: `La matriz original no se toca. Se entrenan solo dos matrices estrechas, B y A, con rango ${r}: ${N} × ${r} y ${r} × ${N}. Son ${2 * N * r} pesos en vez de 144.`, pista: 'Toca B o A para cambiar el rango.' },
    { titulo: 'Su producto es una corrección completa', dur: 4, texto: `Cada casilla de la corrección sale de una fila de B y una columna de A. ${r === 1 ? 'Con rango 1 todas las filas son la misma, más o menos intensa: es una corrección muy simple.' : 'Cuanto mayor es el rango, más detalle cabe en la corrección.'}`, pista: 'Arrastra el aro a otra casilla y cambia sus pesos con las barras.' },
    { titulo: 'Se suma a la original', dur: 2.4, texto: 'El modelo adaptado es la matriz congelada más la corrección. Quitar la corrección devuelve el modelo de partida, así que un mismo modelo puede tener muchos adaptadores intercambiables.', pista: 'Arrastra la fuerza de la corrección hasta cero.' },
    { titulo: 'La ventaja crece con el tamaño', dur: 2.4, texto: `En una matriz de ${v.gran} × ${v.gran} hay ${miles(v.gran ** 2)}${v.gran < 1000 ? '' : ' de'} pesos. Con rango ${v.rg}, LoRA entrena ${miles(2 * v.gran * v.rg)}: el ${parte(v.gran, v.rg)}. A cambio, si la tarea exige un cambio muy profundo, un rango bajo se puede quedar corto.`, pista: 'Arrastra la esquina para cambiar el tamaño y toca otro rango.' },
  ],
  alto: (W) => (W < 720 ? 596 : 404),
  dibujar(g, { W, f, v, d }) {
    const est = W < 720, r = d.r, [mi, mj] = v.mira, l = 17, S = N * l, xB = 4, xD = xB + 4 * l + 14, yA = est ? 24 : 34, yB = yA + 4 * l + 14, x1 = xD + S;
    const p1 = f(1), p2 = tramo(f(2), 0, 0.5), p3 = f(3), p4 = f(4), p5 = tramo(f(5), 0, 0.25), vivo = 1 - p5, col = (z) => (z < 0 ? 'd4' : 'd1'), marco = (x, y, w, h, o) => g.caja(x - 2, y - 2, w + 3, h + 3, { color: 'marcador', grosor: 3, radio: 4, ...o });
    // La matriz original: grande al principio, aparte cuando se congela y entre la corrección y el resultado al sumar.
    const lg = est ? Math.min(26, (W - 8) / N) : 27, chica = est ? 11.5 : l, yF = est ? yB + S + 46 : yB, xF = W - 4 - N * chica, hu = (xF - x1 - S) / 2, xMed = est ? 4 : x1 + hu;
    const q4 = tramo(p4, 0, 0.3), xW = f(3) > 0 ? mezcla(est ? 4 : xF, xMed, q4) : mezcla(4, est ? 4 : xF, p2), yW = mezcla(est ? 26 : 36, yF, p2), lW = mezcla(lg, chica, p2), aW = p3 > 0 ? (p4 > 0 ? q4 : 1 - tramo(p3, 0, 0.12)) : 1;
    if (vivo > 0) {
      g.texto(p2 > 0.5 ? 'Original, congelada' : 'Matriz de pesos', xW, yW - 16, { tam: 13, color: 'suave', alfa: vivo * aW });
      rejilla(g, xW, yW, N, N, lW, (i, j) => { const a = turno(tramo(f(0), 0, 1), i, N); return a > 0 ? W0[i][j] * a : 0; }, { sep: lW > 20 ? 2 : 1, alfa: (1 - 0.3 * p2 * (1 - q4)) * vivo * aW });
    }
    if (f(0) === 1 && p1 === 0) {
      const x = xW + (mj + 0.5) * lg - 1, y = yW + (mi + 0.5) * lg - 1, z = W0[mi][mj], xt = est ? 4 : xW + N * lg + 44, yt = est ? yW + N * lg + 26 : yW + 70;
      marco(xW + mj * lg, yW + mi * lg, lg - 2, lg - 2);
      g.texto(`Fila ${mi + 1}, columna ${mj + 1}`, xt, yt, { tam: 15, color: 'suave' }); g.texto(num(z), est ? W - 4 : xt, yt + (est ? 0 : 40), { tam: est ? 24 : 44, peso: 700, color: col(z), alin: est ? 'right' : 'left' });
      const w = est ? W - 8 : Math.min(300, W - xt - 8), yl = yt + (est ? 34 : 100), n = 20; for (let i = 0; i < n; i++) { const c = (2 * (i + 0.5)) / n - 1; g.caja(xt + (i * w) / n, yl, w / n - 1, 18, { relleno: col(c), alfaRelleno: Math.abs(c), color: 'linea', grosor: 0.75, radio: 1 }); }
      const xz = xt + ((z + 1) / 2) * w; g.camino([[xz, yl + 20], [xz - 6, yl + 30], [xz + 6, yl + 30]], { cerrar: true, relleno: 'tinta' });
      [['−1', 'left', xt], ['0', 'center', xt + w / 2], ['+1', 'right', xt + w]].forEach(([s, alin, xx]) => g.texto(s, xx, yl + 41, { alin, tam: 13, color: 'suave' }));
      g.asa(x, y, 'mira', (a, b) => [limitar(Math.floor((b - yW) / lg), 0, N - 1), limitar(Math.floor((a - xW) / lg), 0, N - 1)], { r: 17, paso: lg, etiqueta: `Peso de la fila ${mi + 1}, columna ${mj + 1}: ${num(z)}` });
    }
    // Entrenar entero: por cada peso, su gradiente y dos números del optimizador
    const caro = tramo(p1, 0.05, 0.5) * (1 - tramo(f(2), 0, 0.2));
    if (caro > 0) {
      marco(4, yW, N * lW - 2, N * lW - 2, { grosor: 4, alfa: caro });
      const x0 = est ? 4 : 4 + N * lg + 40, lp = est ? 7.2 : Math.min(11, (W - x0 - 44) / 36), yy = est ? yW + N * lg + 34 : 86, esp = est ? (W - 8 - 3 * 12 * lp) / 2 : 20;
      [['Gradientes', 'd2'], ['Optimizador', 'd3'], ['', 'd3']].forEach(([s, color], k) => { const x = x0 + k * (12 * lp + esp), a = tramo(p1, 0.15 + k * 0.18, 0.45 + k * 0.18) * caro; g.texto(s, x, yy - 14, { tam: 13, color: 'suave', alfa: a }); if (p1 === 1 && f(2) === 0) g.nota(x, yy, 12 * lp, 12 * lp, k ? 'Adam guarda dos números por cada peso: hacia dónde se ha ido moviendo y cuánto varía.' : 'Un gradiente por cada peso: hacia dónde y cuánto moverlo.'); rejilla(g, x, yy, N, N, lp, () => 0.55, { color, sep: 1, alfa: a }); });
      const a = tramo(p1, 0.7, 1) * caro, yt = yy + 12 * lp + (est ? 24 : 44);
      g.texto('144 pesos por entrenar', x0, yt, { peso: 700, tam: est ? 16 : 20, alfa: a }); g.texto(est ? '576 números en memoria (con Adam)' : '576 números en memoria, si se usa el optimizador Adam', x0, yt + (est ? 24 : 30), { tam: est ? 14 : 15, color: 'suave', alfa: a });
    }
    // B, A y su producto
    if (p2 > 0 && vivo > 0) {
      const a = p2 * vivo, n = p3 * N * N, listo = p3 === 1, i = listo ? mi : Math.floor(n / N), j = listo ? mj : Math.floor(n % N), quieta = (f(2) === 1 && p3 === 0) || (listo && (p4 === 0 || p4 === 1));
      for (let k = r; k < 4; k++) { g.caja(xB + (3 - k) * l, yB, l - 2, S - 1, { color: 'linea', raya: [3, 4], grosor: 1, radio: 2, alfa: a }); g.caja(xD, yA + (3 - k) * l, S - 1, l - 2, { color: 'linea', raya: [3, 4], grosor: 1, radio: 2, alfa: a }); }
      g.texto('B', xB + (4 - r / 2) * l, yB + S + 13, { alin: 'center', peso: 700, alfa: a }); g.texto('A', xD - 10, yA + (4 - r / 2) * l, { alin: 'right', peso: 700, alfa: a });
      rejilla(g, xB + (4 - r) * l, yB, N, r, l, (q, k) => d.B[q][k], { sep: 1, alfa: a }); rejilla(g, xD, yA + (4 - r) * l, r, N, l, (k, q) => d.A[k][q], { sep: 1, alfa: a });
      g.caja(xB + (4 - r) * l - 2, yB - 2, r * l + 3, S + 3, { color: 'd5', grosor: 2, alfa: a }); g.caja(xD - 2, yA + (4 - r) * l - 2, S + 3, r * l + 3, { color: 'd5', grosor: 2, alfa: a });
      g.caja(xD, yB, S - 1, S - 1, { color: 'lineaFuerte', raya: [4, 4], grosor: 1.5, alfa: a * (1 - tramo(p3, 0.8, 1)) });
      rejilla(g, xD, yB, N, N, l, (q, z) => (q * N + z < n ? d.delta[q][z] * (p4 > 0 ? mezcla(1, v.fuerza, q4) : 1) : null), { sep: 1, alfa: vivo });
      if (p3 > 0) {
        const am = vivo * (1 - q4 * (p4 < 1 ? 0.6 : 0));
        if (p4 === 0) { marco(xB + (4 - r) * l, yB + i * l, r * l, l, { alfa: am }); marco(xD + j * l, yA + (4 - r) * l, l, r * l, { alfa: am }); if (listo) { g.caja(xD - 2, yB + i * l - 2, S + 3, l + 3, { color: 'tinta', grosor: 1.25 }); g.caja(xD + j * l - 2, yB - 2, l + 3, S + 3, { color: 'tinta', grosor: 1.25 }); } }
        marco(xD + j * l, yB + i * l, l, l, { color: 'tinta', grosor: 2, alfa: am });
      }
      g.texto('Corrección B × A', xD + S / 2, yB + S + 13, { alin: 'center', tam: 13, color: 'suave', alfa: a * tramo(p3, 0, 0.2) });
      if (quieta) { const sig = { 1: '2', 2: '4', 4: '1' }[r], e = { etiqueta: `Rango ${r}. Toca para pasar a ${sig}` }; g.zona(xB, yB, 4 * l, S, 'r', sig, e); g.zona(xD, yA, S, 4 * l, 'r', sig, e); }
      if (quieta && listo) g.asa(xD + (mj + 0.5) * l, yB + (mi + 0.5) * l, 'mira', (x, y) => [limitar(Math.floor((y - yB) / l), 0, N - 1), limitar(Math.floor((x - xD) / l), 0, N - 1)], { r: 14, paso: l, etiqueta: `Casilla de la fila ${mi + 1}, columna ${mj + 1}: ${num(d.delta[mi][mj])}` });
    }
    // Cuántos se entrenan
    const cuenta = tramo(f(2), 0.5, 1) * (1 - tramo(p3, 0, 0.12));
    if (cuenta > 0) {
      const x = est ? 160 : x1 + 40, w = est ? W - x - 6 : xF - x1 - 80, y = est ? yF + 14 : yB + 34, w2 = (w * 2 * N * r) / 144;
      g.texto(est ? 'Completo: 144' : 'Completo: 144 pesos', x, y, { tam: 14, color: 'suave', alfa: cuenta }); g.caja(x, y + 12, w, 22, { relleno: 'd2', alfaRelleno: 0.3, color: 'd2', radio: 3, alfa: cuenta });
      g.texto(est ? `LoRA: ${2 * N * r}` : `LoRA: ${2 * N * r} pesos`, x, y + 62, { peso: 700, tam: 16, color: 'd5', alfa: cuenta }); g.caja(x, y + 76, w2, 22, { relleno: 'd5', radio: 3, alfa: cuenta });
    }
    // La cuenta de una casilla, con sus pesos en barras que se arrastran
    const ac = tramo(p3, 0.85, 1) * (1 - tramo(p4, 0, 0.15));
    if (ac > 0) {
      const x0 = est ? 6 : x1 + 50, ws = est ? 98 : 140, xa = x0 + ws + (est ? 30 : 44), xv = est ? W - 2 : Math.min(W - 4, xa + ws + 92), y0 = est ? yB + S + 74 : 104, sep = est ? 46 : 54;
      g.texto(est ? `Casilla: fila ${mi + 1}, columna ${mj + 1}` : `Casilla de la fila ${mi + 1}, columna ${mj + 1}`, x0, y0 - (est ? 40 : 64), { tam: est ? 14 : 16, peso: 700, alfa: ac });
      if (!est) { g.texto(`Fila ${mi + 1} de B`, x0, y0 - 38, { tam: 13, color: 'suave', alfa: ac }); g.texto(`Columna ${mj + 1} de A`, xa, y0 - 38, { tam: 13, color: 'suave', alfa: ac }); }
      for (let k = 0; k < r; k++) {
        const y = y0 + k * sep, bk = d.B[mi][k], ak = d.A[k][mj];
        [[x0, bk, `b${mi},${k}`, `B, fila ${mi + 1}, columna ${k + 1}`], [xa, ak, `a${k},${mj}`, `A, fila ${k + 1}, columna ${mj + 1}`]].forEach(([x, z, id, s]) => {
          const X = (u) => x + ((u + 1) / 2) * ws;
          g.linea(x, y, x + ws, y, { color: 'lineaFuerte', grosor: 2, alfa: ac }); g.linea(X(0), y - 7, X(0), y + 7, { color: 'lineaFuerte', grosor: 2, alfa: ac });
          g.linea(X(0), y, X(z), y, { color: col(z), grosor: 8, punta: 'butt', alfa: ac }); g.circulo(X(z), y, 8, { relleno: col(z), color: 'fondo', grosor: 2, alfa: ac });
          g.texto(num(z), limitar(X(z), 18, W - 18), y - 22, { alin: 'center', tam: 13, peso: 600, alfa: ac });
          if (p3 === 1 && p4 === 0) g.asa(X(z), y, 'ed', (px) => ({ ...v.ed, [id]: limitar(Math.round((((px - x) / ws) * 2 - 1) * 20) / 20, -1, 1) + 0 }), { eje: 'x', r: 11, paso: ws / 40, etiqueta: `Peso de ${s}: ${num(z)}` });
        });
        g.texto('×', (x0 + ws + xa) / 2, y, { alin: 'center', tam: 17, color: 'suave', alfa: ac }); if (!est) g.texto('=', xa + ws + 22, y, { alin: 'center', tam: 17, color: 'suave', alfa: ac });
        g.texto(num(bk * ak), xv, y, { alin: 'right', tam: est ? 14 : 16, peso: 600, color: col(bk * ak), alfa: ac });
      }
      const ys = y0 + (r - 1) * sep + (est ? 28 : 34), s = d.delta[mi][mj]; g.linea(est ? W - 110 : xv - 60, ys - 8, xv, ys - 8, { color: 'tinta', grosor: 2, alfa: ac });
      g.texto(r > 1 ? 'Suma, y color de la casilla' : 'Color de la casilla', xv - (est ? 74 : 92), ys + 10, { alin: 'right', tam: est ? 13 : 14, color: 'suave', alfa: ac }); g.caja(xv - (est ? 64 : 80), ys + 1, 18, 18, { relleno: 'panel', color: 'tinta', radio: 2, alfa: ac }); g.caja(xv - (est ? 64 : 80), ys + 1, 18, 18, { relleno: col(s), alfaRelleno: Math.min(1, Math.abs(s)), color: 'tinta', radio: 2, alfa: ac });
      g.texto(num(s), xv, ys + 10, { alin: 'right', tam: est ? 15 : 18, peso: 700, color: col(s), alfa: ac });
    }
    // Corrección + original = adaptada
    if (p4 > 0 && vivo > 0) {
      const a = tramo(p4, 0.2, 0.45) * vivo, q = tramo(p4, 0.45, 1), z = v.fuerza, s = red(d.delta[mi][mj] * z), w0 = W0[mi][mj];
      g.texto('Matriz adaptada', xF, yF - 16, { tam: 13, color: 'suave', alfa: a });
      rejilla(g, xF, yF, N, N, chica, (i, j) => W0[i][j] + d.delta[i][j] * z * q, { sep: 1, alfa: a }); g.caja(xF - 3, yF - 3, N * chica + 5, N * chica + 5, { color: 'd5', grosor: 2.5, alfa: a });
      if (!est) g.texto('+', x1 + hu / 2 - 1, yB + S / 2, { alin: 'center', tam: 24, peso: 700, alfa: a }); g.texto('=', est ? W / 2 : xMed + S + hu / 2 - 1, yF + (N * chica) / 2, { alin: 'center', tam: 24, peso: 700, alfa: a });
      [xMed, xF].forEach((x) => marco(x + mj * chica, yF + mi * chica, chica, chica, { color: 'tinta', grosor: 2, alfa: a }));
      const yf = est ? yF + N * chica + 46 : yB + S + 56, xf = est ? 18 : xD, wf = est ? W - 36 : S - 1, X = (u) => xf + u * wf;
      g.texto(`Fuerza de la corrección: ${num(z, 1)}`, est ? W / 2 : xD, yf - 19, { alin: est ? 'center' : 'left', tam: 13.5, peso: 600, alfa: a });
      g.linea(xf, yf + 4, xf + wf, yf + 4, { color: 'lineaFuerte', grosor: 4, alfa: a }); g.linea(xf, yf + 4, X(z), yf + 4, { color: 'd5', grosor: 6, alfa: a }); g.circulo(X(z), yf + 4, 8, { relleno: 'd5', color: 'fondo', grosor: 2, alfa: a });
      g.texto(`${num(w0)} ${s < 0 ? '−' : '+'} ${num(Math.abs(s))} = ${num(w0 + s)}`, est ? W / 2 : (xMed + xF + S) / 2, est ? yf + 40 : yf - 2, { alin: 'center', tam: est ? 16 : 19, peso: 700, alfa: tramo(p4, 0.8, 1) * vivo });
      if (p4 === 1) g.asa(X(z), yf + 4, 'fuerza', (x) => Math.round(limitar((x - xf) / wf) * 10) / 10, { eje: 'x', r: 13, paso: wf / 10, etiqueta: `Fuerza de la corrección: ${num(z, 1)}` });
    }
    if (p5 > 0) {
      // Comparación a escala: el área es proporcional al número de pesos.
      const G = est ? 190 : 250, n = v.gran, R = v.rg, x = est ? 6 : 14, yb = est ? 228 : 296, q = tramo(f(5), 0.25, 0.8), L = (G * n) / 4096, k = (G * Math.sqrt(2 * n * R)) / 4096, x2 = x + L + (est ? 26 : 50), o = { tam: 13, color: 'suave', alfa: q };
      g.texto('Pesos que se entrenan, a escala', x, est ? 12 : 22, { tam: 13, color: 'suave', alfa: p5 });
      g.caja(x, yb - G, G, G, { color: 'linea', raya: [4, 5], alfa: p5 }); g.caja(x, yb - L * q, L * q, L * q, { relleno: 'd2', alfaRelleno: 0.3, color: 'd2', grosor: 2, alfa: p5 });
      g.caja(x2, yb - k, k, k, { relleno: 'd5', radio: 1, alfa: q });
      const lx = Math.min(Math.max(x2, x + 118), est ? W - 106 : W);
      g.texto('Completo', x, yb + 18, { peso: 600, alfa: q }); g.texto(miles(n * n), x, yb + 36, o); g.texto(`LoRA, rango ${R}`, lx, yb + 18, { peso: 600, color: 'd5', alfa: q }); g.texto(`${miles(2 * n * R)} (${parte(n, R)})`, lx, yb + 36, o);
      if (f(5) === 1) g.asa(x + L, yb - L, 'gran', (px, py) => { const a = px - x, b = yb - py, t = ((Math.abs(a - L) > Math.abs(b - L) ? a : b) * 4096) / G; return TAM.reduce((m, z) => (Math.abs(z - t) < Math.abs(m - t) ? z : m)); }, { r: 13, paso: L / 2 + 2, etiqueta: `Tamaño de la matriz: ${n} × ${n}` });
      const yr = est ? 276 : 352, xr = est ? 62 : 74; g.texto('Rango', x, yr + 17, { tam: 14, peso: 600, alfa: q });
      RANGOS.forEach((z, i) => { const s = z === R; g.ficha(String(z), xr + i * 62, yr, 54, 34, { peso: 700, alfa: q, relleno: s ? 'd5' : 'panel', tinta: s ? 'fondo' : 'tinta', color: s ? 'd5' : 'lineaFuerte', grosor: 2 }); if (f(5) === 1) g.zona(xr + i * 62, yr, 54, 34, 'rg', z, { etiqueta: `Rango ${z}`, puesto: s }); });
      // La misma cuenta con cada tamaño: al doblar el lado, la parte de LoRA se queda en la mitad
      const xg = est ? 6 : Math.max(430, W * 0.56), wg = W - xg - 6, yg = est ? 344 : 60, hg = est ? 46 : 74, tope = (2 * R) / TAM[0];
      g.texto(`Parte que entrena LoRA con rango ${R}`, xg, yg - (est ? 10 : 38), { ...o, alfa: q });
      TAM.forEach((z, i) => { const a = turno(tramo(f(5), 0.3, 1), i, 4), y = yg + 12 + i * hg, w = (wg - 60) * ((2 * R) / z / tope), s = z === n; g.texto(`${z} × ${z}`, xg, y, { tam: 13.5, peso: s ? 700 : 500, alfa: a }); g.caja(xg, y + 10, w * a, est ? 16 : 26, { relleno: 'd5', alfaRelleno: s ? 1 : 0.4, radio: 3, alfa: a }); g.texto(parte(z, R), xg + w * a + 8, y + (est ? 18 : 23), { peso: 700, alfa: a }); });
    }
  },
};
