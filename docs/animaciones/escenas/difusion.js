import { tramo, turno, mezcla, azar, normal, num, limitar } from '../nucleo/lienzo.js';

// Difusión de verdad en 2D. En vez de una red se usa el denoiser óptimo de este conjunto de puntos,
// que se puede calcular con una fórmula: la media de los datos ponderada por lo compatibles que son con el punto ruidoso.
const N = 260, M = 40, PASTILLA = 0.05;
const FORMAS = {
  corazon: (t) => [16 * Math.sin(t) ** 3 / 13, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 13 + 0.15],
  espiral: (t) => [Math.cos(t * 1.9) * (0.2 + t / 5.2), Math.sin(t * 1.9) * (0.2 + t / 5.2)],
  sonrisa: (t, i) => (i % 10 < 5 ? [1.35 * Math.cos(t), 1.35 * Math.sin(t)] : i % 10 < 8 ? [0.75 * Math.cos(Math.PI + t / 2), 0.1 + 0.8 * Math.sin(Math.PI + t / 2)] : [(i % 10 === 8 ? -0.45 : 0.45) + 0.1 * Math.cos(t * 3), 0.45 + 0.1 * Math.sin(t * 3)]),
};
const abar = (k) => Math.cos((Math.PI / 2) * (0.02 + 0.965 * (k / M))) ** 2;  // señal que queda en el nivel k
const cache = {};
const calcular = (forma) => {
  if (cache[forma]) return cache[forma];
  const r = azar(5), datos = [], ruido = [];
  for (let i = 0; i < N; i++) {
    const [x, y] = FORMAS[forma](2 * Math.PI * ((i * 0.6180339887) % 1), i);
    datos.push([x + PASTILLA * normal(r) * 0.6, y + PASTILLA * normal(r) * 0.6]); ruido.push([normal(r), normal(r)]);
  }
  const limpio = ([x, y], k) => {
    const a = Math.sqrt(abar(k)), v = 1 - abar(k) + a * a * PASTILLA ** 2;
    const e = datos.map(([p, q]) => -((x - a * p) ** 2 + (y - a * q) ** 2) / (2 * v)), m = Math.max(...e);
    let s = 0, sx = 0, sy = 0;
    e.forEach((z, i) => { const w = Math.exp(z - m); s += w; sx += w * datos[i][0]; sy += w * datos[i][1]; });
    return [sx / s, sy / s];
  };
  // Generación determinista (DDIM) desde ruido nuevo
  const vuelta = [Array.from({ length: N }, () => [normal(r), normal(r)])];
  for (let k = M; k > 0; k--) {
    const a = Math.sqrt(abar(k)), s = Math.sqrt(1 - abar(k)), a2 = Math.sqrt(abar(k - 1)), s2 = k === 1 ? 0 : Math.sqrt(1 - abar(k - 1));
    vuelta.push(vuelta.at(-1).map((p) => { const c = limpio(p, k); return [0, 1].map((j) => (k === 1 ? c[j] : a2 * c[j] + s2 * ((p[j] - a * c[j]) / s))); }));
  }
  return (cache[forma] = { datos, ruido, vuelta, limpio });
};

export default {
  titulo: 'Difusión',
  entradilla: 'Cómo se genera una imagen aprendiendo a quitar ruido, vista con puntos en un plano.',
  descripcion: 'Una nube de puntos con forma se deshace en ruido. Después, puntos nuevos que parten del ruido se ordenan poco a poco hasta recuperar la forma.',
  controles: [{ id: 'forma', etiqueta: 'Datos', tipo: 'opciones', valor: 'corazon', opciones: [['corazon', 'Corazón'], ['espiral', 'Espiral'], ['sonrisa', 'Sonrisa']] }],
  preparar: ({ forma }) => calcular(forma),
  pasos: [
    { titulo: 'Los datos tienen una forma', dur: 1.8, texto: 'Cada punto es un ejemplo. En un generador de imágenes, cada foto sería un punto en un espacio de millones de dimensiones, y las fotos creíbles formarían una figura muy concreta dentro de él.' },
    { titulo: 'Se destruyen con ruido', dur: 5, texto: 'En cada paso se encoge un poco la señal y se suma un poco de ruido al azar. Al final no queda rastro de la figura. Esta parte no se aprende: es solo una fórmula.' },
    { titulo: 'La red aprende a señalar el camino', dur: 2.8, texto: 'A media destrucción, se le enseña un punto ruidoso y se le pide adivinar de dónde venía. Las flechas son esa predicción. Con mucho ruido apunta a una zona media; con poco, acierta más.' },
    { titulo: 'Se parte de ruido nuevo', dur: 1.8, texto: 'Para generar se sortean puntos que no vienen de ningún dato. Es puro azar, y cada sorteo distinto dará un resultado distinto.' },
    { titulo: 'Se quita el ruido poco a poco', dur: 6.5, texto: 'En cada paso se predice el destino, se avanza un poco hacia él y se vuelve a predecir. Primero aparece la silueta general y al final los detalles, igual que en las imágenes.' },
    { titulo: 'Lo generado se parece a los datos', dur: 2.2, texto: 'En gris, los datos originales; en color, lo generado. Aquí se usa la solución exacta para estos puntos, que casi los copia. Una red de verdad solo se aproxima, y gracias a eso puede crear ejemplos que no había visto.' },
  ],
  alto: (W) => Math.min(430, W + 40),
  dibujar(g, { W, H, f, d }) {
    const cx = W / 2, cy = H / 2 - 12, e = Math.min(W / 5.4, (H - 40) / 3.9), P = ([x, y]) => [cx + x * e, cy - y * e];
    const ruidoso = (i, k) => { const a = Math.sqrt(abar(k)), s = Math.sqrt(1 - abar(k)); return [0, 1].map((j) => a * d.datos[i][j] + s * d.ruido[i][j]); };
    const pinta = (p, color, alfa = 0.85, r = 3.6) => { const [x, y] = P(p); if (x > 0 && x < W && y > 0 && y < H - 40) g.circulo(x, y, r, { relleno: color, alfa }); };
    let nivel = 0, mostrar = f(1) > 0;
    if (f(3) === 0) {
      const kAtras = 22, k = f(2) > 0 ? mezcla(M, kAtras, tramo(f(2), 0, 0.4)) : f(1) * M;
      nivel = k;
      for (let i = 0; i < N; i++) {
        const a = turno(f(0), i, N, 0.97), q = f(1) === 0 ? d.datos[i] : ruidoso(i, k);
        pinta(q, 'd1', a * (f(2) > 0 ? 0.45 : 0.85));
      }
      const pf = tramo(f(2), 0.45, 1);
      if (pf > 0) for (let i = 0; i < N; i += 13) { const p = ruidoso(i, kAtras), c = d.limpio(p, kAtras), [x, y] = P(p); if (x < 8 || x > W - 8 || y < 8 || y > H - 44) continue; pinta(p, 'd2', 1, 5); g.flecha(...P(p), ...P(c), { color: 'd2', grosor: 2, p: pf }); }
    } else {
      const t = f(4) * M, k = Math.min(M - 1, Math.floor(t)), p = tramo(f(5), 0.1, 0.7);
      nivel = M - t;
      if (p > 0) for (const q of d.datos) pinta(q, 'lineaFuerte', 0.75 * p, 5.5);
      const viejo = 1 - tramo(f(3), 0, 0.4);
      if (viejo > 0) for (let i = 0; i < N; i++) pinta(ruidoso(i, 22), 'd1', 0.45 * viejo);
      for (let i = 0; i < N; i++) { const a = d.vuelta[k][i], b = d.vuelta[k + 1][i]; pinta([mezcla(a[0], b[0], t - k), mezcla(a[1], b[1], t - k)], 'd5', 0.85 * tramo(f(3), 0.3, 1), p > 0 ? 2.8 : 3.6); }
    }
    // Medidor de ruido
    const r = limitar(1 - Math.sqrt(abar(nivel))), bw = Math.min(260, W - 130), bx = cx - bw / 2 + 24, y = H - 16;
    if (mostrar) {
      g.texto('Ruido', bx - 10, y, { alin: 'right', color: 'suave' });
      g.caja(bx, y - 6, bw, 12, { relleno: 'panel2', radio: 4 });
      g.caja(bx, y - 6, bw * r, 12, { relleno: 'd4', radio: 4 });
      g.texto(`${num(100 * r, 0)} %`, bx + bw + 10, y, { peso: 600 });
    }
  },
};
