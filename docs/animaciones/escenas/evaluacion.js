import { num, tramo, turno, azar } from '../nucleo/lienzo.js';

// Dos modelos simulados con acierto real del 72 % y del 78 %. El remuestreo (bootstrap) se hace de verdad.
const REAL = [0.72, 0.78], MUESTRAS = 1500;
// Cada acierto depende a medias de lo difícil que sea la pregunta (igual para los dos) y de la suerte.
const CORTE = REAL.map((p) => 1 - Math.sqrt(0.48 * (1 - p)));
const datos = (n) => {
  const r = azar(n === 30 ? 6 : 41), A = [], B = [];
  for (let i = 0; i < n; i++) { const dif = r(); A.push(+(0.6 * dif + 0.4 * r() < CORTE[0])); B.push(+(0.6 * dif + 0.4 * r() < CORTE[1])); }
  const q = azar(3), difs = [];
  for (let k = 0; k < MUESTRAS; k++) { let s = 0; for (let i = 0; i < n; i++) { const j = Math.floor(q() * n); s += B[j] - A[j]; } difs.push(s / n); }
  const o = [...difs].sort((a, b) => a - b), m = (x) => x.reduce((a, b) => a + b, 0) / n;
  return { n, A, B, a: m(A), b: m(B), difs, lo: o[Math.floor(0.025 * MUESTRAS)], hi: o[Math.floor(0.975 * MUESTRAS)] };
};
const pc = (x, d = 0) => `${num(100 * x, d)}`;

export default {
  titulo: 'Evaluar con intervalos',
  entradilla: 'Por qué una nota más alta no siempre significa que un modelo sea mejor.',
  descripcion: 'Dos modelos responden al mismo examen. Se repite el examen con preguntas sorteadas y la diferencia de notas forma un histograma que dice si la ventaja es real.',
  controles: [{ id: 'n', etiqueta: 'Preguntas del examen', tipo: 'opciones', valor: '30', opciones: [['30', '30'], ['200', '200'], ['1000', '1000']] }],
  preparar: ({ n }) => datos(+n),
  pasos: (v, d) => {
    const g = d.b - d.a, claro = d.lo > 0;
    return [
      { titulo: 'Los dos hacen el mismo examen', dur: 2.6, texto: `Cada cuadrado es una pregunta: relleno si acierta, vacío si falla. ${d.n > 200 ? 'Solo se dibujan las 200 primeras. ' : ''}El modelo A acierta el ${pc(d.a)} % y el B, el ${pc(d.b)} %.` },
      { titulo: '¿Y si las preguntas hubieran sido otras?', dur: 2.4, texto: `B ${g > 0 ? `saca ${pc(g, 1)} puntos más` : 'no saca más nota'}. Pero el examen es solo una muestra de todo lo que se podría preguntar, y con otras preguntas la diferencia habría cambiado.` },
      { titulo: 'Se simulan muchos exámenes', dur: 6, texto: `Se sortean ${d.n} preguntas de las que ya tenemos, con repetición, y se vuelve a calcular la diferencia. Se hace ${MUESTRAS} veces. Este truco se llama bootstrap.` },
      { titulo: 'El intervalo dice cuánto te puedes fiar', dur: 2.4, texto: `El 95 % central de las diferencias va de ${pc(d.lo, 1)} a ${pc(d.hi, 1)} puntos. ${claro ? 'No incluye el cero, así que la ventaja de B es creíble.' : 'Incluye el cero: con este examen no se puede asegurar que B sea mejor.'}` },
      { titulo: 'Más preguntas, menos dudas', dur: 1.8, texto: `${d.n < 1000 ? 'Prueba con un examen más largo: el intervalo se estrecha.' : 'Con mil preguntas el intervalo se ha estrechado mucho.'} Para reducirlo a la mitad hacen falta cuatro veces más preguntas. Los modelos son simulados: sabemos que B acierta seis puntos más de media.` },
    ];
  },
  alto: (W) => (W < 560 ? 470 : 380),
  dibujar(g, { W, H, f, d }) {
    const BIN = d.n === 30 ? 1 / 30 : 0.02, est = W < 560, m = Math.min(200, d.n), cols = est ? (m > 30 ? 25 : 15) : (m > 30 ? 40 : 30), xi = est ? 4 : 92, l = Math.min(20, (W - xi - (est ? 4 : 64)) / cols), alto = Math.ceil(m / cols) * l;
    const fila = (R, y, nombre, nota, color) => {
      g.texto(nombre, 4, est ? y - 12 : y + 9, { peso: 600, tam: 15 });
      for (let i = 0; i < Math.floor(m * tramo(f(0), 0, 0.85) + 1e-6); i++) { const x = xi + (i % cols) * l, yy = y + Math.floor(i / cols) * l; g.caja(x, yy, l - 2, l - 2, { relleno: R[i] ? color : 'panel', color, grosor: 1, radio: 2 }); }
      g.texto(`${pc(nota)} %`, W - 4, est ? y - 12 : y + 9, { alin: 'right', peso: 700, tam: 17, alfa: tramo(f(0), 0.85, 1) });
    };
    const yA = est ? 26 : 4, yB = yA + alto + (est ? 34 : 14);
    fila(d.A, yA, 'Modelo A', d.a, 'd1'); fila(d.B, yB, 'Modelo B', d.b, 'd2');
    // Eje de diferencias
    const p1 = tramo(f(1), 0, 0.5), yb = H - 46, lo = -0.24, hi = 0.4, X = (z) => 6 + ((z - lo) / (hi - lo)) * (W - 12), hMax = yb - (yB + alto) - (est ? 58 : 50);
    if (p1 <= 0) return;
    g.linea(6, yb, W - 6, yb, { color: 'lineaFuerte', alfa: p1 });
    [-0.2, -0.1, 0, 0.1, 0.2, 0.3].forEach((z) => g.texto(`${z > 0 ? '+' : ''}${num(100 * z, 0)}`, X(z), yb + 16, { alin: 'center', tam: 13, color: 'suave', alfa: p1 }));
    g.texto(est ? 'Diferencia B − A, en puntos' : 'Diferencia de nota (B menos A), en puntos', W / 2, yb + 34, { alin: 'center', tam: 13, color: 'suave', alfa: p1 });
    const n = f(2) > 0 ? Math.floor(MUESTRAS * f(2) ** 2) : 0, h = {};
    for (let i = 0; i < n; i++) { const k = Math.round(d.difs[i] / BIN); h[k] = (h[k] ?? 0) + 1; }
    const tope = Math.max(120, ...Object.values(h)), p3 = tramo(f(3), 0, 0.6);
    for (const [k, c] of Object.entries(h)) { const z = k * BIN, dentro = z >= d.lo - BIN / 2 && z <= d.hi + BIN / 2; g.caja(X(z - BIN / 2) + 1, yb - (c / tope) * hMax, X(BIN) - X(0) - 2, (c / tope) * hMax, { relleno: 'd5', alfa: dentro ? 0.85 : 0.85 - 0.55 * p3, radio: 2 }); }
    g.linea(X(0), yb - hMax - 14, X(0), yb + 5, { color: 'mal', grosor: 2.5, raya: [6, 5], alfa: p1 });
    g.texto('iguales', X(0) - 6, yb - hMax - 10, { alin: 'right', tam: 13, color: 'suave', alfa: p1 });
    const g0 = d.b - d.a, pd = tramo(f(1), 0.4, 1);
    if (f(2) === 0) { g.circulo(X(g0), yb, 8, { relleno: 'd5', color: 'fondo', alfa: pd }); g.texto(`${g0 > 0 ? '+' : ''}${pc(g0, 1)}`, X(g0), yb - 22, { alin: 'center', peso: 700, alfa: pd }); }
    if (n) g.texto(`${n} exámenes`, W - 6, yb - hMax - 10, { alin: 'right', tam: 14, peso: 600, alfa: 1 - p3 });
    if (p3 > 0) {
      const y = yb - 5, a = X(d.lo), b = X(d.hi), c = (a + b) / 2, L = ((b - a) / 2) * p3;
      g.linea(c - L, y, c + L, y, { color: 'tinta', grosor: 5 }); [c - L, c + L].forEach((x) => g.linea(x, y - 9, x, y + 5, { color: 'tinta', grosor: 3 }));
      g.texto(`95 %: de ${pc(d.lo, 1)} a ${pc(d.hi, 1)}`, W - 6, yb - hMax - 10, { alin: 'right', peso: 600, alfa: p3 });
    }
  },
};
