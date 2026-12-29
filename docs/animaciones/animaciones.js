// Punto de entrada único: registra <ia-animacion nombre="…"> y carga cada escena bajo demanda.
import { Lienzo, limitar, mezcla, tramo } from './nucleo/lienzo.js';
import { CATALOGO } from './nucleo/catalogo.js';
import { ESTILO } from './nucleo/estilo.js';

// Valores de reserva por si la página no define las variables de estilo/tokens.css.
const RESERVA = {
  claro: { fondo: '#EDF1FA', panel: '#FFFFFF', panel2: '#DCE4F4', tinta: '#16213D', suave: '#4C5876', linea: '#C3CDE2', lineaFuerte: '#76839F', acento: '#1B2E6B', acentoTinta: '#FFFFFF',
    marcador: '#FFCB1F', marcadorTinta: '#16213D', d1: '#0072DB', d2: '#6C3B9C', d3: '#976606', d4: '#931B29', d5: '#008471', bien: '#0A6B45', mal: '#B3261E' },
  oscuro: { fondo: '#1A2340', panel: '#121A33', panel2: '#26325A', tinta: '#EEF2FC', suave: '#AEBAD6', linea: '#34426B', lineaFuerte: '#7F8DB3', acento: '#C4D2FF', acentoTinta: '#121A33',
    marcador: '#FFCB1F', marcadorTinta: '#16213D', d1: '#4697F9', d2: '#B870C9', d3: '#B58116', d4: '#FB626C', d5: '#31A985', bien: '#5CC795', mal: '#FF8A80' },
};
// La figura se apoya sobre --panel, así que aquí «fondo» es esa superficie y «panel» el blanco de las fichas.
// Los datos tienen color fijo: d1 datos, d2 modelo o cómputo, d3 memoria, d4 control o decisión, d5 resultado.
const VARIABLE = { fondo: '--panel', panel: '--fondo', panel2: '--panel-2', tinta: '--tinta', suave: '--tinta-suave', linea: '--linea', lineaFuerte: '--linea-fuerte', acento: '--acento', acentoTinta: '--acento-tinta',
  marcador: '--marcador', marcadorTinta: '--marcador-tinta', d1: '--dato-1', d2: '--dato-2', d3: '--dato-3', d4: '--dato-4', d5: '--dato-5', bien: '--bien', mal: '--mal' };
const FUENTES = { texto: 'system-ui, "Segoe UI", sans-serif', titulo: 'system-ui, "Segoe UI", sans-serif', codigo: 'ui-monospace, "Cascadia Mono", Consolas, monospace' };

const h = (etiqueta, props = {}, ...hijos) => {
  const n = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(props)) k in n && k !== 'list' ? (n[k] = v) : n.setAttribute(k, v);
  n.append(...hijos);
  return n;
};
let contador = 0;

class IAAnimacion extends HTMLElement {
  static observedAttributes = ['nombre'];

  connectedCallback() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this.limpieza = new AbortController();
    // Se espera a que esté cerca de la pantalla para descargar la escena.
    this.vigia = new IntersectionObserver((e) => {
      this.visible = e.at(-1).isIntersecting;
      if (this.visible && !this.escena && !this.cargando) this.cargar();
      if (!this.visible) this.pausar?.();
    }, { rootMargin: '300px' });
    this.vigia.observe(this);
    if (this.escena) this.montar();
  }

  disconnectedCallback() {
    this.limpieza.abort();
    this.vigia.disconnect();
    this.vigiaTam?.disconnect();
    this.vigiaTema?.disconnect();
    cancelAnimationFrame(this.cuadro);
    this.reproduciendo = false;
  }

  attributeChangedCallback(_, antes, ahora) {
    if (antes && antes !== ahora && this.isConnected) { this.escena = null; this.cargar(); }
  }

  async cargar() {
    const nombre = this.getAttribute('nombre');
    this.cargando = true;
    try {
      if (!CATALOGO[nombre]) throw new Error(`No existe la animación «${nombre}».`);
      const modulo = await import(new URL(`./escenas/${nombre}.js`, import.meta.url));
      if (nombre !== this.getAttribute('nombre')) return;
      this.escena = modulo.default;
      if (this.isConnected) this.montar();
    } catch (error) {
      console.error(error);
      this.shadowRoot.replaceChildren(h('style', { textContent: ESTILO }),
        h('p', { className: 'aviso', textContent: 'No se ha podido cargar esta animación. Recarga la página para volver a intentarlo.' }));
    } finally { this.cargando = false; }
  }

  montar() {
    const e = this.escena, senal = { signal: this.limpieza.signal }, id = `ia${++contador}`;
    this.valores = Object.fromEntries((e.controles ?? []).map((c) => [c.id, c.valor]));
    this.quieto = matchMedia('(prefers-reduced-motion: reduce)');
    this.T = 1;            // Tiempo medido en pasos: 2,4 es el 40 % del tercer paso.
    this.reproduciendo = false;

    this.lienzoDom = h('canvas', { role: 'img', 'aria-label': e.descripcion });
    this.marco = h('div', { className: 'marco' }, this.lienzoDom);
    this.g = new Lienzo(this.lienzoDom);
    this.numero = h('span', { className: 'numero' });
    this.titulo = h('h3', {});
    this.texto = h('p', {});
    const explicacion = h('div', { className: 'explicacion', 'aria-live': 'polite' }, this.titulo, this.texto);

    this.bAtras = h('button', { type: 'button', textContent: 'Anterior' });
    this.bPlay = h('button', { type: 'button', className: 'segundo' });
    this.bSigue = h('button', { type: 'button', className: 'principal' });
    this.barra = h('input', { type: 'range', min: 0, step: 0.001, 'aria-label': 'Momento de la animación' });
    this.marcas = h('div', { className: 'marcas' });

    const ajustes = h('div', { className: 'ajustes' });
    for (const c of e.controles ?? []) ajustes.append(this.crearControl(c, `${id}-${c.id}`, senal));

    this.raiz = h('figure', { tabIndex: -1 },
      h('figcaption', {}, h('strong', { textContent: e.titulo }), h('span', { textContent: e.entradilla })),
      this.marco,
      h('div', { className: 'tiempo' }, this.barra, this.marcas),
      explicacion,
      h('div', { className: 'mandos' }, this.bAtras, this.bSigue, this.numero, this.bPlay),
      ...(ajustes.childElementCount ? [ajustes] : []));
    this.shadowRoot.replaceChildren(h('style', { textContent: ESTILO }), this.raiz);

    this.bAtras.addEventListener('click', () => this.anterior(), senal);
    this.bSigue.addEventListener('click', () => this.siguiente(), senal);
    this.bPlay.addEventListener('click', () => (this.reproduciendo && this.hasta === this.n ? this.pausar() : this.reproducirTodo()), senal);
    this.barra.addEventListener('input', () => { this.pausar(); this.ir(+this.barra.value); }, senal);
    this.raiz.addEventListener('keydown', (ev) => {
      if (ev.target.matches?.('input, select')) return;
      if (ev.key === 'ArrowRight') this.siguiente(); else if (ev.key === 'ArrowLeft') this.anterior(); else return;
      ev.preventDefault();
    }, senal);
    const zona = (ev) => {
      const r = this.lienzoDom.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
      return this.g.zonas.findLast((z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h);
    };
    this.lienzoDom.addEventListener('click', (ev) => { const z = zona(ev); if (z) this.cambiar(z.id, z.valor); }, senal);
    this.lienzoDom.addEventListener('pointermove', (ev) => { this.lienzoDom.style.cursor = zona(ev) ? 'pointer' : ''; }, senal);

    this.vigiaTam?.disconnect();
    this.vigiaTam = new ResizeObserver(() => this.medir());
    this.vigiaTam.observe(this.raiz);
    this.vigiaTema?.disconnect();
    this.vigiaTema = new MutationObserver(() => this.leerTema());
    this.vigiaTema.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => this.leerTema(), senal);
    document.addEventListener('cambio-tema', () => this.leerTema(), senal);
    document.fonts?.ready.then(() => this.isConnected && this.leerTema());

    this.leerTema(false);
    this.preparar();
    this.medir();
    this.dispatchEvent(new CustomEvent('lista'));
  }

  crearControl(c, id, senal) {
    const etiqueta = h('label', { htmlFor: id, textContent: c.etiqueta });
    if (c.tipo === 'opciones') {
      const s = h('select', { id }, ...c.opciones.map(([valor, texto]) => h('option', { value: valor, textContent: texto, selected: valor === c.valor })));
      s.addEventListener('change', () => this.cambiar(c.id, c.opciones[s.selectedIndex][0]), senal);
      (this.controles ??= {})[c.id] = (v) => { s.value = v; };
      return h('div', { className: 'ajuste' }, etiqueta, s);
    }
    const formato = c.formato ?? ((x) => String(x).replace('.', ','));
    const salida = h('output', { htmlFor: id, textContent: formato(c.valor) });
    const r = h('input', { type: 'range', id, min: c.min, max: c.max, step: c.paso, value: c.valor });
    r.addEventListener('input', () => this.cambiar(c.id, +r.value), senal);
    (this.controles ??= {})[c.id] = (v) => { r.value = v; salida.textContent = formato(v); };
    return h('div', { className: 'ajuste' }, etiqueta, r, salida);
  }

  cambiar(id, valor) {
    this.valores = { ...this.valores, [id]: valor };
    this.controles?.[id]?.(valor);
    this.preparar();
    this.medirPasos();
    this.ir(this.T);
  }

  preparar() {
    const e = this.escena;
    this.datos = e.preparar?.(this.valores) ?? {};
    this.pasos = typeof e.pasos === 'function' ? e.pasos(this.valores, this.datos) : e.pasos;
    this.n = this.pasos.length;
    this.T = Math.min(this.T, this.n);
    this.barra.max = this.n;
    this.marcas.replaceChildren(...this.pasos.map(() => h('i', {})));
    this.escrito = null;
  }

  leerTema(pintar = true) {
    const css = getComputedStyle(this), tema = document.documentElement.dataset.theme;
    const oscuro = tema ? tema === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const base = RESERVA[oscuro ? 'oscuro' : 'claro'];
    this.g.colores = Object.fromEntries(Object.entries(VARIABLE).map(([k, v]) => [k, css.getPropertyValue(v).trim() || base[k]]));
    this.g.oscuro = oscuro;
    this.g.fuentes = Object.fromEntries(Object.entries(FUENTES).map(([k, v]) => [k, css.getPropertyValue(`--fuente-${k}`).trim() || v]));
    for (const [k, v] of Object.entries(this.g.colores)) this.style.setProperty(`--_${k}`, v);
    if (pintar && this.pasos) this.pintar();
  }

  medir() {
    const ancho = Math.floor(this.lienzoDom.clientWidth);
    if (!ancho || !this.pasos) return;
    const alto = Math.round(this.escena.alto(ancho, this.datos));
    if (ancho !== this.g.W || alto !== this.g.H) this.g.medida(ancho, alto);
    this.medirPasos();
    this.ir(this.T);
  }

  /** En pantallas estrechas cada paso ocupa solo lo que dibuja, para que el texto no quede lejos. */
  medirPasos() {
    this.altos = null;
    if (!this.g.W || this.g.W >= 560) return;
    let max = 0;
    this.altos = this.pasos.map((_, k) => {
      for (const q of [0.25, 0.5, 0.75, 1]) { this.dibujar(k + q); max = Math.max(max, this.g.fondo + 16); }
      return this.g.H - max < 50 ? this.g.H : max;
    });
  }

  get paso() { return limitar(Math.ceil(this.T) - 1, 0, this.n - 1); }

  ir(T) {
    this.T = limitar(T, 0, this.n);
    this.barra.value = this.T;
    this.barra.setAttribute('aria-valuetext', `Paso ${this.paso + 1} de ${this.n}`);
    this.barra.style.setProperty('--p', `${(100 * this.T) / this.n}%`);
    if (this.escrito !== this.paso) {
      const p = this.pasos[this.paso];
      this.numero.textContent = `Paso ${this.paso + 1} de ${this.n}`;
      this.titulo.textContent = p.titulo;
      this.texto.textContent = p.texto.replaceAll(' %', '\u00a0%');
      this.escrito = this.paso;
    }
    const fin = this.T >= this.n;
    this.bAtras.disabled = this.T <= 1;
    this.bSigue.textContent = fin ? 'Empezar de nuevo' : 'Siguiente paso';
    this.bPlay.textContent = this.reproduciendo && this.hasta === this.n ? 'Pausar' : 'Reproducir';
    this.bPlay.hidden = this.quieto.matches;
    this.pintar();
  }

  pintar() {
    if (!this.g.W) return;
    this.dibujar(this.T);
    // El marco crece al empezar el paso que necesita más sitio.
    const a = this.altos, k = this.paso;
    this.marco.style.height = a ? `${mezcla(a[Math.max(0, k - 1)], a[k], tramo(this.T - k, 0, 0.15))}px` : '';
  }

  dibujar(T) {
    this.g.empezar();
    this.escena.dibujar(this.g, { W: this.g.W, H: this.g.H, T, f: (k) => limitar(T - k, 0, 1), v: this.valores, d: this.datos });
  }

  siguiente() {
    if (this.reproduciendo) return this.ir((this.pausar(), Math.min(this.n, Math.floor(this.T) + 1)));
    if (this.T >= this.n) this.T = 0;
    this.animar(Math.min(this.n, Math.floor(this.T + 1e-6) + 1));
  }
  anterior() { this.pausar(); this.ir(Math.max(1, Math.ceil(this.T - 1e-6) - 1)); }
  reproducirTodo() { if (this.T >= this.n) this.T = 0; this.animar(this.n); }

  animar(hasta) {
    if (this.quieto.matches) return this.ir(hasta);
    cancelAnimationFrame(this.cuadro);
    this.hasta = hasta;
    this.reproduciendo = true;
    let antes = null, espera = 0;
    const avance = (ahora) => {
      if (!this.reproduciendo) return;
      const dt = Math.min(64, ahora - (antes ?? ahora)) / 1000;
      antes = ahora;
      if (espera > 0) espera -= dt;
      else {
        const i = Math.floor(this.T + 1e-6), sig = this.T + dt / (this.pasos[Math.min(i, this.n - 1)].dur ?? 2.5);
        if (sig >= i + 1) {
          // Al encadenar pasos se deja tiempo para leer el texto (unas 3 palabras por segundo).
          this.T = i + 1;
          espera = Math.max(1.2, this.pasos[i].texto.split(' ').length / 3 - (this.pasos[i].dur ?? 2.5));
        } else this.T = sig;
        if (this.T >= hasta) { this.reproduciendo = false; this.ir(hasta); return; }
        this.ir(this.T);
      }
      this.cuadro = requestAnimationFrame(avance);
    };
    this.ir(this.T);
    this.cuadro = requestAnimationFrame(avance);
  }

  pausar() {
    if (!this.reproduciendo) return;
    this.reproduciendo = false;
    cancelAnimationFrame(this.cuadro);
    this.ir(this.T);
  }
}

if (!customElements.get('ia-animacion')) customElements.define('ia-animacion', IAAnimacion);
export { CATALOGO, IAAnimacion };
