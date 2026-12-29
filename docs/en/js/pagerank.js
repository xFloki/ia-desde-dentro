// PageRank: lo mismo que proyectos/pagina-mas-importante/pagerank.py, para el navegador.
// grafo: Map de cada página al conjunto de páginas a las que enlaza.
export const SALTO = 0.15;

export function pagerank(nodos, grafo, salto = SALTO, confianza = null, tolerancia = 1e-10, maximo = 1000) {
  const n = nodos.length, destino = new Set(confianza ?? nodos);
  const aSaltar = new Map(nodos.map(x => [x, destino.has(x) ? 1 / destino.size : 0]));
  let p = new Map(nodos.map(x => [x, 1 / n])), vuelta = 0;
  while (vuelta < maximo) {
    vuelta++;
    let sinSalida = 0;
    for (const x of nodos) if (!grafo.get(x).size) sinSalida += p.get(x);
    const nuevo = new Map(nodos.map(x => [x, (salto + (1 - salto) * sinSalida) * aSaltar.get(x)]));
    for (const x of nodos) { const sale = grafo.get(x); for (const y of sale) nuevo.set(y, nuevo.get(y) + (1 - salto) * p.get(x) / sale.size); }
    let cambio = 0;
    for (const x of nodos) cambio += Math.abs(nuevo.get(x) - p.get(x));
    p = nuevo;
    if (cambio < tolerancia) break;
  }
  return { p, vueltas: vuelta };
}

export function entrantes(nodos, grafo) {
  const c = new Map(nodos.map(x => [x, 0]));
  for (const x of nodos) for (const y of grafo.get(x)) c.set(y, c.get(y) + 1);
  return c;
}
