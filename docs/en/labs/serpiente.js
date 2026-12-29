// Una serpiente que aprende a jugar con una tabla de 216 números: se ve la partida, la tabla y lo que come.
import { lamina, segmentos, rango, boton, fila, lienzo, azar, el, num, leyenda, motor } from "./base.js";
import { Juego, Cerebro, LADO, GIROS } from "../js/serpiente.js";
const L = lamina("serpiente", "Watch it learn to play");
const VELOCIDADES = [1, 4, 40, 400], REGLA = 20.7, VE = ["Ahead", "Left", "Right"];
let a = azar(3), cerebro = new Cerebro(), juego = new Juego(a), comidas = [], ultimo = null, aprende = true;
const V = lienzo(L.vista, { proporcion: innerWidth < 350 ? 2 : innerWidth < 640 ? 1.75 : .5, maximo: 900, etiqueta: "The board, the three numbers in the table for the current situation and the meals in each game" }, (g, W, H, T) => {
  const alto = innerWidth < 640, l = alto ? W * .9 : H * .94, c = l / LADO, x0 = alto ? (W - l) / 2 : 4, y0 = alto ? 4 : (H - l) / 2;
  g.fillStyle = T.panel2; g.fillRect(x0, y0, l, l); g.strokeStyle = T.fuerte; g.lineWidth = 2; g.strokeRect(x0, y0, l, l);
  const caja = (p, color, r = .12) => { g.fillStyle = color; g.beginPath(); g.roundRect(x0 + p[0] * c + c * r, y0 + p[1] * c + c * r, c * (1 - 2 * r), c * (1 - 2 * r), c * .2); g.fill(); };
  caja(juego.comida, T.d2, .2); juego.cuerpo.slice(1).forEach(p => caja(p, T.tinta)); caja(juego.cuerpo[0], T.marcador, .04);
  // A la derecha (o debajo): los tres números para la situación de ahora, y las comidas por partida.
  const bx = alto ? 8 : l + 40, by = alto ? l + 32 : 18, bw = W - bx - 8, bh = alto ? H - by - 8 : H - 30;
  g.font = "600 15px Gabarito, sans-serif"; g.textAlign = "left"; g.fillStyle = T.tinta; g.fillText("What the table says now", bx, by);
  const q = cerebro.Q[juego.vivo ? juego.estado() : ultimo?.s ?? 0], m = Math.max(10, ...q.map(Math.abs)), cero = bx + 92 + (bw - 92) / 2, mitad = (bw - 92) / 2 - 44, mejor = q.indexOf(Math.max(...q)), fila = 30;
  g.strokeStyle = T.linea; g.beginPath(); g.moveTo(cero, by + 10); g.lineTo(cero, by + 14 + 3 * fila); g.stroke();
  q.forEach((v, i) => { const y = by + 14 + i * fila, elegido = i === mejor && q[i] !== 0; g.fillStyle = T.suave; g.textAlign = "left"; g.fillText(GIROS[i], bx, y + 18);
    g.fillStyle = elegido ? T.marcador : v < 0 ? T.d3 : T.tinta; const w = v / m * mitad; g.fillRect(Math.min(cero, cero + w), y + 4, Math.abs(w), fila - 10);
    g.fillStyle = T.tinta; g.textAlign = v < 0 ? "right" : "left"; g.fillText(num(v, 1), cero + w + (v < 0 ? -6 : 6), y + 19); });
  const gy = by + 30 + 3 * fila + 30, gh = bh - (gy - by) - (alto ? 6 : 24); if (gh < 40) return;
  g.fillStyle = T.tinta; g.textAlign = "left"; g.fillText(`Meals in each game (${comidas.length} played)`, bx, gy - 10);
  const n = Math.max(50, comidas.length), tope = Math.max(30, ...comidas), px = i => bx + 6 + i / n * (bw - 12), py = v => gy + gh - v / tope * gh;
  g.strokeStyle = T.linea; g.strokeRect(bx, gy, bw, gh); g.setLineDash([6, 5]); g.strokeStyle = T.d3; g.beginPath(); g.moveTo(bx, py(REGLA)); g.lineTo(bx + bw, py(REGLA)); g.stroke(); g.setLineDash([]);
  g.fillStyle = T.fuerte; const paso = Math.max(1, Math.floor(comidas.length / 600)); for (let i = 0; i < comidas.length; i += paso) g.fillRect(px(i), py(comidas[i]) - 1, 2, 2);
  const media = comidas.map((_, i) => { const t = comidas.slice(Math.max(0, i - 49), i + 1); return t.reduce((s, v) => s + v, 0) / t.length; });
  g.strokeStyle = T.marcador; g.lineWidth = 3; g.beginPath(); media.forEach((v, i) => g.lineTo(px(i), py(v))); g.stroke();
  g.textAlign = "right"; const ancho = g.measureText("the handwritten rule").width; g.fillStyle = T.panel; g.fillRect(bx + bw - 10 - ancho, py(REGLA) - 22, ancho + 8, 18); g.fillStyle = T.suave; g.fillText("the handwritten rule", bx + bw - 6, py(REGLA) - 8);
});
L.vista.append(leyenda([["marcador", "The head, what it will do and the average of the last 50 games"], ["2", "The food"], ["3", "What the handwritten rule eats"]]));

const premio = segmentos("What you reward", [["comer", "Eating"], ["vivir", "Just staying alive"]], "comer", () => cero());
const rapidez = rango("Speed", { min: 0, max: 3, valor: 1, formato: i => ["Step by step", "To watch", "Fast", "Without watching"][i] }, () => {});
// Un paso: elige, se mueve, corrige un número de la tabla. Si premias seguir viva, comer no da nada.
function paso() {
  if (!juego.vivo) { comidas.push(juego.comidas); juego = new Juego(a); }
  const s = juego.estado(), explora = aprende ? cerebro.explora() : 0, azarAhora = a() < explora, giro = azarAhora ? Math.floor(a() * 3) : cerebro.elegir(s, a);
  let r = juego.mover(giro); if (premio.valor === "vivir") r = juego.vivo ? .1 : -10;
  if (aprende) { const fin = !juego.vivo; cerebro.aprender(s, giro, r, fin ? s : juego.estado(), fin); if (fin) cerebro.partidas++; }
  ultimo = { s, a: giro, azar: azarAhora, r };
}
const marcha = boton("Learn", null, true), corre = motor(marcha, ["Learn", "Stop"], () => { aprende = true; for (let i = 0; i < VELOCIDADES[rapidez.valor]; i++) paso(); pintar(); }, 0);
const mira = boton("Play without learning", () => { corre.parar(); aprende = false; juego = new Juego(a); ultimo = null; const tic = () => { if (aprende || !juego.vivo) return pintar(); paso(); pintar(); setTimeout(tic, 70); }; tic(); });
const uno = boton("One step", () => { corre.parar(); aprende = true; paso(); pintar(); });
function cero() { corre.parar(); a = azar(3); cerebro = new Cerebro(); juego = new Juego(a); comidas = []; ultimo = null; aprende = true; pintar(); }
L.controles.append(el("div", { className: "ancho-total" }, premio.nodo), rapidez.nodo, fila(marcha, uno, mira, boton("Start from scratch", cero)));

function pintar() {
  V.pintar();
  const ult = comidas.slice(-50), media = ult.length ? ult.reduce((s, v) => s + v, 0) / ult.length : 0, s = juego.vivo ? juego.estado() : ultimo?.s ?? 0;
  const peligro = VE.filter((_, i) => Math.floor(s / 9) >> i & 1), dir = s % 9, delante = ["behind", "level with it", "delante"][Math.floor(dir / 3)], lado = ["to the left", "", "to the right"][dir % 3];
  const ve = `Now it sees: ${peligro.length ? "danger " + peligro.join(" and ").toLowerCase() : "no danger"}, and the food ${delante}${lado ? " and " + lado : ""}.`;
  if (!comidas.length && !ultimo) return L.leer("The table has 216 numbers, all zero: it knows nothing. Press \"Learn\" and watch how the bars change.");
  const que = !aprende ? "It plays with what it knows, without trying anything at random." : ultimo?.azar ? "It chose this step at random, to discover." : `It tries things at random ${num(cerebro.explora() * 100, 0)} steps out of every 100.`;
  const cuanto = comidas.length < 5 ? "" : premio.valor === "vivir" ? ` It eats ${num(media, 1)} on average, and only in passing. Eating gives it nothing: it learns not to crash, but it cannot see its hunger, so it cannot learn to avoid it. The reward says what you want, not how.` : ` It has eaten ${num(media, 1)} on average over the last ${ult.length}${media >= REGLA - 1 ? `: it already plays as well as the handwritten rule, which eats ${num(REGLA, 1)}, or better. From here on it goes up and down.` : `; the handwritten rule eats ${num(REGLA, 1)}.`}`;
  L.leer(`Game ${comidas.length + 1}. ${ve} ${que}${cuanto}`);
}
pintar();
