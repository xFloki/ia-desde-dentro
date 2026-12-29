// Hoja interna de <ia-animacion>. Los valores de botones y controles siguen a estilo/componentes.css.
export const ESTILO = `
:host { display: block; margin: 2.5rem 0; color: var(--_tinta); font-family: var(--fuente-texto, Georgia, serif); }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
figure { margin: 0; padding: clamp(1rem, 2.6vw, 2rem); background: var(--_fondo); border-radius: var(--radio, 6px); }
figcaption { display: grid; gap: .25rem; margin-bottom: 1.1rem; }
figcaption strong { font: 600 1.25rem/1.25 var(--fuente-titulo, system-ui, sans-serif); }
figcaption span { color: var(--_suave); font-size: 1rem; line-height: 1.45; max-width: 38em; }
.marco { overflow: hidden; }
canvas { display: block; width: 100%; touch-action: manipulation; }
input[type=range] { appearance: none; -webkit-appearance: none; background: none; height: 2.75rem; width: 100%; margin: 0; cursor: pointer; display: block; }
input::-webkit-slider-runnable-track { height: 6px; border-radius: 3px; background: var(--_lineaFuerte); }
input::-moz-range-track { height: 6px; border-radius: 3px; background: var(--_lineaFuerte); }
input::-webkit-slider-thumb { -webkit-appearance: none; width: 26px; height: 26px; margin-top: -10px; border-radius: 50%; background: var(--_acento); border: 3px solid var(--_fondo); box-shadow: 0 0 0 2px var(--_acento); position: relative; z-index: 1; }
input::-moz-range-thumb { width: 20px; height: 20px; border-radius: 50%; background: var(--_acento); border: 3px solid var(--_fondo); box-shadow: 0 0 0 2px var(--_acento); }
.tiempo { position: relative; margin: .5rem 0 .4rem; }
.tiempo input::-webkit-slider-runnable-track { background: linear-gradient(90deg, var(--_acento) var(--p), var(--_linea) var(--p)); }
.tiempo input::-moz-range-track { background: linear-gradient(90deg, var(--_acento) var(--p), var(--_linea) var(--p)); }
.marcas { position: absolute; inset: calc(1.375rem - 4px) 0 auto; display: flex; pointer-events: none; }
.marcas i { flex: 1; height: 8px; border-right: 3px solid var(--_fondo); }
.marcas i:last-child { border: 0; }
.explicacion { min-height: 7.6em; }
h3 { margin: 0; font: 600 1.15rem/1.3 var(--fuente-titulo, system-ui, sans-serif); }
.explicacion p { margin: .35rem 0 0; font-size: 1.0625rem; line-height: 1.55; max-width: 36em; }
.mandos { display: flex; flex-wrap: wrap; align-items: center; gap: .6rem; margin-top: 1rem; }
.numero { color: var(--_suave); font: 500 1rem/1 var(--fuente-titulo, system-ui, sans-serif); margin-left: .4rem; font-variant-numeric: tabular-nums; }
button { min-height: 2.75rem; padding: .4rem 1.05rem; font: 600 1rem/1.2 var(--fuente-titulo, system-ui, sans-serif); color: var(--_tinta); background: var(--_panel); border: 2px solid var(--_lineaFuerte); border-radius: var(--radio, 6px); cursor: pointer; }
button:hover { border-color: var(--_tinta); }
button:active { transform: translateY(1px); }
button:disabled { opacity: .45; cursor: not-allowed; }
.principal { background: var(--_acento); color: var(--_acentoTinta); border-color: var(--_acento); min-width: 10.6em; }
.segundo { margin-left: auto; }
.ajustes { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); gap: .9rem 2rem; margin-top: 1.3rem; padding-top: 1rem; border-top: 1px solid var(--_lineaFuerte); align-items: start; }
.ajuste { display: grid; grid-template-columns: 1fr auto; gap: .1rem 1rem; font: 500 1rem/1.3 var(--fuente-titulo, system-ui, sans-serif); min-width: 0; }
.ajuste output { grid-area: 1 / 2; font: 500 .95rem/1.3 var(--fuente-codigo, monospace); font-variant-numeric: tabular-nums; }
.ajuste input, .ajuste select { grid-column: 1 / -1; }
select { width: 100%; max-width: 24rem; min-height: 2.75rem; margin-top: .3rem; font: 400 1.0625rem/1.4 var(--fuente-texto, Georgia, serif); color: var(--_tinta); background: var(--_panel); border: 2px solid var(--_lineaFuerte); border-radius: var(--radio, 6px); padding: .45rem .7rem; }
:focus-visible { outline: 3px solid var(--_acento); outline-offset: 3px; }
.aviso { padding: 1rem; background: var(--panel, #edf1fa); }
@media (max-width: 520px) { .explicacion { min-height: 12em; } .principal { flex: 1 0 auto; min-width: calc(100% - 7.6rem); white-space: nowrap; } .numero { margin: 0; } }
`;
