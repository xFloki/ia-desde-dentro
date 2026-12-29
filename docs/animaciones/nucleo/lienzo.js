// Dibujo en modo inmediato: cada fotograma se pinta entero a partir del instante T.
// Así cualquier momento se puede recorrer, repetir, probar o exportar a vídeo.
export const limitar = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mezcla = (a, b, p) => a + (b - a) * p;
export const suave = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
/** Parte [a, b] del avance p, llevada a 0…1 y suavizada. */
export const tramo = (p, a, b) => suave(limitar((p - a) / (b - a)));
/** Avance del elemento i de n, que entran uno tras otro con algo de solape. */
export const turno = (p, i, n, solape = 0.5) => {
  const d = 1 / (1 + (n - 1) * (1 - solape));
  return suave(limitar((p - i * d * (1 - solape)) / d));
};
export const num = (x, dec = 2) => (Math.abs(x) < 0.5 * 10 ** -dec ? 0 : x).toFixed(dec).replace('.', ',').replace('-', '−');
export const softmax = (z, t = 1) => {
  const m = Math.max(...z), e = z.map((x) => Math.exp((x - m) / t)), s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
};
export const punto = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
export const coseno = (a, b) => punto(a, b) / (Math.hypot(...a) * Math.hypot(...b) || 1);
/** Azar reproducible (mulberry32). */
export const azar = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

export class Lienzo {
  W = 0; H = 0; zonas = []; asas = []; textos = [];
  constructor(dom) { this.dom = dom; this.c = dom.getContext('2d'); }

  medida(W, H, escala = Math.min(3, window.devicePixelRatio || 1)) {
    this.W = W; this.H = H; this.escala = escala;
    this.dom.width = W * escala; this.dom.height = H * escala;
    this.dom.style.height = `${H}px`;
  }
  empezar() {
    this.c.setTransform(this.escala, 0, 0, this.escala, 0, 0);
    this.c.globalAlpha = 1;
    this.c.clearRect(0, 0, this.W, this.H);
    this.zonas = []; this.asas = []; this.textos = []; this.fondo = 0;
  }
  /** Anota hasta dónde llega lo visible, para recortar el alto en pantallas estrechas. */
  llega(y, o) { if ((o.alfa ?? 1) > 0.05 && y > this.fondo) this.fondo = y; }
  color(k) { return this.colores[k] ?? k; }
  /**
   * Zona que se puede pulsar para cambiar el control `id`. `valor` es el valor nuevo o una función (actual, poner) => nuevo.
   * o.etiqueta: qué hace, para lectores de pantalla. o.nota: texto que aparece al pasar por encima o enfocar.
   * o.redonda: contorno circular. o.puesto: si está activa ahora. o.pintar: al arrastrar se aplica a todas las que se cruzan.
   */
  zona(x, y, w, h, id, valor, o = {}) { this.zonas.push({ x, y, w, h, id, valor, ...o }); }
  /** Zona que solo explica: muestra `texto` al pasar por encima, tocarla o enfocarla. */
  nota(x, y, w, h, texto, o = {}) { this.zonas.push({ x, y, w, h, id: '', nota: texto, ...o }); }
  /**
   * Asa: punto que se arrastra (o se mueve con las flechas) para cambiar el control `id`.
   * `mover(px, py)` convierte píxeles del lienzo en el valor nuevo. o.etiqueta es obligatoria; o.r, radio del aro;
   * o.eje: 'x' o 'y' si solo se mueve en una dirección; o.paso: píxeles por pulsación de flecha.
   */
  asa(x, y, id, mover, o = {}) { this.asas.push({ x, y, id, mover, r: 13, paso: 8, ...o }); }

  trazo(o) {
    const c = this.c;
    c.globalAlpha = limitar(o.alfa ?? 1);
    c.lineWidth = o.grosor ?? 2; c.lineCap = o.punta ?? 'round'; c.lineJoin = 'round';
    c.setLineDash(o.raya ?? []);
    if (o.relleno) { c.fillStyle = this.color(o.relleno); c.globalAlpha = limitar((o.alfa ?? 1) * (o.alfaRelleno ?? 1)); c.fill(); }
    c.globalAlpha = limitar(o.alfa ?? 1);
    if (o.color) { c.strokeStyle = this.color(o.color); c.stroke(); }
    c.setLineDash([]); c.globalAlpha = 1;
  }
  caja(x, y, w, h, o = {}) { if (w <= 0 || h <= 0 || o.alfa <= 0) return; this.llega(y + h, o); this.c.beginPath(); this.c.roundRect(x, y, w, h, Math.min(o.radio ?? 6, w / 2, h / 2)); this.trazo(o); }
  circulo(x, y, r, o = {}) { if (r <= 0 || o.alfa <= 0) return; this.llega(y + r, o); this.c.beginPath(); this.c.arc(x, y, r, 0, 7); this.trazo(o); }
  linea(x1, y1, x2, y2, o = {}) { this.camino([[x1, y1], [x2, y2]], { color: 'linea', ...o }); }
  camino(ps, o = {}) { if (ps.length < 2 || o.alfa <= 0) return; for (const p of ps) this.llega(p[1], o); this.c.beginPath(); ps.forEach(([x, y], i) => (i ? this.c.lineTo(x, y) : this.c.moveTo(x, y))); if (o.cerrar) this.c.closePath(); this.trazo(o); }
  /** Flecha que crece de 0 a 1 según o.p. */
  flecha(x1, y1, x2, y2, o = {}) {
    const p = o.p ?? 1, x = mezcla(x1, x2, p), y = mezcla(y1, y2, p), L = Math.hypot(x - x1, y - y1);
    if (L < 1.5 || o.alfa <= 0) return;
    const a = Math.atan2(y - y1, x - x1), t = Math.min(o.punzon ?? 8, L);
    this.linea(x1, y1, x - Math.cos(a) * t * 0.7, y - Math.sin(a) * t * 0.7, { ...o, punta: 'butt' });
    this.camino([[x, y], [x - t * Math.cos(a - 0.42), y - t * Math.sin(a - 0.42)], [x - t * Math.cos(a + 0.42), y - t * Math.sin(a + 0.42)]], { cerrar: true, relleno: o.color ?? 'linea', alfa: o.alfa });
  }
  /** Curva de enlace de izquierda a derecha (o de arriba abajo con o.vertical). */
  enlace(x1, y1, x2, y2, o = {}) {
    if (o.alfa <= 0) return;
    const c = this.c, p = o.p ?? 1;
    if (p <= 0) return;
    this.llega(Math.max(y1, y2), o);
    const B = (t, a, b, d, e) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * d + t ** 3 * e;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, pt = (t) => (o.vertical ? [B(t, x1, x1, x2, x2), B(t, y1, my, my, y2)] : [B(t, x1, mx, mx, x2), B(t, y1, y1, y2, y2)]);
    c.beginPath(); c.moveTo(x1, y1);
    for (let i = 1; i <= 24; i++) c.lineTo(...pt((p * i) / 24));
    this.trazo({ color: 'linea', ...o });
  }
  fuente(o) { return `${o.peso ?? 450} ${o.tam ?? 14}px ${this.fuentes[o.mono ? 'codigo' : 'titulo']}`; }
  ancho(s, o = {}) { this.c.font = this.fuente(o); return this.c.measureText(s).width; }
  /** Texto con y en el centro de la línea. alin: 'left' | 'center' | 'right'. */
  texto(s, x, y, o = {}) {
    if (o.alfa <= 0 || s === '') return;
    const c = this.c;
    c.font = this.fuente(o); c.textAlign = o.alin ?? 'left'; c.textBaseline = 'middle';
    c.globalAlpha = limitar(o.alfa ?? 1);
    if (o.halo) { c.strokeStyle = this.color('fondo'); c.lineWidth = 5; c.lineJoin = 'round'; c.strokeText(s, x, y + 1); }
    c.fillStyle = this.color(o.color ?? 'tinta');
    c.fillText(s, x, y + 1);
    c.globalAlpha = 1;
    const w = c.measureText(s).width, x0 = o.alin === 'center' ? x - w / 2 : o.alin === 'right' ? x - w : x;
    if (!o.girado) this.llega(y + (o.tam ?? 14) / 2, o);
    if (!o.girado) this.textos.push({ s, x: x0, y: y - (o.tam ?? 14) / 2, w, h: o.tam ?? 14, alfa: o.alfa ?? 1 });
  }
  /** Texto repartido en líneas; devuelve cuántas ocupa. */
  parrafo(s, x, y, ancho, o = {}) {
    const lineas = this.partir(s, ancho, o), alto = o.interlinea ?? (o.tam ?? 14) * 1.35;
    lineas.forEach((l, i) => this.texto(l, x, y + i * alto, o));
    return lineas.length;
  }
  partir(s, ancho, o = {}) {
    const r = []; let l = '';
    for (const p of s.split(' ')) { const t = l ? `${l} ${p}` : p; if (l && this.ancho(t, o) > ancho) { r.push(l); l = p; } else l = t; }
    if (l) r.push(l);
    return r;
  }
  /** Ficha con texto centrado. */
  ficha(s, x, y, w, h, o = {}) {
    this.caja(x, y, w, h, { relleno: o.relleno ?? 'panel', color: o.color ?? 'linea', grosor: o.grosor ?? 1.5, alfa: o.alfa, alfaRelleno: o.alfaRelleno, radio: o.radio });
    this.texto(s, x + w / 2, y + h / 2, { alin: 'center', tam: o.tam, mono: o.mono, peso: o.peso, alfa: o.alfa, color: o.tinta });
  }
}
