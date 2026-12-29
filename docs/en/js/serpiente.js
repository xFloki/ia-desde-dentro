// El juego y la tabla de proyectos/serpiente-que-aprende/serpiente.py, en JavaScript.
export const LADO = 12, GIROS = ["sigue", "izquierda", "derecha"], RUMBOS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const igual = (a, b) => a[0] === b[0] && a[1] === b[1];
export class Juego {
  constructor(azar) { this.azar = azar; const m = LADO / 2; this.cuerpo = [[m, m], [m, m + 1], [m, m + 2]]; Object.assign(this, { rumbo: 0, comidas: 0, pasos: 0, hambre: 0, vivo: true, muerte: "" }); this.ponerComida(); }
  ponerComida() { const libres = []; for (let x = 0; x < LADO; x++) for (let y = 0; y < LADO; y++) if (!this.cuerpo.some(p => igual(p, [x, y]))) libres.push([x, y]); this.comida = libres[Math.floor(this.azar() * libres.length)]; }
  choca(p) { if (p[0] < 0 || p[0] >= LADO || p[1] < 0 || p[1] >= LADO) return "pared"; return this.cuerpo.slice(0, -1).some(q => igual(q, p)) ? "cuerpo" : ""; }
  delante(giro) { const r = (this.rumbo + [0, 3, 1][giro]) % 4, [x, y] = this.cuerpo[0]; return [[x + RUMBOS[r][0], y + RUMBOS[r][1]], r]; }
  // Lo único que ve: peligro a un paso en cada dirección, y hacia dónde queda la comida. 72 estados.
  estado() {
    let peligro = 0; for (let g = 0; g < 3; g++) if (this.choca(this.delante(g)[0])) peligro |= 1 << g;
    const dx = this.comida[0] - this.cuerpo[0][0], dy = this.comida[1] - this.cuerpo[0][1], [fx, fy] = RUMBOS[this.rumbo];
    return peligro * 9 + (Math.sign(dx * fx + dy * fy) + 1) * 3 + Math.sign(-dx * fy + dy * fx) + 1;
  }
  mover(giro) {
    const [cabeza, r] = this.delante(giro); this.rumbo = r; this.pasos++; this.hambre++;
    const choque = this.choca(cabeza); if (choque || this.hambre > LADO * LADO) { this.vivo = false; this.muerte = choque || "hambre"; return -10; }
    this.cuerpo.unshift(cabeza);
    if (igual(cabeza, this.comida)) { this.comidas++; this.hambre = 0; if (this.cuerpo.length === LADO * LADO) { this.vivo = false; this.muerte = "ganó"; return 10; } this.ponerComida(); return 10; }
    this.cuerpo.pop(); return -.01;
  }
}
export class Cerebro {
  constructor(alfa = .2, gamma = .9) { this.Q = Array.from({ length: 72 }, () => [0, 0, 0]); this.alfa = alfa; this.gamma = gamma; this.partidas = 0; }
  explora() { return Math.max(.01, .5 * (1 - this.partidas / 300)); }
  elegir(s, azar, explora = 0) { if (azar() < explora) return Math.floor(azar() * 3); const q = this.Q[s], m = Math.max(...q), mejores = [0, 1, 2].filter(a => q[a] === m); return mejores[Math.floor(azar() * mejores.length)]; }
  aprender(s, a, premio, s2, fin) { const objetivo = premio + (fin ? 0 : this.gamma * Math.max(...this.Q[s2])); this.Q[s][a] += this.alfa * (objetivo - this.Q[s][a]); }
  // Una jugada con aprendizaje. Devuelve el premio.
  paso(j, azar) { const s = j.estado(), a = this.elegir(s, azar, this.explora()), premio = j.mover(a), fin = !j.vivo; this.aprender(s, a, premio, fin ? s : j.estado(), fin); if (fin) this.partidas++; return { s, a, premio }; }
}
