// Piezas que comparten varias escenas.
import { tramo, mezcla } from './lienzo.js';

/** Columna de mensajes. ms: [{ de, texto, color, p, mono, marca }]; p es el avance de su entrada. Devuelve la y final. */
export function mensajes(g, x, y, w, ms, o = {}) {
  const tam = o.tam ?? 14, il = tam * 1.3;
  for (const m of ms) {
    if (!m || m.p <= 0) continue;
    const e = { tam, mono: m.mono, peso: m.mono ? 450 : 500 }, n = g.partir(m.texto, w - 24, e).length, h = 32 + n * il, a = tramo(m.p, 0, 1);
    g.caja(x, y + (1 - a) * 10, w, h, { relleno: 'panel', color: m.marca ? 'tinta' : 'linea', grosor: m.marca ? 2.5 : 1.5, alfa: a });
    g.caja(x, y + (1 - a) * 10, 5, h, { relleno: m.color, radio: 2, alfa: a });
    g.texto(m.de, x + 14, y + 14 + (1 - a) * 10, { tam: 12, peso: 600, color: 'suave', alfa: a });
    g.parrafo(m.texto, x + 14, y + 33 + (1 - a) * 10, w - 24, { ...e, interlinea: il, alfa: a });
    y += (h + (o.hueco ?? 8)) * a;
  }
  return y;
}

/** Caja con nombre y, si está activa, fondo de marcador. */
export function nodo(g, s, x, y, w, h, o = {}) {
  const act = o.activo ?? 0;
  g.caja(x, y, w, h, { relleno: 'panel', color: o.color ?? 'lineaFuerte', grosor: 2, alfa: o.alfa });
  if (act > 0) g.caja(x, y, w, h, { relleno: 'marcador', color: 'marcadorTinta', grosor: 2, alfa: act * (o.alfa ?? 1) });
  const t = { alin: 'center', tam: o.tam ?? 15, peso: 600, alfa: o.alfa, color: act > 0.5 ? 'marcadorTinta' : 'tinta' }, ls = g.partir(s, w - 10, t);
  ls.forEach((l, i) => g.texto(l, x + w / 2, y + h / 2 + (i - (ls.length - 1) / 2) * 17, t));
}

/** Cuadrícula de colores. valor(f, c) de 0 a 1 (o null para dejarla vacía). */
export function rejilla(g, x, y, filas, cols, lado, valor, o = {}) {
  for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
    const v = valor(f, c); if (v == null) continue;
    g.caja(x + c * lado, y + f * lado, lado - (o.sep ?? 2), lado - (o.sep ?? 2), { relleno: 'panel', radio: 2, alfa: o.alfa });
    const neg = v < 0;
    g.caja(x + c * lado, y + f * lado, lado - (o.sep ?? 2), lado - (o.sep ?? 2), { relleno: neg ? (o.negativo ?? 'd4') : (o.color ?? 'd1'), alfaRelleno: Math.min(1, Math.abs(v)), color: 'linea', grosor: 0.75, radio: 2, alfa: o.alfa });
  }
}
export const lerpXY = (a, b, p) => [mezcla(a[0], b[0], p), mezcla(a[1], b[1], p)];
