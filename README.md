# IA desde dentro

Un curso abierto y en español para entender la inteligencia artificial construyéndola. Son 26 módulos, desde ajustar una recta hasta un agente que usa herramientas, con el código escrito desde cero, resultados medidos y una web donde tocarlo todo.

**[Abrir la web interactiva](https://xfloki.github.io/ia-desde-dentro/)** · [Temario](#temario) · [Rutas](#por-dónde-empezar) · [Laboratorios](https://xfloki.github.io/ia-desde-dentro/laboratorios.html) · [Glosario](https://xfloki.github.io/ia-desde-dentro/glosario.html)

<img alt="Una consulta, varias claves y sus valores: la atención calcula el parecido, lo convierte en porcentajes y mezcla los valores." src="docs/animaciones/gif/atencion.gif" width="720">

## Qué tiene de particular

- **Funciona en cualquier ordenador.** Sin GPU, sin claves y sin pagar nada. Casi todo depende solo de NumPy, y casi todos los programas terminan en menos de un minuto.
- **No hay cajas negras.** El motor que entrena las redes está en [`minia/`](minia), en menos de 400 líneas. Con él se entrena un GPT que ha leído el Quijote, y ese mismo modelo reaparece en otros cinco módulos y en la web.
- **Los números son de verdad.** Las tablas salen de ejecutar los programas, también cuando el resultado es incómodo. En el módulo de RAG, por ejemplo, la búsqueda híbrida pierde.
- **Se puede tocar.** Cada módulo tiene su animación paso a paso, y hay laboratorios donde mover los controles.
- **Cada módulo cuenta dónde falla.** Es la parte que suele faltar en los tutoriales.

## Empezar

Necesitas Python 3.10 o posterior.

```bash
git clone https://github.com/xFloki/ia-desde-dentro.git
cd ia-desde-dentro
python -m venv .venv
source .venv/bin/activate        # en Windows: .venv\Scripts\activate
pip install -e .
python modulos/08-generacion/muestreo.py
```

El último comando pone a escribir al GPT del Quijote. Para ver la web en tu ordenador, ejecuta `python -m http.server -d docs` y abre `http://localhost:8000`.

## Temario

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagramas/00-mapa-del-curso-oscuro.svg">
  <img alt="Mapa de los 26 módulos en seis bloques: Fundamentos, Lenguaje, Construir con LLM, Más allá del texto, Llevarlo a producción y Fronteras." src="docs/diagramas/00-mapa-del-curso-claro.svg" width="640">
</picture>

<!-- temario -->
<!-- /temario -->

Además, hay una guía de [impacto y regulación](guias/impacto-y-regulacion.md) y un [proyecto final](guias/proyecto-final.md) que junta varios módulos.

## Por dónde empezar

| Quieres… | Módulos |
|---|---|
| Entender cómo funciona un chat | 1, 2, 4, 5, 6, 7, 8, 9 |
| Buscar en tus documentos | 5, 11, 12, 13, 14, 20 |
| Construir agentes | 8, 11, 13, 15, 16, 20, 22 |
| Generar imágenes | 1, 2, 3, 17, 18 |
| Asomarte a la investigación | 7, 10, 19, 23, 24, 26 |

Si no sabes nada, empieza por el 1 y sigue el orden. Se da por sabido algo de Python y las matemáticas de bachillerato. Cada fórmula viene explicada símbolo a símbolo.

Cada módulo tiene la misma forma: una idea con un ejemplo, una apuesta para que te mojes, cómo funciona, el código con sus resultados, dónde falla, ejercicios con pistas y las fuentes originales.

## Con un modelo de verdad

Los módulos 11, 13, 15 y 16 usan un modelo de lenguaje. Por defecto es uno **simulado**: reglas escritas a mano que siguen el guion, para que todo funcione sin red. Con `--claude` usan uno real.

```bash
pip install -e ".[llm]"
ant auth login   # o define ANTHROPIC_API_KEY. ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
python modulos/15-agentes/agente.py --claude
```

Cada ejecución cuesta dinero, normalmente unos céntimos. El modelo por defecto es `claude-opus-5-6` y se cambia con la variable `IA_MODELO`. Si un filtro de seguridad rechaza la petición, la API prueba automáticamente con otro modelo.

También puedes usar uno local y gratuito con [Ollama](https://ollama.com), que ofrece una API compatible:

```bash
export ANTHROPIC_BASE_URL=http://localhost:11434 ANTHROPIC_AUTH_TOKEN=ollama IA_MODELO=qwen3-coder
```

## Cómo está organizado

| Carpeta | Contenido |
|---|---|
| [`modulos/`](modulos) | Un directorio por módulo, con su explicación y sus programas |
| [`minia/`](minia) | El motor: tensores con gradiente, capas, optimizador y acceso a modelos |
| [`datos/`](datos) | El Quijote, los documentos de una empresa inventada, vectores y pesos |
| [`guias/`](guias) | Textos que cruzan varios módulos |
| [`docs/`](docs) | La web, generada a partir de los README |
| [`herramientas/`](herramientas) | Lo que genera la web, los diagramas y los datos |
| [`tests/`](tests) | Pruebas que comprueban lo que afirman los módulos |

## Colaborar

Una explicación que no se entiende es un error, igual que un fallo en el código. [Cuéntalo](https://github.com/xFloki/ia-desde-dentro/issues) o mira cómo [proponer un cambio](CONTRIBUTING.md).

## Licencias

El código y los textos, bajo [licencia MIT](LICENSE). El texto del Quijote es de dominio público, tomado del Proyecto Gutenberg. Los vectores de `datos/` se calcularon con [multilingual-e5-small](https://huggingface.co/intfloat/multilingual-e5-small) (MIT) y [paraphrase-multilingual-MiniLM-L12-v2](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2) (Apache 2.0). Las tipografías Gabarito, Andada Pro y Spline Sans Mono, bajo SIL OFL. Ínsula Barataria y sus empleados son inventados.
