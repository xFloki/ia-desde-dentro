import { tramo, turno, limitar } from '../nucleo/lienzo.js';

const BASE = ['K', '7', 'M', '2', 'R', '4'];
// Acierto en la parte repetida durante el entrenamiento, medido en modulos/24-interpretabilidad/induccion.py
const MEDIDO = { 1: [4, 23, 29, 32, 35, 39], 2: [5, 82, 81, 100, 100, 99] };

export default {
  titulo: 'La cabeza de inducción',
  entradilla: 'Dos piezas encadenadas que permiten a un modelo copiar un patrón que acaba de ver.',
  descripcion: 'En una secuencia de símbolos, una primera capa anota junto a cada uno cuál lo precedía. La segunda busca la nota que coincide con el símbolo actual y copia el símbolo que la lleva.',
  controles: [{ id: 'ult', etiqueta: 'Último símbolo', tipo: 'opciones', valor: 'K', opciones: BASE.slice(0, 5).map((x) => [x, x]) }],
  preparar: ({ ult }) => ({ S: [...BASE, ult], ult, i: BASE.indexOf(ult) + 1, sig: BASE[BASE.indexOf(ult) + 1] }),
  pasos: (v, d) => [
    { titulo: '¿Qué viene ahora?', dur: 2.2, texto: `La secuencia es inventada, así que el modelo no la ha podido memorizar. Pero antes, detrás de ${d.ult} vino ${d.sig}. Lo razonable es apostar por ${d.sig}.` },
    { titulo: 'Primera capa: apuntar quién iba delante', dur: 3.6, texto: 'Una cabeza de atención mira siempre una posición atrás y copia lo que ve. Así cada símbolo lleva, además de lo que es, una nota con el anterior.' },
    { titulo: 'Segunda capa: buscar la nota', dur: 3.4, texto: `La última posición es ${d.ult}, así que busca quién lleva la nota «${d.ult}». Compara su pregunta con todas las notas a la vez y solo coincide una.` },
    { titulo: 'Copiar lo encontrado', dur: 2.2, texto: `Quien lleva esa nota es ${d.sig}. La cabeza copia ese símbolo y el modelo lo propone como siguiente. Esto es una cabeza de inducción.` },
    { titulo: 'Con una sola capa no basta', dur: 3, texto: 'Sin la primera capa, nadie lleva notas y no hay nada que buscar. En el experimento de este módulo, con una capa se acierta el 39 % de la parte repetida, y con dos, el 99 %.' },
  ],
  alto: (W) => (W < 560 ? 340 : 330),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, n = d.S.length + 1, izq = est ? 0 : 84, paso = Math.min(86, (W - izq) / n), l = Math.min(48, paso - 5), X = (i) => izq + (i + 0.5) * paso, y = 100, yn = 190, m = n - 2, xs = X(n - 1);
    const p5 = tramo(f(4), 0, 0.15), a = 1 - p5;
    if (a > 0) {
      if (!est) { g.texto('Símbolo', 0, y, { tam: 15, color: 'suave', alfa: a }); g.texto('Nota', 0, yn, { tam: 15, color: 'suave', alfa: tramo(f(1), 0, 0.2) * a }); }
      else g.texto('Nota: quién iba delante', 2, yn + 38, { tam: 13, color: 'suave', alfa: tramo(f(1), 0, 0.2) * a * (1 - tramo(f(2), 0, 0.15)) });
      const busca = tramo(f(2), 0, 0.2), hall = tramo(f(2), 0.75, 1);
      d.S.forEach((s, i) => {
        const e = turno(f(0), i, n) * a, x = X(i) - l / 2, sel = i === d.i && hall > 0;
        g.caja(x, y - l / 2, l, l, { relleno: 'panel', color: i === m ? 'tinta' : 'd1', grosor: i === m ? 3 : 2, alfa: e });
        if (sel) g.caja(x, y - l / 2, l, l, { relleno: 'marcador', color: 'marcadorTinta', grosor: 2, alfa: hall * a });
        g.texto(s, X(i), y, { alin: 'center', tam: 21, peso: 700, alfa: e, color: sel && hall > 0.5 ? 'marcadorTinta' : 'tinta' });
        // Capa 1: el símbolo anterior baja como nota
        if (f(1) > 0 && i) {
          const q = turno(f(1), i - 1, m, 0.3), b = tramo(q, 0.6, 1) * a;
          g.enlace(X(i - 1), y + l / 2 + 2, X(i), yn - l / 2 - 1, { vertical: true, color: 'd2', grosor: 2, p: q, alfa: a * (f(2) > 0 ? 1 - 0.75 * busca : 1) });
          g.caja(x, yn - l / 2, l, l, { relleno: 'd3', alfaRelleno: sel ? 0.45 : 0.15, color: sel ? 'tinta' : 'd3', grosor: sel ? 3 : 1.5, alfa: b * (hall > 0 && !sel ? 1 - 0.55 * hall : 1) });
          g.texto(d.S[i - 1], X(i), yn, { alin: 'center', tam: 17, peso: 600, alfa: b * (hall > 0 && !sel ? 1 - 0.45 * hall : 1) });
        }
      });
      // Hueco que hay que rellenar
      const pr = tramo(f(3), 0.6, 1);
      g.caja(xs - l / 2, y - l / 2, l, l, { relleno: 'panel', color: 'd5', grosor: 2, raya: pr > 0 ? [] : [5, 5], alfa: turno(f(0), n - 1, n) * a });
      if (pr < 1) g.texto('?', xs, y, { alin: 'center', tam: 21, peso: 700, color: 'suave', alfa: turno(f(0), n - 1, n) * a * (1 - pr) });
      if (pr > 0) { g.caja(xs - l / 2, y - l / 2, l, l, { relleno: 'd5', alfaRelleno: 0.25, alfa: pr * a }); g.texto(d.sig, xs, y, { alin: 'center', tam: 21, peso: 700, alfa: pr * a }); }
      // Capa 2: la pregunta recorre las notas
      if (busca > 0) {
        const yq = yn + (est ? 100 : 84), w = est ? 170 : 200, xq = Math.min(X(m) - w / 2, W - w - 2);
        const viaje = tramo(f(2), 0.2, 0.7);
        for (let i = 1; i <= m; i++) { const si = i === d.i; g.enlace(X(m), yq - 20, X(i), yn + l / 2 + 3, { vertical: true, color: si ? 'd4' : 'lineaFuerte', grosor: si ? 2 + 2.5 * hall : 1.5, p: viaje, alfa: a * (si ? 1 : 0.9 - 0.75 * hall) }); }
        g.ficha(`¿Quién lleva «${d.ult}»?`, xq, yq - 20, w, 40, { color: 'd4', grosor: 2, peso: 600, tam: 15, alfa: busca * a });
      }
      // Copia: arco por encima
      if (f(3) > 0) {
        const q = tramo(f(3), 0, 0.65), x1 = X(d.i), ps = [], y0 = y - l / 2 - 4, h = 62;
        for (let k = 0; k <= 30 * q; k++) { const t = k / 30; ps.push([x1 + (xs - x1) * t, y0 - Math.sin(Math.PI * t) ** 0.7 * h]); }
        g.camino(ps, { color: 'd5', grosor: 3.5, alfa: a });
        if (q >= 1) g.flecha(xs - 9, y0 - 16, xs, y0 + 1, { color: 'd5', grosor: 3.5, punzon: 11, alfa: a });
        g.texto('copiar', (x1 + xs) / 2, y0 - h + 14, { alin: 'center', tam: 14, peso: 600, alfa: tramo(f(3), 0.4, 0.7) * a });
      }
    }
    if (p5 > 0) {
      const xi = 46, w = W - xi - (est ? 74 : 96), yb = H - 42, h = yb - 44, Y = (z) => yb - (z / 100) * h;
      g.texto('Aciertos en la parte repetida', 4, 12, { tam: 14, color: 'suave', alfa: p5 });
      [0, 50, 100].forEach((z) => { g.linea(xi, Y(z), xi + w, Y(z), { grosor: 1, alfa: p5 }); g.texto(`${z} %`, xi - 8, Y(z), { alin: 'right', tam: 13, color: 'suave', alfa: p5 }); });
      g.texto('Empieza', xi, yb + 20, { tam: 13, color: 'suave', alfa: p5 }); g.texto(est ? 'Acaba' : 'Acaba el entrenamiento', xi + w, yb + 20, { alin: 'right', tam: 13, color: 'suave', alfa: p5 });
      const s = tramo(f(4), 0.2, 0.9) * 5;
      for (const [k, c] of [[1, 'd1'], [2, 'd2']]) {
        const D = MEDIDO[k], ps = [];
        for (let i = 0; i <= Math.floor(s); i++) ps.push([xi + (i / 5) * w, Y(D[i])]);
        const i = Math.floor(s), r = s - i; if (r > 0) ps.push([xi + (s / 5) * w, Y(D[i] + (D[i + 1] - D[i]) * r)]);
        g.camino(ps, { color: c, grosor: 3, alfa: p5 }); ps.forEach(([x, yy], j) => j <= i && g.circulo(x, yy, 4.5, { relleno: c, alfa: p5 }));
        g.texto(`${k} ${k > 1 ? 'capas' : 'capa'}`, xi + w + 12, Y(D[5]), { peso: 600, tam: 15, alfa: limitar(tramo(f(4), 0.85, 1)) });
      }
    }
  },
};
