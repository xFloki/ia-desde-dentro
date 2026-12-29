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
    this.capa = h('div', { className: 'capa' });
    this.globo = h('div', { className: 'globo', hidden: true });
    this.marco = h('div', { className: 'marco' }, this.lienzoDom, this.capa, this.globo);
    this.g = new Lienzo(this.lienzoDom);
    this.numero = h('span', { className: 'numero' });
    this.titulo = h('h3', {});
    this.texto = h('p', {});
    this.pista = h('p', { className: 'pista', hidden: true });
    const explicacion = h('div', { className: 'explicacion', 'aria-live': 'polite' }, this.titulo, this.texto, this.pista);

    this.bAtras = h('button', { type: 'button', textContent: 'Anterior' });
    this.bPlay = h('button', { type: 'button', className: 'segundo' });
    this.bSigue = h('button', { type: 'button', className: 'principal' });
    this.barra = h('input', { type: 'range', min: 0, step: 0.001, 'aria-label': 'Momento de la animación' });
    this.marcas = h('div', { className: 'marcas' });

    const ajustes = h('div', { className: 'ajustes' });
    for (const c of e.controles ?? []) if (c.tipo !== 'libre') ajustes.append(this.crearControl(c, `${id}-${c.id}`, senal));

    this.raiz = h('figure', { tabIndex: -1 },
      h('figcaption', {}, h('strong', { textContent: e.titulo }), h('span', { textContent: e.entradilla })),
      this.marco,
      h('div', { className: 'tiempo' }, this.barra, this.marcas),
      explicacion,
      h('div', { className: 'mandos' }, this.bAtras, this.bSigue, this.numero, this.bPlay),
      ...(ajustes.childElementCount ? [ajustes] : []), ...this.crearReto(senal));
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
    this.escucharCapa(senal);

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

  cambiar(id, valor, arrastrando = false) {
    if (!arrastrando) this.fundir();
    this.valores = { ...this.valores, [id]: valor };
    this.controles?.[id]?.(valor);
    this.recalcular(arrastrando);
  }

  recalcular(arrastrando = false) {
    this.preparar();
    if (!arrastrando) this.medir();
    this.ir(this.T);
    this.mirarReto();
  }

  /** El dibujo anterior se desvanece sobre el nuevo, para que se vea qué ha cambiado. */
  fundir() {
    if (this.quieto.matches || !this.g.W || !this.visible) return;
    this.previa?.remove();
    const p = this.previa = h('canvas', { className: 'previa', width: this.lienzoDom.width, height: this.lienzoDom.height });
    p.style.cssText = `width:${this.g.W}px;height:${this.g.H}px`;
    p.getContext('2d').drawImage(this.lienzoDom, 0, 0);
    this.capa.before(p);
    p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' }).finished.then(() => p.remove(), () => p.remove());
  }

  // ---- Reto: algo que conseguir tocando la animación. La escena dice cuándo está logrado y da una solución.
  crearReto(senal) {
    const reto = this.escena.reto;
    this.bVolver = h('button', { type: 'button', textContent: 'Restablecer', hidden: true });
    this.bVolver.addEventListener('click', () => { this.pausar(); this.raiz.focus({ preventScroll: true }); this.poner(Object.fromEntries(this.escena.controles.map((c) => [c.id, c.valor]))); }, senal);
    this.retoDom = null;
    if (!reto) return (this.escena.controles ?? []).some((c) => c.tipo === 'libre') ? [h('div', { className: 'reto' }, this.bVolver)] : [];
    this.retoTexto = h('p', { 'aria-live': 'polite' });
    this.bVer = h('button', { type: 'button', textContent: 'Ver una solución' });
    this.bVer.addEventListener('click', () => { this.pausar(); this.poner({ ...this.valores, ...reto.solucion }, true); if (reto.paso) this.ir(reto.paso); }, senal);
    this.retoDom = h('div', { className: 'reto' }, this.retoTexto, h('div', {}, this.bVer, this.bVolver));
    this.escribirReto(false);
    return [this.retoDom];
  }
  escribirReto(logrado) {
    this.logrado = logrado;
    const r = this.escena.reto;
    this.retoTexto.replaceChildren(h('strong', { textContent: logrado ? 'Conseguido.' : 'Reto.' }), h('mark', { textContent: logrado ? r.bien : r.texto }));
    this.bVer.hidden = logrado;
    this.retoDom.classList.remove('logrado');
    if (logrado) { this.retoDom.offsetWidth; this.retoDom.classList.add('logrado'); }
  }
  mirarReto() {
    this.bVolver.hidden = !(this.escena.controles ?? []).some((c) => JSON.stringify(c.valor) !== JSON.stringify(this.valores[c.id]));
    if (!this.retoDom) return;
    const ya = !!this.escena.reto.logrado(this.valores, this.datos);
    // Una vez conseguido se queda así hasta restablecer, aunque se siga probando.
    if (ya && !this.logrado) this.escribirReto(true); else if (this.logrado && this.bVolver.hidden) this.escribirReto(false);
  }
  poner(valores) {
    this.fundir();
    this.valores = valores;
    for (const [k, x] of Object.entries(valores)) this.controles?.[k]?.(x);
    this.recalcular();
  }

  // ---- Manipulación directa: zonas y asas son botones transparentes encima del lienzo, así funcionan con ratón, dedo y teclado.
  capas() {
    const poner = (lista, clase, piezas) => {
      const vistos = new Set();
      lista.forEach((d, i) => {
        let b = piezas[i];
        if (!b) { b = piezas[i] = h('button', { type: 'button' }); this.capa.append(b); }
        b.dato = d; b.hidden = false;
        const nombre = d.etiqueta ?? d.nota ?? '', cls = clase === 'asa' ? `asa ${d.eje ?? ''}` : d.id ? 'zona' : 'zona nota';
        if (b.className !== cls) b.className = cls;
        if (b.getAttribute('aria-label') !== nombre) b.setAttribute('aria-label', nombre);
        if (d.puesto !== undefined) b.setAttribute('aria-pressed', !!d.puesto); else b.removeAttribute('aria-pressed');
        b.style.cssText = clase === 'asa' ? `left:${d.x}px;top:${d.y}px;--r:${d.r}px` : `left:${d.x}px;top:${d.y}px;width:${d.w}px;height:${d.h}px;${d.redonda ? 'border-radius:50%;' : ''}${d.pintar ? 'touch-action:none' : ''}`;
        // Un solo tabulador por grupo de zonas; dentro se va con las flechas.
        const grupo = clase === 'asa' ? `${i}` : d.id;
        b.tabIndex = vistos.has(grupo) ? -1 : 0; vistos.add(grupo);
      });
      for (let i = lista.length; i < piezas.length; i++) if (!piezas[i].hidden) { piezas[i].hidden = true; piezas[i].dato = null; }
    };
    const hay = !this.reproduciendo;
    poner(hay ? this.g.zonas : [], 'zona', this.pzZonas ??= []);
    poner(hay ? this.g.asas : [], 'asa', this.pzAsas ??= []);
    if (!hay) this.globo.hidden = true;
  }

  escucharCapa(senal) {
    this.pzZonas = []; this.pzAsas = [];
    const capa = this.capa, on = (t, f) => capa.addEventListener(t, f, senal);
    const usar = (d, poner = !d.puesto) => { if (d.id) this.cambiar(d.id, typeof d.valor === 'function' ? d.valor(this.valores[d.id], poner) : d.valor, !!d.pintar); };
    const mover = (d, x, y) => {
      const v = d.mover(limitar(x, 0, this.g.W), limitar(y, 0, this.g.H));
      if (v !== undefined && JSON.stringify(v) !== JSON.stringify(this.valores[d.id])) this.cambiar(d.id, v, true);
    };
    const pos = (ev) => { const r = this.lienzoDom.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    let agarre = null;
    on('pointerdown', (ev) => {
      const b = ev.target.closest('button'), d = b?.dato;
      if (!d || ev.button) return;
      this.pausar();
      if (d.mover) { const [x, y] = pos(ev); agarre = { b, dx: d.x - x, dy: d.y - y }; b.setPointerCapture(ev.pointerId); }
      else if (d.pintar) { agarre = { pone: !d.puesto, hechas: new Set() }; capa.setPointerCapture(ev.pointerId); this.pintarZona(agarre, d, usar); }
    });
    on('pointermove', (ev) => {
      if (!agarre) return;
      const [x, y] = pos(ev);
      if (agarre.b) { agarre.x = x + agarre.dx; agarre.y = y + agarre.dy; agarre.cuadro ??= requestAnimationFrame(() => { if (!agarre) return; agarre.cuadro = null; if (agarre.b.dato) mover(agarre.b.dato, agarre.x, agarre.y); }); }
      else { const d = this.g.zonas.find((z) => z.pintar && x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h); if (d) this.pintarZona(agarre, d, usar); }
    });
    const soltar = () => {
      if (!agarre) return;
      if (agarre.cuadro) { cancelAnimationFrame(agarre.cuadro); if (agarre.b.dato) mover(agarre.b.dato, agarre.x, agarre.y); }
      agarre = null; this.recalcular();
    };
    on('pointerup', soltar); on('pointercancel', soltar);
    on('click', (ev) => {
      const d = ev.target.closest('button')?.dato;
      if (!d || d.mover || (d.pintar && ev.detail > 0)) return;
      this.pausar(); usar(d); this.mostrarNota(ev.target.closest('button'));
    });
    on('keydown', (ev) => {
      const b = ev.target, d = b.dato, dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[ev.key];
      if (!d || !dir) return;
      ev.preventDefault(); ev.stopPropagation();
      if (d.mover) { const k = d.paso * (ev.shiftKey ? 4 : 1); mover(d, d.x + dir[0] * k, d.y + dir[1] * k); return this.recalcular(); }
      const cx = d.x + d.w / 2, cy = d.y + d.h / 2;
      let mejor = null, m = Infinity;
      for (const o of this.pzZonas) if (o.dato && o !== b && o.dato.id === d.id) {
        const x = o.dato.x + o.dato.w / 2 - cx, y = o.dato.y + o.dato.h / 2 - cy, a = x * dir[0] + y * dir[1], l = Math.abs(x * dir[1]) + Math.abs(y * dir[0]);
        if (a > 1 && a + 3 * l < m) { m = a + 3 * l; mejor = o; }
      }
      mejor?.focus();
    });
    const ver = (ev) => this.mostrarNota(ev.target.closest('button')), quitar = () => { this.globo.hidden = true; };
    on('pointerover', ver); on('focusin', ver); on('pointerleave', quitar); on('focusout', quitar);
  }
  pintarZona(agarre, d, usar) { const k = `${d.x},${d.y}`; if (agarre.hechas.has(k)) return; agarre.hechas.add(k); if (d.puesto !== agarre.pone) usar(d, agarre.pone); }

  /** Globo con la nota de una zona, siempre dentro del marco. */
  mostrarNota(b) {
    const d = b?.dato;
    this.globo.hidden = !d?.nota;
    if (!d?.nota) return;
    this.globo.textContent = d.nota;
    const w = this.globo.offsetWidth, alto = this.globo.offsetHeight, arriba = d.y - alto - 8;
    this.globo.style.translate = `${limitar(d.x + (d.w ?? 0) / 2 - w / 2, 0, Math.max(0, this.g.W - w))}px ${arriba >= 0 ? arriba : Math.min(d.y + (d.h ?? 0) + 8, this.marco.clientHeight - alto)}px`;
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
    const sitio = Math.floor(this.barra.parentNode.clientWidth);
    if (!sitio || !this.pasos) return;
    // Las escenas tienen dos disposiciones: estrecha (menos de 560) y ancha. Entre 560 y 690 la ancha no cabe bien, así que se centra la estrecha.
    const ancho = sitio >= 560 && sitio < 690 ? 559 : sitio;
    this.marco.style.maxWidth = `${ancho}px`;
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
      this.pista.hidden = !p.pista; this.pista.textContent = p.pista ?? '';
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
    this.capas();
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
