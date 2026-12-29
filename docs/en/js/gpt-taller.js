// Entrena fuera del hilo de la página, para que no se congele. Cuenta cómo va cada segundo.
import { GPT, contar } from "./gpt-que-aprende.js";
let modelo, datos, examen, enMarcha = false, gastado = 0, frase = "", temperatura = .7, corpus = "";
const TOPE = 300; // segundos
const muestra = n => frase + [...modelo.escribir(frase || "\n", n, temperatura)].join("");
function copiado(t) { // el trozo más largo que está tal cual en tu texto
  let mejor = ""; for (let i = 0; i < t.length; i++) while (i + mejor.length < t.length && corpus.includes(t.slice(i, i + mejor.length + 1))) mejor = t.slice(i, i + mejor.length + 1);
  return mejor.trim();
}
function contarComoVa(extra = {}) { const texto = muestra(170); postMessage({ tipo: "va", paso: modelo.paso, segundos: gastado, sorpresa: modelo.examinar(examen, 4), texto, copiado: copiado(texto.slice(frase.length)), ...extra }); }
function tanda() {
  if (!enMarcha) return;
  const t = performance.now(); while (performance.now() - t < 1200) modelo.aprender(datos, 5e-3 * Math.max(.15, 1 - gastado / TOPE - (performance.now() - t) / 1e3 / TOPE));
  gastado += (performance.now() - t) / 1000;
  if (gastado >= TOPE) enMarcha = false;
  contarComoVa({ fin: !enMarcha }); setTimeout(tanda);
}
onmessage = ({ data: m }) => {
  if ("frase" in m) frase = m.frase; if ("temperatura" in m) temperatura = m.temperatura;
  if (m.tipo === "empezar") {
    const n = new Map(); for (const c of m.texto) n.set(c, (n.get(c) ?? 0) + 1);
    const letras = [...n].filter(([, k]) => k >= Math.min(10, m.texto.length / 2000)).map(([c]) => c).sort(); // las rarezas ocupan sitio y no da tiempo a aprenderlas
    modelo = new GPT(letras, { d: 48, capas: 2, T: 48, B: 8 });
    const limpio = [...m.texto].filter(c => modelo.codigo.has(c)).join(""), ids = modelo.codificar(limpio), corte = Math.max(200, Math.floor(ids.length * .06));
    // El examen sale de seis sitios repartidos: si el final fuera distinto, engañaría.
    const si = [], no = [], bloque = Math.floor(ids.length / 6), parte = Math.floor(corte / 6) + 80; for (let b = 0; b < 6; b++) { const i = b * bloque, f = b === 5 ? ids.length : i + bloque; si.push(...ids.subarray(i, f - parte)); no.push(...ids.subarray(f - parte, f)); }
    datos = Uint16Array.from(si); examen = Uint16Array.from(no); corpus = limpio;
    postMessage({ tipo: "listo", letras: letras.length, pesos: modelo.pesos, uno: contar(datos, examen, letras.length, 1), dos: contar(datos, examen, letras.length, 2) });
    contarComoVa(); enMarcha = true; setTimeout(tanda);
  } else if (m.tipo === "parar") enMarcha = false;
  else if (m.tipo === "seguir") { if (!enMarcha && gastado < TOPE) { enMarcha = true; tanda(); } }
  else if (m.tipo === "escribir" && modelo) contarComoVa({ suelta: true });
};
postMessage({ tipo: "vivo" });
