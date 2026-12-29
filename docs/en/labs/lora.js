// LoRA: el GPT del Quijote con y sin un adaptador de recetas, escribiendo a la vez.
import { lamina, rango, boton, fila, el, azar, num, miles, quieto } from "./base.js";
import { abrirGPT, softmax } from "../js/leer-gpt.js";
import { ajustar as recortar, sortear } from "./barras.js";
const L = lamina("lora", "Teach it to cook by touching 5% of the model");
const [solo, cocinero] = await Promise.all([abrirGPT("gpt"), abrirGPT("gpt")]), adaptador = await cocinero.cargarAdaptador("lora-recetas");
const total = 356256, PROPIOS = adaptador.ficha.parametros, LARGO = 140;
const inicio = el("input", { type: "text", value: "Corta ", maxLength: 40, className: "entrada-lora", autocomplete: "off" });
const columna = t => { const p = el("p", { className: "papel-gpt" }), r = el("p", { className: "rotulo" }); return [el("div", {}, r, p), r, p]; };
const [c1, r1, p1] = columna(), [c2, r2, p2] = columna();
L.vista.append(el("label", { className: "control" }, "Start the sentence (in Spanish)", inicio), el("div", { className: "dos" }, c1, c2), el("p", { className: "cuentas-lora", textContent: `The adapter changes ${miles(PROPIOS)} numbers out of ${miles(total)}: ${num(PROPIOS / total * 100, 0)}%. It takes up 72 KB, and the model, in 8 bits, 357.` }));
const fuerza = rango("Strength of the adapter", { min: 0, max: 2, paso: .1, valor: 1, formato: x => num(x, 1), ayuda: "0 is the original model. 1, just as it was trained." }, () => { cocinero.ajustar(adaptador, fuerza.valor); escribir(); });
let tirada = 1, id = 0;
L.controles.append(fuerza.nodo, fila(boton("Write again", () => { tirada++; escribir(); }, true)));
cocinero.ajustar(adaptador, fuerza.valor);
const elegir = (m, t, r) => sortear(recortar(softmax(Array.from(m.lectura(t).logits, v => v / .6)).map((v, j) => [m.letra(j), v]).sort((a, b) => b[1] - a[1]), { temperatura: 1 }), r);
function escribir() {
  cancelAnimationFrame(id); r1.textContent = "Without the adapter: Don Quixote"; r2.textContent = `With the recipe adapter, strength ${num(fuerza.valor, 1)}`;
  const ra = azar(tirada), rb = azar(tirada); let a = inicio.value || " ", b = a; p1.textContent = a; p2.textContent = b;
  const paso = () => { for (let k = 0; k < 3 && a.length < LARGO; k++) { a += elegir(solo, a, ra); b += elegir(cocinero, b, rb); } p1.textContent = a; p2.textContent = b; if (a.length < LARGO) id = requestAnimationFrame(paso); else acabar(b); };
  if (quieto()) { while (a.length < LARGO) { a += elegir(solo, a, ra); b += elegir(cocinero, b, rb); } p1.textContent = a; p2.textContent = b; return acabar(b); }
  L.leer("Writing both at once, with the same luck…"); id = requestAnimationFrame(paso);
}
function acabar(b) {
  const cocina = (b.match(/\b(sal|aceite|agua|huevos?|fuego|tomates?|patatas?|ajo|cebolla|horno|minutos|mezcla|masa|cuece|tritura|añade|hierve|sartén|harina|leche|azúcar)\b/gi) ?? []).length;
  L.leer(!fuerza.valor ? "At strength 0 the two are the same model: they write exactly the same thing." : `The one with the adapter has written ${cocina} cooking ${cocina === 1 ? "word" : "words"}. It learned from nine short recipes. The price: it writes Don Quixote much worse than before, and in the text you can see what it half memorised.${fuerza.valor > 1.4 ? " At this strength it starts to break." : ""}`);
}
inicio.addEventListener("change", escribir);
escribir();
