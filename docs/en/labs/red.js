// Una red pequeña que aprende a separar dos clases, entrenada aquí mismo.
import { lamina, rango, lista, boton, fila, lienzo, motor, mezclar, disco, azar, num, pct, plural } from "./base.js";
const DATOS = {
  espirales: r => Array.from({ length: 160 }, (_, i) => { const c = i % 2, t = .4 + 3.1 * Math.floor(i / 2) / 80, a = t * 1.9 + c * Math.PI; return [t / 3.7 * Math.cos(a) + .025 * r.normal(), t / 3.7 * Math.sin(a) + .025 * r.normal(), c]; }),
  anillos: r => Array.from({ length: 160 }, (_, i) => { const c = i % 2, d = (c ? .8 : .3) + .07 * r.normal(), a = 6.283 * r(); return [d * Math.cos(a), d * Math.sin(a), c]; }),
  ajedrez: r => Array.from({ length: 160 }, () => { const x = 1.8 * r() - .9, y = 1.8 * r() - .9; return [x, y, x * y > 0 ? 1 : 0]; }),
  recta: r => Array.from({ length: 160 }, () => { const x = 1.8 * r() - .9, y = 1.8 * r() - .9; return [x, y, x + .5 * y > .05 ? 1 : 0]; }),
};
class Red {
  constructor(forma, r) {
    this.c = forma.slice(1).map((n, i) => ({ e: forma[i], n, W: Float64Array.from({ length: forma[i] * n }, () => r.normal() * Math.sqrt(2 / (forma[i] + n)) * 1.4), b: new Float64Array(n) }));
    for (const c of this.c) for (const k of ["W", "b"]) { c["m" + k] = new Float64Array(c[k].length); c["v" + k] = new Float64Array(c[k].length); c["g" + k] = new Float64Array(c[k].length); }
    this.t = 0;
  }
  pasar(x) {
    this.a = [x];
    this.c.forEach((c, i) => { const y = new Float64Array(c.n), ultima = i === this.c.length - 1; for (let j = 0; j < c.n; j++) { let s = c.b[j]; for (let k = 0; k < c.e; k++) s += x[k] * c.W[k * c.n + j]; y[j] = ultima ? 1 / (1 + Math.exp(-s)) : Math.tanh(s); } this.a.push(x = y); });
    return x[0];
  }
  aprender(datos, lr) {
    let perdida = 0;
    for (const [x, y, clase] of datos) {
      const p = this.pasar([x, y]); perdida -= Math.log(Math.max(clase ? p : 1 - p, 1e-9));
      let d = [p - clase];                   // retropropagación: de la última capa a la primera
      for (let i = this.c.length - 1; i >= 0; i--) {
        const c = this.c[i], e = this.a[i], antes = new Float64Array(c.e);
        for (let k = 0; k < c.e; k++) for (let j = 0; j < c.n; j++) { c.gW[k * c.n + j] += e[k] * d[j]; antes[k] += c.W[k * c.n + j] * d[j]; }
        for (let j = 0; j < c.n; j++) c.gb[j] += d[j];
        d = antes.map((v, k) => v * (1 - e[k] * e[k]));
      }
    }
    this.t++;
    for (const c of this.c) for (const k of ["W", "b"]) { const P = c[k], G = c["g" + k], m = c["m" + k], v = c["v" + k];
      for (let i = 0; i < P.length; i++) { const g = G[i] / datos.length; m[i] = .9 * m[i] + .1 * g; v[i] = .999 * v[i] + .001 * g * g; P[i] -= lr * m[i] / (1 - .9 ** this.t) / (Math.sqrt(v[i] / (1 - .999 ** this.t)) + 1e-8); G[i] = 0; } }
    return perdida / datos.length;
  }
}
const L = lamina("red", "Where does it draw the boundary?");
let datos, red, perdida, semilla = 3, M;
const N = 44;
const V = lienzo(L.vista, { proporcion: 1, maximo: 460, etiqueta: "Plane with two classes of points and the zone the network assigns to each" }, (g, W, H, T) => {
  const q = W / N, claro = [mezclar(T.fondo, T.d1, .5), T.fondo, mezclar(T.fondo, T.d4, .5)];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const p = red.pasar([(i + .5) / N * 2.2 - 1.1, (j + .5) / N * 2.2 - 1.1]); g.fillStyle = p < .5 ? mezclarRGB(claro[1], T.d1, (1 - 2 * p) * .45) : mezclarRGB(claro[1], T.d4, (2 * p - 1) * .45); g.fillRect(i * q, j * q, q + 1, q + 1); }
  g.lineWidth = 1.5;
  for (const [x, y, c] of datos) { const X = (x + 1.1) / 2.2 * W, Y = (y + 1.1) / 2.2 * H; if (c) { g.fillStyle = T.d4; g.strokeStyle = T.fondo; g.beginPath(); g.moveTo(X, Y - 6); g.lineTo(X + 6, Y + 5); g.lineTo(X - 6, Y + 5); g.closePath(); g.fill(); g.stroke(); } else disco(g, X, Y, 5, T.d1, T.fondo); }
});
const mezclarRGB = mezclar;
const cual = lista("Data", [["espirales", "Two spirals"], ["anillos", "Rings"], ["ajedrez", "Board of four squares"], ["recta", "Separable with a straight line"]], () => empezar());
const neuronas = rango("Neurons per layer", { min: 1, max: 16, valor: 3 }, () => empezar());
const capas = rango("Hidden layers", { min: 0, max: 3, valor: 2, ayuda: "With zero hidden layers it can only draw a straight line." }, () => empezar());
const lr = rango("Learning rate", { min: .001, max: .1, paso: .001, valor: .02, formato: x => num(x, 3) });
function empezar(previos = 150) {
  M?.parar(); const r = azar(semilla); datos = DATOS[cual.valor](azar(1));
  red = new Red([2, ...Array(capas.valor).fill(neuronas.valor), 1], r); perdida = .693;
  for (let i = 0; i < previos; i++) perdida = red.aprender(datos, lr.valor);
  pintar();
}
function pintar() {
  const acierto = datos.filter(([x, y, c]) => (red.pasar([x, y]) > .5) === !!c).length / datos.length, n = red.c.reduce((a, c) => a + c.W.length + c.b.length, 0);
  L.leer(`After ${plural(red.t, "step", "steps")} it gets ${pct(acierto)} of the points right (loss ${num(perdida, 3)}). The network has ${plural(n, "parameter", "parameters")}. ${acierto === 1 ? "It separates them all." : red.t < 100 ? "It has only just started: press Train." : acierto < .75 ? capas.valor ? "It is struggling: let it train longer or give it more neurons." : "Without hidden layers it can only draw a straight line. Add one." : "It is on the right track."}`);
  V.pintar();
}
const entrenar = boton("Train", () => {}, true);
L.controles.append(cual.nodo, neuronas.nodo, capas.nodo, lr.nodo, fila(entrenar, boton("Start from scratch", () => empezar(0)), boton("Different initial weights", () => { semilla++; empezar(0); })));
M = motor(entrenar, ["Train", "Stop"], () => { for (let i = 0; i < 8; i++) perdida = red.aprender(datos, lr.valor); pintar(); return red.t < 6000; });
empezar();
