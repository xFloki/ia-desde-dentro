// El BPE del módulo 4, con las fusiones aprendidas del Quijote.
import { lamina, rango, el, boton, fila, num, miles, plural } from "./base.js";
const L = lamina("tokenizador", "How many pieces does it cut your sentence into?");
const pares = await fetch(new URL("../../datos/bpe.json", import.meta.url)).then(r => r.json());
const orden = new Map(pares.map(([a, b], i) => [a * 4096 + b, i]));
const bytes = Array.from({ length: 256 }, (_, i) => [i]); pares.forEach(([a, b]) => bytes.push([...bytes[a], ...bytes[b]]));
const codifica = new TextEncoder(), alnum = c => /[\p{L}\p{N}]/u.test(c), espacio = c => /\s/.test(c);
function palabras(texto) {
  const salida = []; let actual = "";
  for (const c of texto) if (espacio(c) || (actual && alnum(c) !== alnum([...actual].at(-1)) && actual !== " ")) { salida.push(actual); actual = c; } else actual += c;
  return [...salida, actual].filter(Boolean);
}
function codificar(texto, limite) {
  const salida = [];
  for (const p of palabras(texto)) {
    let ids = [...codifica.encode(p)];
    while (ids.length > 1) {
      let mejor = limite;
      for (let i = 0; i + 1 < ids.length; i++) { const o = orden.get(ids[i] * 4096 + ids[i + 1]); if (o < mejor) mejor = o; }
      if (mejor === limite) break;
      const [a, b] = pares[mejor], n = [];
      for (let i = 0; i < ids.length; i++) if (ids[i] === a && ids[i + 1] === b) { n.push(256 + mejor); i++; } else n.push(ids[i]);
      ids = n;
    }
    salida.push(...ids);
  }
  return salida;
}
const ver = id => { const b = bytes[id]; try { return new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(b)); } catch { return null; } };
const zona = el("div", { className: "fichas" }); L.vista.append(zona);
const texto = el("textarea", { rows: 3, value: "En un lugar de la Mancha vivía un hidalgo", spellcheck: false });
texto.addEventListener("input", pintar);
const fusiones = rango("Learned merges", { min: 0, max: pares.length, paso: 10, valor: pares.length, ayuda: "With zero, every byte is a token. Commercial models use between 30,000 and 250,000." }, pintar);
function pintar() {
  const t = texto.value.slice(0, 1200), ids = codificar(t, fusiones.valor), b = codifica.encode(t).length;
  zona.replaceChildren(...ids.map((id, i) => {
    const v = ver(id), n = el("span", { className: `ficha-token t${i % 2}${v === null ? " roto" : ""}` }, el("b", { textContent: v === null ? "byte" : v.replace(/ /g, "␣").replace(/\n/g, "⏎") }), el("small", { textContent: id }));
    if (v === null) n.title = "One piece of a letter that takes up several bytes"; return n;
  }));
  if (!ids.length) return L.leer("Type something to see its tokens.");
  const letras = [...t].length;
  L.leer(`${plural(letras, "letter", "letters")}, ${plural(b, "byte", "bytes")} and ${plural(ids.length, "token", "tokens")}: ${num(letras / ids.length, 1)} letters per token. ${fusiones.valor ? `The last active merge is "${(ver(255 + fusiones.valor) ?? "…").replace(/ /g, "␣")}".` : "Without merges, one token per byte."}`);
}
const ejemplos = [["English", "In a village of La Mancha there lived a gentleman"], ["Code", "def f(x):\n    return x ** 2"], ["Japanese", "騎士は宿屋に着いた"], ["Emoji", "Molinos 👍 gigantes 😱"], ["Don Quixote (Spanish)", "En un lugar de la Mancha vivía un hidalgo"]];
L.controles.append(Object.assign(el("label", { className: "control ancho-total" }, "Your text", texto)), fusiones.nodo, fila(...ejemplos.map(([n, t]) => boton(n, () => { texto.value = t; pintar(); }))));
pintar();
