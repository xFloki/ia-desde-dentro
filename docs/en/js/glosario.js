// Filtra el glosario ya escrito en el HTML. Ignora tildes y mayúsculas; sin JS se ve entero.
const plano = s => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const entradas = [...document.querySelectorAll(".glosario dl > div")].map(nodo => ({ nodo, termino: plano(nodo.querySelector("dt").textContent), todo: plano(nodo.textContent) }));
const caja = document.getElementById("buscar"), aviso = document.getElementById("cuantos");
caja.closest("label").hidden = false;
caja.addEventListener("input", () => {
  const q = plano(caja.value.trim());
  let n = 0;
  for (const e of entradas) { e.nodo.hidden = !(q.length < 3 ? e.termino.includes(q) : e.todo.includes(q)); if (!e.nodo.hidden) n++; }
  document.querySelectorAll(".letra-glosario").forEach(s => s.hidden = !s.querySelector("dl > div:not([hidden])"));
  aviso.textContent = !q ? "" : n === 0 ? `Ningún término contiene «${caja.value.trim()}». Prueba con menos letras o con su nombre en inglés.` : n === 1 ? "1 término" : `${n} términos`;
});
