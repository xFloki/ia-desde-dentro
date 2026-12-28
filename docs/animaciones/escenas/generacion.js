import { num, tramo, turno, softmax, azar } from '../nucleo/lienzo.js';

// Puntuaciones inventadas para una frase concreta; el muestreo sí es el de un modelo de verdad.
const CONTEXTO = 'El perro persigue al';
const TABLA = {
  al: [['gato', 3.2], ['cartero', 2.5], ['ladrón', 1.7], ['conejo', 1.5], ['coche', 1.0], ['viento', -0.2], ['queso', -1.2]],
  '*': [['por', 2.4], ['hasta', 1.8], ['sin', 1.2], ['y', 0.9]],
  por: [['la', 3.0], ['el', 2.4]], hasta: [['la', 2.6], ['el', 2.5]], sin: [['parar', 3.0], ['suerte', 1.6]], y: [['ladra', 2.4], ['corre', 2.2]],
  la: [['casa', 2.2], ['calle', 2.4], ['luna', -0.4]], el: [['jardín', 2.4], ['parque', 2.3], ['infinito', -0.4]],
};
const FIN = ['parar', 'suerte', 'ladra', 'corre', 'casa', 'calle', 'luna', 'jardín', 'parque', 'infinito'];
const repartir = (cands, T, P) => {
  const p = softmax(cands.map((c) => c[1]), T);
  let suma = 0;
  const queda = p.map((x) => { const ok = suma < P - 1e-9; suma += x; return ok; }), total = p.reduce((s, x, i) => s + (queda[i] ? x : 0), 0);
  return { p, queda, q: p.map((x, i) => (queda[i] ? x / total : 0)) };
};
const elegir = (q, r) => { let s = 0; for (let i = 0; i < q.length; i++) { s += q[i]; if (r < s) return i; } return q.findLastIndex((x) => x > 0); };

export default {
  titulo: 'Generación de texto',
  entradilla: 'Un modelo de lenguaje escribe eligiendo una ficha cada vez, con un sorteo trucado.',
  descripcion: 'Un modelo puntúa siete continuaciones para una frase. Las puntuaciones pasan a probabilidades según la temperatura, se descarta la cola, un sorteo elige una palabra y el proceso se repite.',
  controles: [
    { id: 'T', etiqueta: 'Temperatura', tipo: 'rango', min: 0.2, max: 2, paso: 0.1, valor: 1, formato: (x) => num(x, 1) },
    { id: 'P', etiqueta: 'Top-p', tipo: 'rango', min: 0.3, max: 1, paso: 0.05, valor: 0.9, formato: (x) => num(x) },
    { id: 'semilla', etiqueta: 'Sorteo', tipo: 'opciones', valor: '3', opciones: ['1', '2', '3', '4', '5'].map((x) => [x, `número ${x}`]) },
  ],
  preparar({ T, P, semilla }) {
    const r = azar(+semilla * 7919), c = TABLA.al, a = repartir(c, T, P), bola = r(), i = elegir(a.q, bola), frase = [c[i][0]];
    for (let clave = '*'; frase.length < 5;) {
      const cs = [...TABLA[clave]].sort((x, y) => y[1] - x[1]), w = cs[elegir(repartir(cs, T, P).q, r())][0];
      frase.push(w);
      if (FIN.includes(w)) break;
      clave = w;
    }
    const r2 = azar(99), cien = c.map(() => 0);
    for (let k = 0; k < 100; k++) cien[elegir(a.q, r2())]++;
    return { ...a, c, bola, i, frase, cien };
  },
  pasos: (v, d) => [
    { titulo: 'El modelo puntúa todas las fichas', dur: 2.2, texto: 'Para cada ficha de su vocabulario saca una puntuación que dice cuánto encaja a continuación. Aquí se ven siete palabras; un modelo real puntúa decenas de miles de fichas.' },
    { titulo: `Temperatura ${num(v.T, 1)}: de puntos a probabilidades`, dur: 2.6, texto: `Las puntuaciones se dividen entre la temperatura y se pasan por softmax. ${v.T < 0.7 ? 'Con una temperatura baja casi todo se lo lleva la favorita y el texto sale previsible.' : v.T > 1.3 ? 'Con una temperatura alta las opciones raras ganan terreno: más variedad y más disparates.' : 'Bájala y la favorita arrasará; súbela y las raras tendrán su oportunidad.'}` },
    { titulo: `Top-p ${num(v.P)}: fuera la cola`, dur: 2.4, texto: `Se conservan las palabras más probables hasta sumar el ${num(100 * v.P, 0)} %. ${d.queda.includes(false) ? `Quedan ${d.queda.filter(Boolean).length} y las demás no pueden salir. Lo que tenían se reparte entre las que quedan.` : 'Con este valor no se descarta ninguna.'}` },
    { titulo: 'Se sortea una', dur: 3.2, texto: `Cada palabra ocupa un trozo de la barra según su probabilidad y se tira un número al azar entre 0 y 1. Ha salido ${num(d.bola)}, que cae en «${d.c[d.i][0]}».` },
    { titulo: 'Se añade a la frase y vuelta a empezar', dur: 4, texto: `La palabra elegida pasa a formar parte del texto y el modelo vuelve a puntuar con la frase más larga. Así sale «${CONTEXTO} ${d.frase.join(' ')}». Nunca escribe la frase de golpe: sale una ficha cada vez.` },
    { titulo: 'Cien sorteos con el mismo texto', dur: 3, texto: `Si se repite el sorteo cien veces, «${d.c[0][0]}» sale ${d.cien[0]}. Por eso la misma pregunta puede dar respuestas distintas. Cambia la temperatura y mira cómo cambia el reparto.` },
  ],
  alto: (W) => (W < 560 ? 440 : 400),
  dibujar(g, { W, H, f, v, d }) {
    const est = W < 560, y0 = est ? 116 : 96, dy = 31, bx = 84, bw = W - bw0(est), n = d.c.length;
    // Frase que crece
    const tam = est ? 17 : 21, nuevas = f(4) > 0 ? 1 + Math.floor(f(4) * (d.frase.length - 1) + 1e-6) : 0;
    let x = 4, y = 22;
    [...CONTEXTO.split(' '), ...d.frase.slice(0, nuevas)].forEach((p, k) => {
      const w = g.ancho(p, { tam, peso: 600 }), nueva = k >= 4;
      if (x + w > W - 24) { x = 4; y += tam * 1.6; }
      if (nueva) g.caja(x - 4, y - tam * 0.75, w + 8, tam * 1.5, { relleno: 'd5', alfaRelleno: 0.18, radio: 4 });
      g.texto(p, x, y, { tam, peso: 600 });
      x += w + (nueva ? 12 : 7);
    });
    if (f(4) < 1) g.caja(x, y - tam * 0.6, 2.5, tam * 1.2, { relleno: 'tinta', radio: 1 });

    const p1 = tramo(f(1), 0.1, 0.9), p2 = tramo(f(2), 0.1, 0.5), p3 = tramo(f(2), 0.5, 1), cien = f(5) > 0;
    g.texto(cien ? 'Veces que sale en 100 sorteos' : p1 > 0.5 ? 'Probabilidad' : 'Puntuación', bx, y0 - 24, { tam: 13, color: 'suave' });
    d.c.forEach(([w, s], i) => {
      const yy = y0 + i * dy, a = turno(f(0), i, n), fuera = !d.queda[i], prob = d.p[i] + (d.q[i] - d.p[i]) * p3;
      const alfa = a * (fuera ? 1 - 0.65 * p2 : 1), elegida = i === d.i && f(3) >= 0.95 && !cien;
      const lp = ((s + 1.6) / 4.8) * bw, lq = prob ? Math.max(2, prob * bw) : 0, largo = (lp + (lq - lp) * p1) * a;
      if (elegida) g.caja(0, yy - 13, bx - 6, 26, { relleno: 'marcador', radio: 4 });
      g.texto(w, bx - 12, yy, { alin: 'right', tam: 15, peso: elegida ? 700 : 500, alfa, color: elegida ? 'marcadorTinta' : 'tinta' });
      if (!cien) {
        g.caja(bx, yy - 9, largo, 18, { relleno: p1 > 0.5 ? 'd5' : 'd2', radio: 3, alfa });
        g.texto(p1 > 0.5 ? `${num(100 * prob, prob > 0.0995 || prob === 0 ? 0 : 1)} %` : num(s, 1), bx + largo + 8, yy, { tam: 14, peso: 600, alfa });
        if (fuera && p2 > 0) g.linea(4, yy, 4 + (bx - 12) * p2, yy, { color: 'd4', grosor: 2 });
      } else {
        const sep = Math.min(9, bw / Math.max(...d.cien) / 1.02), vistos = Math.floor(d.cien[i] * tramo(f(5), 0.05, 0.9) + 1e-6);
        if (sep < 5) g.caja(bx, yy - 9, 5 + vistos * sep, 18, { relleno: 'd5', radio: 3 });
        else for (let k = 0; k < vistos; k++) g.circulo(bx + 5 + k * sep, yy, Math.min(4, sep * 0.44), { relleno: 'd5' });
        g.texto(String(vistos), bx + 12 + vistos * sep, yy, { tam: 14, peso: 600 });
      }
    });
    // Barra del sorteo
    const ps = tramo(f(3), 0, 0.3) * (1 - tramo(f(5), 0, 0.2)), yb = H - 50, ab = W - 8;
    if (ps > 0) {
      let acc = 0;
      d.q.forEach((q, i) => {
        if (!q) return;
        const xa = 4 + acc * ab, w = q * ab - 2, gana = i === d.i && f(3) >= 0.95;
        g.caja(xa, yb, w, 26, { relleno: gana ? 'marcador' : 'd5', alfaRelleno: gana ? 1 : 0.22, radio: 3, alfa: ps });
        if (g.ancho(d.c[i][0], { tam: 13, peso: 600 }) < w - 6) g.texto(d.c[i][0], xa + w / 2, yb + 13, { alin: 'center', tam: 13, peso: 600, alfa: ps, color: gana ? 'marcadorTinta' : 'tinta' });
        acc += q;
      });
      // La aguja recorre la barra y se frena en el número sorteado.
      const p = tramo(f(3), 0.3, 0.95), a = 1 - Math.abs(1 - ((p * (2 + d.bola)) % 2)), xg = 4 + (p >= 1 ? d.bola : a) * ab;
      if (f(3) > 0.3) { g.linea(xg, yb - 8, xg, yb + 32, { color: 'd4', grosor: 3 }); g.texto(num(p >= 1 ? d.bola : a), Math.min(W - 18, Math.max(18, xg)), yb + 42, { alin: 'center', tam: 13, peso: 650 }); }
    }
  },
};
const bw0 = (est) => 84 + (est ? 58 : 70);
