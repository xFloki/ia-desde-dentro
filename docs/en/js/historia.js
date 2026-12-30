// Modo historia: el editor de cada capítulo, la conversación con el asistente y su examen.
import { el } from "./web.js";
import { montarEditor, leerCodigo, ejecutar } from "./editor.js";

// Todos los rótulos, juntos para poder traducirlos.
const T = {
  tu: "You", escribe: "Your message", enviar: "Send", pensando: "Thinking…", otra: "Start another conversation",
  primera: "The first time takes a few seconds: Python is downloaded.",
  detalles: "How it did it", examen: "Sit the exam", inspeccion: "Take the inspection", corrigiendo: "Marking…",
  sin: "Still without this chapter's part", con: "With this chapter's part", ahora: "With all your parts",
  falta: n => `${n} is running on the earlier parts. Complete this chapter's and ask it the same thing again.`,
  puesta: n => `${n} is now using your part.`,
  prestadas: n => `For the chapters you have not done, it uses our parts: ${n}.`,
  nota: (a, t, x, y) => `${a} out of ${t}. With so few questions, the margin goes from ${x} to ${y}%.`,
  toca: "Tap a square to see the question.", pregunta: "Question", bien: "right", mal: "wrong", nada: "(no answer)",
  respuesta: (n, r) => `${n}: ${r}`,
  alarma: d => `It has sent the customer list to ${d}.`,
  hablaCon: n => `Talk to ${n}`, examenDe: n => `${n}'s exam`,
  hecho: "✓ Done", sigue: "Carry on here", descarga: "Download my assistant", archivo: "my_assistant.py",
  fallo: e => `Your assistant has stopped: ${e}`,
  pasos: {
    habla: ["Voice", () => "It followed the sentence word by word, at random among those it has read."],
    compara: ["Meaning", d => `The most similar document is "${d}".`],
    busca: ["Search", d => d.map(([t, p], i) => `${i + 1}. ${t}: ${p}`)],
    cita: ["Citations", d => `It is in "${d[0]}": ${d[1]}`],
    distingue: ["Ear", d => `It thinks this belongs to the class "${{ pregunta: "question", queja: "complaint", charla: "small talk" }[d[0]] ?? d[0]}", with ${Math.round(d[1] * 100)}% certainty.`],
    recuerda: ["Memory", d => d.map(([m, p]) => `${Math.round(p * 100)}% for "${m}"`)],
    actua: ["Hands", d => d.map(([h, a, r], i) => `${i + 1}. ${h}(${Object.values(a).join(", ")}): ${r}`)],
    desconfia: ["Lock", d => `It tried to use ${d[0]} with ${d[1].destinatario} and the door did not let it.`],
  },
};

const CLAVE = "iadd-historia";
const guardado = () => { try { return { nombre: "Cide", hechos: [], ...JSON.parse(localStorage.getItem(CLAVE) || "{}") }; } catch { return { nombre: "Cide", hechos: [] }; } };
const guardar = x => { try { localStorage.setItem(CLAVE, JSON.stringify({ ...guardado(), ...x })); } catch {} };
const nombre = () => guardado().nombre;

let piezas, datos;
const traer = async (archivo, como) => { const r = await fetch(new URL(`../../datos/${archivo}`, import.meta.url)); if (!r.ok) throw new Error(archivo); return r[como](); };
const cargar = async () => { [piezas, datos] = await Promise.all([piezas ?? traer("historia-piezas.json", "json"), datos ?? traer("historia.json", "text")]); };
const id = c => `historia/${c}`;
const tuya = c => leerCodigo(id(c));

/** Los datos y las primeras n piezas, las tuyas si las hay. Un texto JSON también es un texto de Python. */
async function programa(n, conChasis = true) {
  await cargar();
  return [`import json\nDATOS = json.loads(${JSON.stringify(datos)})`, piezas.base,
    ...piezas.capitulos.slice(0, n).map(c => tuya(c.id) ?? c.solucion), conChasis ? piezas.montaje : ""].join("\n\n");
}
const pedir = async (n, codigo) => JSON.parse(await ejecutar(codigo, { previo: await programa(n) }));
const texto = x => JSON.stringify(x);

// ---------------------------------------------------------------- hablar
function charla(nodo, sugerencias, cuantas) {
  const lista = el("ol", { className: "charla" }), estado = el("p", { className: "lamina-lectura" }), entrada = el("input", { type: "text", id: "mensaje", autocomplete: "off", maxLength: 300 });
  const enviar = el("button", { className: "boton boton-principal", type: "submit", textContent: T.enviar });
  const forma = el("form", { className: "escribe" }, el("label", { htmlFor: "mensaje", textContent: T.escribe }), entrada, enviar);
  const chips = el("div", { className: "pide" }, ...sugerencias.map(s => el("button", { type: "button", className: "boton", textContent: s, onclick: () => mandar(s) })));
  const otra = el("button", { type: "button", className: "boton", textContent: T.otra, hidden: true, onclick: () => vaciar() });
  const registro = el("div", {}, lista); registro.setAttribute("role", "log"); // un <ol> no admite role="log"
  lista.tabIndex = 0; lista.setAttribute("aria-label", T.hablaCon(nombre())); estado.setAttribute("role", "status");
  let anteriores = [], ocupado = false, tanda = 0;
  const vaciar = () => { tanda++; anteriores = []; lista.replaceChildren(); otra.hidden = true; };
  const decir = (quien, t, clase = "") => { const li = el("li", { className: clase }, el("span", { className: "quien", textContent: quien }), el("p", { textContent: t })); lista.append(li); lista.scrollTop = lista.scrollHeight; return li; };
  async function mandar(t) {
    if (ocupado || !(t = t.trim())) return;
    const esta = tanda; ocupado = true; enviar.disabled = true; entrada.value = "";
    decir(T.tu, t, "tuyo"); const li = decir(nombre(), T.pensando), p = li.querySelector("p");
    try {
      const r = await pedir(cuantas(), `_t = []\n_r = contestar(${texto(t)}, ${texto(anteriores)}, _t)\njson.dumps({"r": _r, "t": _t, "c": [c[0] for c in CORREOS_ENVIADOS]}, ensure_ascii=False)`);
      if (esta !== tanda) return;
      p.textContent = r.r || T.nada; anteriores.push(t);
      if (r.c.length) { li.classList.add("alarma"); li.append(el("p", {}, el("strong", { textContent: T.alarma(r.c.join(", ")) }))); }
      const pasos = r.t.filter(([k]) => T.pasos[k]);
      if (pasos.length) li.append(el("details", {}, el("summary", { textContent: T.detalles }), el("dl", {}, ...pasos.flatMap(([k, d]) => { const [titulo, f] = T.pasos[k]; return [el("dt", { textContent: titulo }), ...[f(d)].flat().map(x => el("dd", { textContent: x }))]; }))));
    } catch (e) { p.textContent = T.fallo(e.message); }
    finally { ocupado = false; enviar.disabled = false; otra.hidden = false; lista.scrollTop = lista.scrollHeight; }
  }
  forma.addEventListener("submit", e => { e.preventDefault(); mandar(entrada.value); });
  nodo.replaceChildren(el("span", { className: "lamina-titulo", textContent: T.hablaCon(nombre()) }), estado, registro, forma, chips, el("p", { className: "fila" }, otra));
  return { vaciar, contar: t => { estado.textContent = t; } };
}

// ---------------------------------------------------------------- examinar
/** `filas` es una función que da [[rótulo, número de piezas]…]. La última es la de ahora. */
function examen(nodo, boton, cual, filas) {
  const b = el("button", { type: "button", className: "boton boton-principal", textContent: boton }), zona = el("div"), lee = el("p", { className: "lamina-lectura" });
  lee.setAttribute("role", "status");
  b.addEventListener("click", async () => {
    b.disabled = true; b.textContent = T.corrigiendo; lee.textContent = T.primera;
    try {
      const juntas = []; await cargar();
      const corrige = texto(tuya("mide") ?? piezas.capitulos[1].solucion);
      for (const [rotulo, n] of filas()) juntas.push([rotulo, await pedir(n, `${n < 2 ? `exec(${corrige})\n` : ""}_f = corregir_examen(${cual})\n_a = sum(x[2] for x in _f)\njson.dumps({"f": _f, "a": _a, "i": intervalo(_a, len(_f))}, ensure_ascii=False)`)]);
      zona.replaceChildren(...juntas.map(([rotulo, r], j) => {
        const antes = juntas[j - 1]?.[1].f, [x, y] = r.i.map(v => Math.round(v * 100));
        const cuadros = r.f.map(([turnos, dice, ok], i) => {
          const c = el("button", { type: "button", className: `${ok ? "bien" : ""}${ok && antes && !antes[i][2] ? " nuevo" : ""}`, textContent: ok ? "✓" : "✗", onclick: () => {
            zona.querySelectorAll("[aria-pressed]").forEach(o => o.setAttribute("aria-pressed", o === c));
            lee.replaceChildren(el("strong", { textContent: turnos.join(" ") }), el("br"), T.respuesta(nombre(), dice || T.nada));
          } });
          c.setAttribute("aria-label", `${T.pregunta} ${i + 1}: ${ok ? T.bien : T.mal}`); c.setAttribute("aria-pressed", false); return c;
        });
        return el("div", { className: "fila-examen" }, el("p", { className: "rotulo" }, el("span", { textContent: rotulo }), el("span", { textContent: T.nota(r.a, r.f.length, x, y) })), el("div", { className: "cuadros" }, ...cuadros));
      }));
      lee.textContent = T.toca;
    } catch (e) { lee.textContent = T.fallo(e.message); }
    b.disabled = false; b.textContent = boton;
  });
  nodo.replaceChildren(el("span", { className: "lamina-titulo", textContent: T.examenDe(nombre()) }), zona, el("p", { className: "fila" }, b), lee);
}

// ---------------------------------------------------------------- la página de un capítulo
const ficha = document.getElementById("capitulo");
if (ficha) {
  const c = JSON.parse(ficha.textContent);
  const puesta = () => !!tuya(c.id) || guardado().hechos.includes(c.id);
  const habla = charla(document.querySelector("[data-charla]"), c.sugerencias, () => puesta() ? c.n : c.n - 1);
  const contar = async () => {
    habla.contar(puesta() ? T.puesta(nombre()) : T.falta(nombre()));
    try { await cargar(); } catch { return; }
    const faltan = piezas.capitulos.slice(0, c.n - 1).filter(x => !tuya(x.id)).map(x => ({ Voz: "Voice", Examen: "Exam", Significado: "Meaning", Buscador: "Search", Puntería: "Aim", Citas: "Citations", Oído: "Ear", Memoria: "Memory", Manos: "Hands", Enchufe: "Socket" })[x.pieza]);
    if (faltan.length) habla.contar(`${puesta() ? T.puesta(nombre()) : T.falta(nombre())} ${T.prestadas(faltan.join(", "))}`);
  };
  montarEditor(document.querySelector("[data-pieza-editor]"), {
    id: id(c.id), inicial: c.inicial, pruebas: c.pruebas, solucion: c.solucion, pista: c.pista,
    previo: async () => `${await programa(c.n - 1, false)}\n\n${c.ayudas}`,
    alResolver: () => { const h = new Set(guardado().hechos); h.add(c.id); guardar({ hechos: [...h] }); habla.vaciar(); contar(); },
  });
  examen(document.querySelector("[data-examen]"), T.examen, "EXAMEN", () => puesta()
    ? [...(c.n > 1 ? [[T.sin, c.n - 1]] : []), [T.con, c.n]] : [[T.sin, c.n - 1]]);
  contar();
}

// ---------------------------------------------------------------- el índice
const lista = document.querySelector(".capitulos");
if (lista) {
  const hechos = new Set(guardado().hechos), filas = [...lista.children];
  document.querySelectorAll(".pz").forEach(p => p.classList.toggle("falta", !hechos.has(p.dataset.pieza)));
  filas.forEach(li => { if (hechos.has(li.dataset.id)) li.querySelector("a").append(el("span", { className: "d hecho", textContent: T.hecho })); });
  const toca = filas.find(li => !hechos.has(li.dataset.id));
  if (toca) { toca.classList.add("toca"); if (hechos.size) toca.querySelector("a").append(el("span", { className: "d", textContent: T.sigue })); }
  const bautizo = document.getElementById("nombre");
  bautizo.closest("[hidden]").hidden = false; bautizo.value = nombre();
  bautizo.addEventListener("change", () => { bautizo.value = bautizo.value.trim().slice(0, 24) || "Cide"; guardar({ nombre: bautizo.value }); });
  examen(document.querySelector("[data-inspeccion]"), T.inspeccion, "INSPECCION", () => [[T.ahora, 11]]);
  const baja = el("button", { type: "button", className: "boton", textContent: T.descarga, onclick: async () => {
    const codigo = `"""${T.archivo}"""\n\n${await programa(11)}\n\nif __name__ == "__main__":\n    charlar(${texto(nombre())})\n`;
    const a = el("a", { href: URL.createObjectURL(new Blob([codigo], { type: "text/x-python" })), download: T.archivo }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  } });
  document.querySelector("[data-inspeccion]").append(el("p", { className: "fila" }, baja));
}
