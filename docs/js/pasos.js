// Paso a paso reutilizable: pasos(figura, [{titulo, texto, …}], paso => pintar)
export function pasos(figura, lista, pintar) {
  const [a, s] = ["[data-anterior]", "[data-siguiente]"].map(q => figura.querySelector(q));
  const texto = figura.querySelector(".pasos-texto"), cuenta = figura.querySelector(".cuenta");
  let i = 0;
  const ir = n => {
    i = n; const p = lista[i];
    pintar(p, i);
    const t = document.createElement("strong"); t.textContent = p.titulo;
    texto.replaceChildren(t, p.texto);
    cuenta.textContent = `Paso ${i + 1} de ${lista.length}`;
    a.disabled = i === 0;
    s.textContent = i === lista.length - 1 ? "Volver al principio" : "Siguiente";
  };
  a.addEventListener("click", () => { ir(i - 1); if (a.disabled) s.focus(); });
  s.addEventListener("click", () => ir((i + 1) % lista.length));
  ir(0);
}
