// Descifra el mensaje: lo mismo que proyectos/descifra-el-mensaje/cifra.py, para el navegador.
export const LETRAS = "abcdefghijklmnñopqrstuvwxyz", SIMBOLOS = LETRAS + " ";

export function azar(semilla) { // mulberry32, igual que en Python
  let s = semilla >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function normalizar(texto) {
  const t = texto.toLowerCase().replaceAll("ñ", "\0").normalize("NFD").replace(/\p{Mn}/gu, "").replaceAll("\0", "ñ");
  return [...t].map(c => (LETRAS.includes(c) ? c : " ")).join("").split(" ").filter(Boolean).join(" ");
}

export class Modelo {
  constructor(cuentas) {
    this.log = cuentas.map(fila => { const s = fila.reduce((a, b) => a + b, 0) + fila.length; return fila.map(v => Math.log((v + 1) / s)); });
    const total = cuentas.map(f => f.reduce((a, b) => a + b, 0));
    this.orden = [...LETRAS].sort((a, b) => total[SIMBOLOS.indexOf(b)] - total[SIMBOLOS.indexOf(a)] || (a < b ? -1 : 1));
    this.idx = new Map([...SIMBOLOS].map((c, i) => [c, i]));
  }
  nota(texto) {
    const t = " " + texto + " "; let s = 0;
    for (let i = 0; i < t.length - 1; i++) s += this.log[this.idx.get(t[i])][this.idx.get(t[i + 1])];
    return s;
  }
}

export function cifrar(texto, semilla = 7) {
  const rnd = azar(semilla), mezcla = [...LETRAS];
  for (let i = mezcla.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [mezcla[i], mezcla[j]] = [mezcla[j], mezcla[i]]; }
  const clave = Object.fromEntries([...LETRAS].map((c, i) => [c, mezcla[i]]));
  return [aplicar(normalizar(texto), clave), clave];
}
export const aplicar = (cifrado, clave) => [...cifrado].map(c => clave[c] ?? c).join("");

export function porFrecuencia(cifrado, modelo) {
  const cuenta = Object.fromEntries([...LETRAS].map(c => [c, 0]));
  for (const c of cifrado) if (c in cuenta) cuenta[c]++;
  const orden = [...LETRAS].sort((a, b) => cuenta[b] - cuenta[a] || (a < b ? -1 : 1));
  return Object.fromEntries(orden.map((c, i) => [c, modelo.orden[i]]));
}

// Metropolis: intercambia dos letras de la clave; se queda el cambio si suena más a español, y a veces aunque no.
// Cada `cada` pasos entrega { paso, clave, nota, mejor, mejorNota }. Al terminar devuelve la mejor clave.
export function* descifrar(cifrado, modelo, pasos = 20000, semilla = 1, cada = 0) {
  const rnd = azar(semilla), usadas = [...new Set(cifrado)].filter(c => c !== " ").sort();
  let clave = porFrecuencia(cifrado, modelo), nota = modelo.nota(aplicar(cifrado, clave)), mejor = { ...clave }, mejorNota = nota;
  for (let paso = 1; paso <= pasos; paso++) {
    const a = usadas[Math.floor(rnd() * usadas.length)], b = LETRAS[Math.floor(rnd() * LETRAS.length)];
    if (a !== b) {
      const nueva = { ...clave }; [nueva[a], nueva[b]] = [clave[b], clave[a]];
      const n = modelo.nota(aplicar(cifrado, nueva));
      if (n >= nota || rnd() < Math.exp(n - nota)) { clave = nueva; nota = n; if (nota > mejorNota) { mejor = { ...clave }; mejorNota = nota; } }
    }
    if (cada && paso % cada === 0) yield { paso, clave, nota, mejor, mejorNota };
  }
  return mejor;
}

export function aciertos(texto, intento) {
  let bien = 0, n = 0;
  for (let i = 0; i < texto.length; i++) if (texto[i] !== " ") { n++; if (texto[i] === intento[i]) bien++; }
  return bien / Math.max(1, n);
}
