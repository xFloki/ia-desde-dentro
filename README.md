# IA desde dentro

[Read this in English](README.en.md)

Un curso abierto y en español para entender la inteligencia artificial construyéndola: 33 módulos, dieciocho proyectos para usar con tus datos y una web donde tocarlo todo. El código está escrito desde cero y los resultados, medidos.

**[Abrir la web interactiva](https://xfloki.github.io/ia-desde-dentro/)** · [Proyectos](#proyectos) · [Temario](#temario) · [Rutas](#por-dónde-empezar) · [Laboratorios](https://xfloki.github.io/ia-desde-dentro/laboratorios.html) · [Glosario](https://xfloki.github.io/ia-desde-dentro/glosario.html)

## Proyectos

Dieciocho programas completos que juntan varios módulos. Se prueban [en la web](https://xfloki.github.io/ia-desde-dentro/#proyectos), sin instalar nada y sin que tus datos salgan del navegador. La versión de Python es la que va en serio: archivos de verdad, textos largos y, si quieres, un modelo de lenguaje real.

<img alt="Los proyectos en la web: ochenta coches aprenden a dar la vuelta a un circuito, una red adivina que el dibujo es una casa antes de que esté terminado, una serpiente pasa de no saber nada a comer una y otra vez, un programa adivina que piensas en una jirafa con ocho preguntas, cuatro cifras salen poco a poco de una imagen de ruido, unos surfistas recorren una web dibujada a mano y descubren su página más importante, aunque alguien intente hacer trampa, un atardecer se queda en seis colores que nadie ha elegido, y luego en tres, diez y dieciséis, y una carta cifrada se va leyendo sola sin conocer la clave." src="docs/proyectos.gif" width="800">

<!-- proyectos -->

| Proyecto | Qué hace |
|---|---|
| [Coches que aprenden a conducir](proyectos/coche-que-aprende/README.md) | Ochenta coches que empiezan estrellándose y en unas pocas generaciones dan la vuelta solos, sin que nadie les explique nada. |
| [Dibuja y lo adivina](proyectos/adivina-mi-dibujo/README.md) | Te pide que dibujes un gato y tienes veinte segundos para que una red pequeña lo reconozca. Mira cada trazo mientras lo haces y va cambiando de opinión. |
| [La serpiente que aprende](proyectos/serpiente-que-aprende/README.md) | Una serpiente que no sabe jugar. Nadie le dice las reglas: solo recibe un premio cuando come y un castigo cuando muere. Partida a partida, rellena una tabla de 216 números, y con ella acaba jugando tan bien como una regla escrita a mano. |
| [Compone una melodía](proyectos/compone-una-melodia/README.md) | Toca cuatro notas al piano y una red pequeña sigue la canción, con sus acordes. También compone sola. Es el mismo GPT que en este curso escribe letra a letra como el Quijote, sin cambiarle una línea. |
| [Enséñale tus gestos](proyectos/ensena-tus-gestos/README.md) | Haz un gesto delante de la cámara, pulsa un botón, y en segundo y medio lo ha aprendido. Con tres gestos puedes jugar sin tocar el teclado. |
| [Inventa cifras](proyectos/inventa-cifras/README.md) | Pides un número y una red lo saca de una imagen de puro ruido. Es la idea que hay detrás de los programas que dibujan a partir de una frase, en pequeño y entera. |
| [Lee tu letra](proyectos/lee-tu-letra/README.md) | Una red pequeña que reconoce las cifras que dibujas, entrenada con el motor del curso. |
| [Cuatro en raya](proyectos/cuatro-en-raya/README.md) | Una red que ha aprendido a jugar sola, sin ver partidas humanas ni consejos de estrategia. Juega contra ella. |
| [Chat con tus documentos](proyectos/chat-con-documentos/README.md) | Preguntas a una carpeta de textos y cada respuesta trae la frase exacta que la respalda, comprobada por el programa. |
| [Tu propio GPT](proyectos/tu-propio-gpt/README.md) | Entrena un modelo de lenguaje con el texto que quieras y descubre si aprende o copia. |
| [Clasificador de mensajes](proyectos/clasificador-de-mensajes/README.md) | Reparte mensajes de clientes entre cinco equipos, explica por qué y avisa cuando duda. |
| [Adivina el idioma](proyectos/adivina-el-idioma/README.md) | Escribe una frase y adivina en qué idioma está, entre 17, mientras escribes. No sabe ni una palabra de ninguno: solo cuenta qué trozos de letras son típicos de cada uno. «th» suena a inglés, «ñ» a español y «ää» a finés. Si se equivoca, se lo enseñas y aprende al momento. |
| [Corrige mis faltas](proyectos/corrige-mis-faltas/README.md) | Escribe con faltas y las corrige mientras escribes. No sabe gramática ni tiene diccionario: ha leído el Quijote y este curso, ha contado cuántas veces sale cada palabra y sabe cómo suele equivocarse la gente. Con eso arregla «tambien», «aprobechar» y «hechar». |
| [La paleta de tu foto](proyectos/paleta-de-tu-foto/README.md) | Dale una foto y saca sus colores principales. Luego la vuelve a pintar usando solo esos. Nadie le dice qué colores buscar: agrupa los píxeles que se parecen, vuelta a vuelta, y en el laboratorio se ve cómo lo hace. |
| [Adivina tu animal](proyectos/adivina-tu-animal/README.md) | Piensa en un animal y contesta sí o no. El programa lo adivina en unas nueve preguntas, y nadie le ha dicho en qué orden hacerlas: cada vez elige la que más espera aprender. Si falla, le dices cuál era y lo aprende. |
| [La página más importante](proyectos/pagina-mas-importante/README.md) | Dale una carpeta con páginas que se enlazan entre sí, como una web, una wiki o tus apuntes, y te dice cuáles son las más importantes. No lee lo que dicen: solo mira quién enlaza a quién. Es la idea con la que empezó Google, PageRank. |
| [Descifra el mensaje](proyectos/descifra-el-mensaje/README.md) | Escribe un mensaje secreto y cífralo cambiando cada letra por otra: la a por la q, la b por la m... Hay más claves posibles que estrellas en el universo observable, y aun así este programa lo descifra en un par de segundos sin conocer la clave. Lo único que sabe de español es qué letra suele ir detrás de cuál. |
| [Agente de archivos](proyectos/agente-de-archivos/README.md) | Un agente que ordena una carpeta sin poder salir de ella, que pide permiso y que sabe deshacer lo que ha hecho. |

<!-- /proyectos -->

## Qué tiene de particular

- **Funciona en cualquier ordenador.** Sin GPU, sin claves y sin pagar nada. Casi todo depende solo de NumPy, y casi todos los programas terminan en menos de un minuto.
- **No hay cajas negras.** El motor que entrena las redes está en [`minia/`](minia), en menos de 400 líneas. Con él se entrena un GPT que ha leído el Quijote, y ese mismo modelo reaparece en otros cinco módulos y en la web.
- **Se programa en la página.** Cada módulo tiene dos ejercicios de Python que se corrigen solos en el navegador, sin instalar nada.
- **Tiene un modo historia.** En [once capítulos](historia/README.md) programas tu propio asistente, pieza a pieza. En cada uno hablas con él y le repites el mismo examen.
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

En Windows, guardar la salida en un archivo (`python programa.py > salida.txt`) funciona desde `cmd`. En PowerShell 5, ejecuta antes `[Console]::OutputEncoding = [Text.Encoding]::UTF8` en esa ventana, o las tildes y los símbolos saldrán cambiados.

El último comando pone a escribir al GPT del Quijote.

Para ver la web en tu ordenador, sin internet, haz doble clic en [`abrir.py`](abrir.py) o ejecuta `python abrir.py`. No hace falta instalar nada más que Python.

## Temario

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagramas/00-mapa-del-curso-oscuro.svg">
  <img alt="Mapa de los 33 módulos en siete bloques: Fundamentos, Lenguaje, Construir con LLM, Más allá del texto, Llevarlo a producción, Fronteras y Otros datos." src="docs/diagramas/00-mapa-del-curso-claro.svg" width="640">
</picture>

<!-- temario -->

### Fundamentos

Cómo aprende una máquina, desde una recta hasta una red con memoria.

| | Módulo | Pregunta |
|---|---|---|
| 1 | [Aprender de datos](modulos/01-aprender-de-datos/README.md) | ¿Qué significa que una máquina aprenda? |
| 2 | [Redes neuronales](modulos/02-redes-neuronales/README.md) | ¿Cómo sabe cada peso de una red hacia dónde moverse? |
| 3 | [Arquitecturas clásicas](modulos/03-arquitecturas-clasicas/README.md) | ¿Por qué una imagen y una frase piden redes distintas? |

### Lenguaje

Un modelo de lenguaje desmontado pieza a pieza, y vuelto a montar.

| | Módulo | Pregunta |
|---|---|---|
| 4 | [Tokenización](modulos/04-tokenizacion/README.md) | ¿En qué trozos lee un modelo de lenguaje, y por qué el español suele costarle más? |
| 5 | [Embeddings](modulos/05-embeddings/README.md) | ¿Cómo se convierte el significado en coordenadas? |
| 6 | [Atención](modulos/06-atencion/README.md) | ¿Cómo decide una palabra a cuáles de las demás mirar? |
| 7 | [Transformer](modulos/07-transformer/README.md) | ¿Qué hace falta para que un GPT funcione de principio a fin? |
| 8 | [Generación de texto](modulos/08-generacion/README.md) | ¿Cómo se pasa de probabilidades a una frase? |
| 9 | [Ajuste fino](modulos/09-ajuste-fino/README.md) | ¿Cómo se especializa un modelo sin entrenarlo desde cero? |
| 10 | [Arquitecturas modernas](modulos/10-arquitecturas-modernas/README.md) | ¿Qué ha cambiado desde el primer transformer? |

### Construir con LLM

De llamar a un modelo a darle documentos, herramientas y compañeros.

| | Módulo | Pregunta |
|---|---|---|
| 11 | [Prompting y salidas estructuradas](modulos/11-prompting/README.md) | ¿Cómo se consigue una respuesta que un programa pueda leer? |
| 12 | [Búsqueda vectorial](modulos/12-busqueda-vectorial/README.md) | ¿Cómo se encuentra lo parecido entre millones sin mirarlo todo? |
| 13 | [RAG](modulos/13-rag/README.md) | ¿Cómo responde un modelo con documentos que nunca ha visto? |
| 14 | [RAG avanzado](modulos/14-rag-avanzado/README.md) | ¿Qué hacer cuando la respuesta está repartida en varios sitios, o cuando el buscador trae lo que no es? |
| 15 | [Agentes](modulos/15-agentes/README.md) | ¿Qué convierte a un modelo que habla en uno que actúa? |
| 16 | [MCP y sistemas multiagente](modulos/16-mcp-y-multiagente/README.md) | ¿Cómo se conectan los modelos con herramientas y entre sí? |

### Más allá del texto

Imágenes, varios sentidos a la vez y aprender a base de recompensas.

| | Módulo | Pregunta |
|---|---|---|
| 17 | [Difusión y modelos generativos](modulos/17-difusion/README.md) | ¿Cómo sale una imagen del ruido? |
| 18 | [Modelos multimodales](modulos/18-multimodal/README.md) | ¿Cómo comparten espacio una foto y su descripción? |
| 19 | [Aprendizaje por refuerzo](modulos/19-refuerzo/README.md) | ¿Cómo se aprende sin que nadie dé la respuesta correcta? |

### Llevarlo a producción

Medirlo, abaratarlo y que no te la cuelen.

| | Módulo | Pregunta |
|---|---|---|
| 20 | [Evaluación](modulos/20-evaluacion/README.md) | ¿Cómo sabes si un cambio ha mejorado algo? |
| 21 | [Inferencia eficiente](modulos/21-inferencia/README.md) | ¿Dónde se va el tiempo al generar, y cómo se recupera? |
| 22 | [Seguridad](modulos/22-seguridad/README.md) | ¿Qué puede salir mal cuando un modelo lee texto ajeno? |

### Fronteras

Lo que más se está moviendo: razonar, mirar dentro, escuchar y crecer.

| | Módulo | Pregunta |
|---|---|---|
| 23 | [Modelos que razonan](modulos/23-razonamiento/README.md) | ¿Por qué responde mejor un modelo si le dejas pensar? |
| 24 | [Interpretabilidad](modulos/24-interpretabilidad/README.md) | ¿Qué está pasando ahí dentro? |
| 25 | [Voz y audio](modulos/25-audio/README.md) | ¿Cómo pasa una voz a ser texto? |
| 26 | [Preentrenamiento y escala](modulos/26-preentrenamiento-y-escala/README.md) | ¿De dónde sale un modelo grande? |

### Otros datos

Redes de amigos, catálogos, escenas, calendarios, hojas de cálculo y mundos que se imaginan.

| | Módulo | Pregunta |
|---|---|---|
| 27 | [Redes de grafos](modulos/27-redes-de-grafos/README.md) | ¿Cómo aprende una red de algo que no es una fila ni una rejilla, como una red de amigos o una molécula? |
| 28 | [Sistemas de recomendación](modulos/28-recomendacion/README.md) | ¿Cómo sabe una web qué película te va a gustar, si nunca has hablado con ella? |
| 29 | [Detección y segmentación](modulos/29-deteccion-y-segmentacion/README.md) | ¿Cómo pasa una red de decir «hay un gato» a señalar dónde está? |
| 30 | [Series temporales](modulos/30-series-temporales/README.md) | ¿Cuánto pan hay que hornear el sábado que viene? |
| 31 | [Árboles y datos en tablas](modulos/31-arboles-y-tablas/README.md) | ¿Qué se usa cuando los datos no son texto ni imágenes, sino una hoja de cálculo? |
| 32 | [Agrupar y reducir](modulos/32-agrupar-y-reducir/README.md) | ¿Qué se puede aprender de unos datos si nadie ha dicho qué significan? |
| 33 | [Modelos del mundo](modulos/33-modelos-del-mundo/README.md) | ¿Se puede aprender a hacer algo casi sin practicarlo? |

<!-- /temario -->

Hay también una guía de [impacto y regulación](guias/impacto-y-regulacion.md) y un [proyecto final](guias/proyecto-final.md) que junta varios módulos.

## Por dónde empezar

| Quieres… | Módulos |
|---|---|
| Entender cómo funciona un chat | 1, 2, 4, 5, 6, 7, 8, 9 |
| Buscar en tus documentos | 5, 11, 12, 13, 14, 20 |
| Construir agentes | 8, 11, 13, 15, 16, 20, 22 |
| Trabajar con imágenes | 1, 2, 3, 29, 17, 18 |
| Predecir y recomendar en una empresa | 1, 2, 5, 31, 32, 20, 28, 30 |
| Asomarte a la investigación | 7, 10, 19, 33, 23, 24, 26 |

Las rutas van a lo esencial. Si un módulo nombra algo que no conoces, al principio de cada uno pone cuáles conviene haber leído antes.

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
| [`proyectos/`](proyectos) | Dieciocho programas completos para usar con tus datos |
| [`historia/`](historia) | El modo historia: once capítulos, con sus ejercicios y sus soluciones |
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
