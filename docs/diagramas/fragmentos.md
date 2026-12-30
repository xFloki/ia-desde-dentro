# Fragmentos para los README

Pega cada bloque tal cual. Las rutas son relativas al README de cada módulo.

## 00 · Mapa del curso

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagramas/00-mapa-del-curso-oscuro.svg">
  <img alt="Mapa de los 33 módulos en siete bloques: Fundamentos, Lenguaje, Construir con LLM, Más allá del texto, Llevarlo a producción, Fronteras y Otros datos." src="docs/diagramas/00-mapa-del-curso-claro.svg" width="640">
</picture>
```

## 01-aprender-de-datos · El bucle de aprendizaje

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/01-bucle-de-aprendizaje-oscuro.svg">
  <img alt="Los datos entran en el modelo, que predice. La pérdida compara la predicción con el valor real, el gradiente indica cómo corregir y la actualización cambia los pesos del modelo. El ciclo se repite." src="../../docs/diagramas/01-bucle-de-aprendizaje-claro.svg" width="640">
</picture>
```

## 01-aprender-de-datos · Subajuste y sobreajuste

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/01-sobreajuste-oscuro.svg">
  <img alt="Curvas esquemáticas de error según la complejidad del modelo. El error de entrenamiento baja siempre; el de validación baja y luego vuelve a subir. El punto más bajo de validación es el mejor equilibrio." src="../../docs/diagramas/01-sobreajuste-claro.svg" width="640">
</picture>
```

## 01-aprender-de-datos · Boosting: corregir lo que falta

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/01-boosting-oscuro.svg">
  <img alt="Para predecir el valor 10, el primer árbol aporta 7 y faltan 3; el segundo aporta 2 y falta 1; el tercero aporta 0,7 y falta 0,3. La predicción es la suma: 9,7." src="../../docs/diagramas/01-boosting-claro.svg" width="640">
</picture>
```

## 02-redes-neuronales · Retropropagación paso a paso

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/02-retropropagacion-oscuro.svg">
  <img alt="Grafo de cálculo con w=0,5, x=2 y b=1. Hacia delante: el producto da 1, la suma 2 y la pérdida (s−5)² da 9. Hacia atrás: el gradiente de s es −6, el de b −6, el de w −12 y el de x −3." src="../../docs/diagramas/02-retropropagacion-claro.svg" width="640">
</picture>
```

## 02-redes-neuronales · Perceptrón multicapa

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/02-perceptron-multicapa-oscuro.svg">
  <img alt="Red con dos entradas, dos capas ocultas de cuatro neuronas y una salida. Cada neurona se conecta con todas las de la capa siguiente. El número de neuronas es solo un ejemplo." src="../../docs/diagramas/02-perceptron-multicapa-claro.svg" width="640">
</picture>
```

## 03-arquitecturas-clasicas · Red convolucional

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/03-red-convolucional-oscuro.svg">
  <img alt="Una imagen pasa por una convolución que produce mapas de rasgos, un agrupamiento que los reduce y una capa densa que da la clase. El filtro mira una ventana de tres por tres píxeles." src="../../docs/diagramas/03-red-convolucional-claro.svg" width="640">
</picture>
```

## 03-arquitecturas-clasicas · Red recurrente, desplegada en el tiempo

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/03-red-recurrente-oscuro.svg">
  <img alt="Las palabras el, gato y duerme entran una a una en la misma celda. Cada celda recibe además el estado oculto anterior y produce el siguiente estado y una salida." src="../../docs/diagramas/03-red-recurrente-claro.svg" width="640">
</picture>
```

## 03-arquitecturas-clasicas · Una puerta decide qué recordar

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/03-puerta-recurrente-oscuro.svg">
  <img alt="En una GRU, la puerta z, entre 0 y 1, pondera el estado anterior por uno menos z y el estado candidato por z. La suma es el nuevo estado. Si z es 0, la memoria pasa intacta." src="../../docs/diagramas/03-puerta-recurrente-claro.svg" width="640">
</picture>
```

## 03-arquitecturas-clasicas · Autoencoder

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/03-autoencoder-oscuro.svg">
  <img alt="La entrada de ocho valores pasa por un codificador hasta un código de dos valores y un decodificador la reconstruye. La pérdida compara la reconstrucción con la entrada." src="../../docs/diagramas/03-autoencoder-claro.svg" width="640">
</picture>
```

## 04-tokenizacion · BPE: unir el par más frecuente

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/04-fusiones-bpe-oscuro.svg">
  <img alt="Ejemplo con el texto casa cama capa. Primero se une c con a, que aparece tres veces, y sale ca. Después se une a con el espacio, que aparece dos veces. El vocabulario crece con cada fusión." src="../../docs/diagramas/04-fusiones-bpe-claro.svg" width="640">
</picture>
```

## 05-embeddings · De texto a embeddings

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/05-de-texto-a-vectores-oscuro.svg">
  <img alt="Un corpus se convierte en una tabla de coocurrencias, se pondera con PPMI, se comprime con SVD y se obtiene un vector por palabra que se compara con la similitud coseno." src="../../docs/diagramas/05-de-texto-a-vectores-claro.svg" width="640">
</picture>
```

## 05-embeddings · Similitud coseno

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/05-similitud-coseno-oscuro.svg">
  <img alt="Vectores en dos dimensiones. Gato y perro forman un ángulo pequeño y su coseno es alto; gato y tren forman un ángulo grande y su coseno es bajo. Es un ejemplo ilustrativo." src="../../docs/diagramas/05-similitud-coseno-claro.svg" width="640">
</picture>
```

## 06-atencion · Atención: consulta, clave y valor

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/06-atencion-qkv-oscuro.svg">
  <img alt="Los tokens X se proyectan en consultas Q, claves K y valores V. Q por K traspuesta se divide entre la raíz de d, se aplica la máscara causal y softmax para obtener los pesos, que multiplican a V y dan la salida." src="../../docs/diagramas/06-atencion-qkv-claro.svg" width="640">
</picture>
```

## 06-atencion · La máscara causal

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/06-mascara-causal-oscuro.svg">
  <img alt="Matriz de pesos de atención para el gato negro duerme. Las celdas por encima de la diagonal están tapadas. Cada fila suma uno. Los pesos son un ejemplo." src="../../docs/diagramas/06-mascara-causal-claro.svg" width="640">
</picture>
```

## 07-transformer · Un GPT por dentro

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/07-transformer-oscuro.svg">
  <img alt="De abajo arriba: tokens, embedding con posición, N bloques con normalización, atención con máscara causal, suma residual, normalización, red densa y suma residual; al final, normalización, capa lineal y softmax que dan la probabilidad del siguiente token." src="../../docs/diagramas/07-transformer-claro.svg" width="640">
</picture>
```

## 08-generacion · Del modelo a la siguiente palabra

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/08-muestreo-oscuro.svg">
  <img alt="Tres pasos: las probabilidades del modelo; con temperatura 0,7 se concentran en las opciones altas; con top-k igual a 3 se descartan las demás y se reparte de nuevo la probabilidad. Al final se sortea una palabra." src="../../docs/diagramas/08-muestreo-claro.svg" width="640">
</picture>
```

## 08-generacion · Generar es repetir

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/08-bucle-autorregresivo-oscuro.svg">
  <img alt="El contexto entra en el modelo, que da probabilidades. Se elige un token, se añade al contexto y se repite hasta que sale el token de fin o se alcanza el límite." src="../../docs/diagramas/08-bucle-autorregresivo-claro.svg" width="640">
</picture>
```

## 09-ajuste-fino · LoRA: ajustar sin tocar el modelo

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/09-lora-oscuro.svg">
  <img alt="La entrada x pasa por la matriz congelada W y, en paralelo, por dos matrices pequeñas A y B entrenables de rango r. Las dos salidas se suman. Con d igual a 4096 y r igual a 8, W tiene 16,8 millones de números y A más B 65.536." src="../../docs/diagramas/09-lora-claro.svg" width="640">
</picture>
```

## 09-ajuste-fino · DPO: aprender de preferencias

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/09-dpo-oscuro.svg">
  <img alt="Cada ejemplo tiene una pregunta, una respuesta preferida y otra rechazada. El modelo que se entrena y una copia congelada de referencia puntúan ambas, y la pérdida DPO actualiza solo el modelo entrenado." src="../../docs/diagramas/09-dpo-claro.svg" width="640">
</picture>
```

## 10-arquitecturas-modernas · Mezcla de expertos (MoE)

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/10-mezcla-de-expertos-oscuro.svg">
  <img alt="Un token entra en un enrutador que elige dos de cuatro expertos, con pesos 0,7 y 0,3. La salida es la suma ponderada de los dos; el resto no se calcula." src="../../docs/diagramas/10-mezcla-de-expertos-claro.svg" width="640">
</picture>
```

## 10-arquitecturas-modernas · Compartir claves y valores

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/10-atencion-agrupada-oscuro.svg">
  <img alt="Comparación con ocho cabezas de consulta. En la atención multicabeza hay ocho pares K y V; en la agrupada, GQA, dos; en la de una sola consulta, MQA, uno. La caché ocupa 8, 2 y 1 partes respectivamente." src="../../docs/diagramas/10-atencion-agrupada-claro.svg" width="640">
</picture>
```

## 11-prompting · Salida estructurada con reintento

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/11-validar-y-reintentar-oscuro.svg">
  <img alt="La plantilla con los datos va al LLM. Un validador comprueba la respuesta con un esquema. Si es válida, sale el JSON; si no, el mensaje de error vuelve al LLM; tras varios intentos se usa un plan B." src="../../docs/diagramas/11-validar-y-reintentar-claro.svg" width="640">
</picture>
```

## 11-prompting · Decodificación restringida

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/11-decodificacion-restringida-oscuro.svg">
  <img alt="Tras escribir la clave edad en un JSON, el modelo propone treinta, 30, comillas y 3. La gramática solo permite números: las demás opciones quedan a cero y la probabilidad se reparte entre 30 y 3." src="../../docs/diagramas/11-decodificacion-restringida-claro.svg" width="640">
</picture>
```

## 12-busqueda-vectorial · HNSW: autopistas y calles

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/12-hnsw-oscuro.svg">
  <img alt="Tres capas de un grafo. La búsqueda entra por la capa superior, que tiene pocos nodos, avanza hacia el más cercano a la consulta, baja de capa y repite hasta encontrar el vecino en la capa cero, que tiene todos." src="../../docs/diagramas/12-hnsw-claro.svg" width="640">
</picture>
```

## 12-busqueda-vectorial · IVF: buscar solo en los barrios cercanos

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/12-ivf-oscuro.svg">
  <img alt="Seis grupos de puntos, cada uno con su centroide. La consulta compara primero con los centroides y busca solo en las dos celdas más cercanas; las otras cuatro no se miran." src="../../docs/diagramas/12-ivf-claro.svg" width="640">
</picture>
```

## 13-rag · RAG de principio a fin

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/13-rag-oscuro.svg">
  <img alt="Preparación: los documentos se trocean, se convierten en vectores y se guardan en un índice. Consulta: la pregunta se busca en el índice, los mejores trozos se añaden al prompt y el LLM responde citando las fuentes." src="../../docs/diagramas/13-rag-claro.svg" width="640">
</picture>
```

## 13-rag · Fusionar dos buscadores con RRF

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/13-fusion-rrf-oscuro.svg">
  <img alt="BM25 ordena A, B, C, D y la búsqueda vectorial C, A, E, B. Cada documento suma uno entre sesenta más su puesto en cada lista. El orden final es A, C, B, E, D." src="../../docs/diagramas/13-fusion-rrf-claro.svg" width="640">
</picture>
```

## 14-rag-avanzado · Las piezas del RAG avanzado

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/14-rag-avanzado-oscuro.svg">
  <img alt="La pregunta se reescribe o se expande con HyDE, se busca con palabras y vectores, se reordena, se diversifica con MMR y se genera la respuesta. Si falta información, se vuelve a buscar." src="../../docs/diagramas/14-rag-avanzado-claro.svg" width="640">
</picture>
```

## 14-rag-avanzado · Un trozo suelto pierde el hilo

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/14-contexto-en-trozos-oscuro.svg">
  <img alt="El trozo dice que los ingresos crecieron un 3 por ciento, sin decir de quién. Al añadir que es del informe de Acme del segundo trimestre, la búsqueda ya puede encontrarlo." src="../../docs/diagramas/14-contexto-en-trozos-claro.svg" width="640">
</picture>
```

## 14-rag-avanzado · Preguntas de varios saltos

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/14-multisalto-oscuro.svg">
  <img alt="La respuesta no está en un solo texto. Hay que seguir tres relaciones de un grafo: Frankenstein fue escrita por Mary Shelley, que nació en Londres, que está en Inglaterra." src="../../docs/diagramas/14-multisalto-claro.svg" width="640">
</picture>
```

## 14-rag-avanzado · Primero rápido, después fino

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/14-reordenar-oscuro.svg">
  <img alt="De un millón de trozos, una búsqueda vectorial rápida deja cien. Un modelo de reordenación, más lento, lee cada uno junto a la pregunta y deja cinco para el prompt." src="../../docs/diagramas/14-reordenar-claro.svg" width="640">
</picture>
```

## 14-rag-avanzado · MaxSim: comparar palabra a palabra

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/14-maxsim-oscuro.svg">
  <img alt="Tabla de parecidos entre las palabras precio, billete, tren y las palabras coste, del, pasaje, ferroviario. El máximo de cada fila es 0,8, 0,9 y 0,7, y la puntuación del trozo es su suma: 2,4. Valores de ejemplo." src="../../docs/diagramas/14-maxsim-claro.svg" width="640">
</picture>
```

## 15-agentes · El bucle de un agente

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/15-bucle-de-agente-oscuro.svg">
  <img alt="El objetivo entra en el contexto. El LLM decide entre usar una herramienta o responder. Si pide una herramienta, el programa valida la llamada, la ejecuta y añade el resultado o el error al contexto. Hay un límite de pasos." src="../../docs/diagramas/15-bucle-de-agente-claro.svg" width="640">
</picture>
```

## 15-agentes · Compactar el contexto

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/15-compactar-contexto-oscuro.svg">
  <img alt="Antes, la ventana de contexto está casi llena de instrucciones, pasos antiguos y pasos recientes. Después, los pasos antiguos se sustituyen por un resumen corto y queda espacio libre." src="../../docs/diagramas/15-compactar-contexto-claro.svg" width="640">
</picture>
```

## 15-agentes · Habilidades en tres niveles

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/15-habilidades-oscuro.svg">
  <img alt="Nivel 1: el nombre y la descripción de cada habilidad están siempre en el contexto. Nivel 2: las instrucciones se leen si la tarea encaja. Nivel 3: los archivos y scripts se abren solo cuando hacen falta." src="../../docs/diagramas/15-habilidades-claro.svg" width="640">
</picture>
```

## 16-mcp-y-multiagente · MCP: un enchufe común para herramientas

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/16-mcp-arquitectura-oscuro.svg">
  <img alt="Una aplicación anfitriona contiene el LLM y dos clientes MCP. Un cliente habla por stdio con un servidor local de archivos y otro por Streamable HTTP con un servidor remoto. Cada servidor ofrece herramientas, recursos y prompts." src="../../docs/diagramas/16-mcp-arquitectura-claro.svg" width="640">
</picture>
```

## 16-mcp-y-multiagente · Una llamada MCP, mensaje a mensaje

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/16-mcp-llamada-oscuro.svg">
  <img alt="Secuencia entre cliente y servidor: server/discover, opcional; tools/list, que devuelve la lista de herramientas; y tools/call, que devuelve el resultado. Cada petición lleva su versión del protocolo y las capacidades del cliente." src="../../docs/diagramas/16-mcp-llamada-claro.svg" width="640">
</picture>
```

## 16-mcp-y-multiagente · Orquestador y trabajadores

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/16-orquestador-oscuro.svg">
  <img alt="El orquestador divide la tarea en tres partes y las asigna a tres trabajadores que trabajan en paralelo, cada uno con su contexto. Después una síntesis reúne sus resultados en la respuesta." src="../../docs/diagramas/16-orquestador-claro.svg" width="640">
</picture>
```

## 17-difusion · Difusión: aprender a quitar ruido

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/17-difusion-oscuro.svg">
  <img alt="Cuatro paneles de puntos: una espiral nítida que se va cubriendo de ruido hasta ser una nube sin forma. Hacia la derecha se añade ruido; hacia la izquierda el modelo lo quita paso a paso para crear datos nuevos." src="../../docs/diagramas/17-difusion-claro.svg" width="640">
</picture>
```

## 17-difusion · VAE: un código del que se puede sortear

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/17-vae-oscuro.svg">
  <img alt="La imagen pasa por el codificador, que da una media y una desviación. Se sortea un código z con ruido, y el decodificador reconstruye. La pérdida suma el error de reconstrucción y la divergencia KL." src="../../docs/diagramas/17-vae-claro.svg" width="640">
</picture>
```

## 17-difusion · GAN: falsificador contra detective

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/17-gan-oscuro.svg">
  <img alt="El generador convierte ruido en muestras falsas. El discriminador recibe muestras reales y falsas y decide cuál es cuál. Su señal corrige a los dos: al discriminador para acertar y al generador para engañarlo." src="../../docs/diagramas/17-gan-claro.svg" width="640">
</picture>
```

## 17-difusion · Flow matching: ir en línea recta

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/17-flow-matching-oscuro.svg">
  <img alt="A la izquierda, puntos de ruido; a la derecha, puntos de datos en un círculo. Cada pareja se une con una recta y el modelo aprende la velocidad en cada punto del camino. Para generar se sigue esa velocidad en unos pocos pasos." src="../../docs/diagramas/17-flow-matching-claro.svg" width="640">
</picture>
```

## 18-multimodal · CLIP: imágenes y textos en el mismo espacio

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/18-clip-oscuro.svg">
  <img alt="Cuatro imágenes y cuatro textos pasan por codificadores separados. Una matriz compara todos con todos: el entrenamiento sube los valores de la diagonal, que son las parejas correctas, y baja el resto." src="../../docs/diagramas/18-clip-claro.svg" width="640">
</picture>
```

## 18-multimodal · Clasificar sin haber entrenado las clases

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/18-zero-shot-oscuro.svg">
  <img alt="Una imagen de un perro se codifica y se compara con tres frases: una foto de un gato, de un perro y de un coche. La similitud mayor es la de perro y esa es la clase elegida. Valores de ejemplo." src="../../docs/diagramas/18-zero-shot-claro.svg" width="640">
</picture>
```

## 18-multimodal · Cómo ve una imagen un LLM

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/18-imagen-en-un-llm-oscuro.svg">
  <img alt="Una imagen se corta en nueve parches. Un codificador visual y una proyección los convierten en tokens que se colocan junto a los tokens de la pregunta. El LLM lee la secuencia completa y responde." src="../../docs/diagramas/18-imagen-en-un-llm-claro.svg" width="640">
</picture>
```

## 19-refuerzo · Aprendizaje por refuerzo

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/19-bucle-de-refuerzo-oscuro.svg">
  <img alt="El agente observa un estado y elige una acción. El entorno devuelve el nuevo estado y una recompensa, y el agente ajusta su política para conseguir más recompensa a largo plazo." src="../../docs/diagramas/19-bucle-de-refuerzo-claro.svg" width="640">
</picture>
```

## 19-refuerzo · La recompensa se propaga hacia atrás

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/19-valores-en-laberinto-oscuro.svg">
  <img alt="Laberinto de cuatro filas por cinco columnas con muros. El valor de cada casilla es 0,9 elevado a los pasos que la separan de la casilla vecina a la meta, y la flecha indica la mejor acción." src="../../docs/diagramas/19-valores-en-laberinto-claro.svg" width="640">
</picture>
```

## 20-evaluacion · Un 80 % no siempre dice lo mismo

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/20-intervalos-oscuro.svg">
  <img alt="Intervalos de confianza del 95 por ciento (Wilson) para una tasa de acierto del 80 por ciento con 20, 100 y 1000 ejemplos. Cuantos más ejemplos, más estrecho es el intervalo." src="../../docs/diagramas/20-intervalos-claro.svg" width="640">
</picture>
```

## 20-evaluacion · Un juez LLM, preguntado dos veces

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/20-juez-llm-oscuro.svg">
  <img alt="Dos respuestas A y B se presentan al juez en los dos órdenes. Si gana la misma en ambos, el veredicto vale; si cambia, se cuenta como empate." src="../../docs/diagramas/20-juez-llm-claro.svg" width="640">
</picture>
```

## 21-inferencia · La caché KV evita repetir trabajo

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/21-cache-kv-oscuro.svg">
  <img alt="Al generar cuatro tokens sin caché se recalculan todos los anteriores en cada paso, diez cálculos. Con caché solo se calcula el nuevo, cuatro cálculos, y el resto se lee de memoria." src="../../docs/diagramas/21-cache-kv-claro.svg" width="640">
</picture>
```

## 21-inferencia · Decodificación especulativa

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/21-decodificacion-especulativa-oscuro.svg">
  <img alt="El modelo pequeño propone cuatro tokens: se, sentó, en, un. El grande los verifica en una sola pasada, acepta los tres primeros, rechaza el cuarto y lo sustituye por la. Se avanzan cuatro tokens con una pasada del grande." src="../../docs/diagramas/21-decodificacion-especulativa-claro.svg" width="640">
</picture>
```

## 21-inferencia · Cuantizar: redondear a pocos niveles

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/21-cuantizacion-oscuro.svg">
  <img alt="Cuatro pesos reales entre menos uno y uno se redondean a la rejilla de siete niveles de 3 bits simétrica. Cada uno se guarda como un entero, y el error es la distancia al escalón." src="../../docs/diagramas/21-cuantizacion-claro.svg" width="640">
</picture>
```

## 22-seguridad · Inyección de prompts

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/22-inyeccion-de-prompts-oscuro.svg">
  <img alt="El usuario pide resumir un correo. El correo contiene una orden oculta de reenviar contraseñas. El LLM lee ambas cosas juntas y puede pedir la herramienta de enviar. Un control de permisos fuera del modelo la bloquea." src="../../docs/diagramas/22-inyeccion-de-prompts-claro.svg" width="640">
</picture>
```

## 22-seguridad · Defensa en capas

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/22-capas-de-defensa-oscuro.svg">
  <img alt="Cuatro capas entre un texto no fiable y una acción: separar los datos de las instrucciones, dar el mínimo privilegio, pedir aprobación para lo irreversible y registrar todo." src="../../docs/diagramas/22-capas-de-defensa-claro.svg" width="640">
</picture>
```

## 22-seguridad · La tríada peligrosa

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/22-triada-peligrosa-oscuro.svg">
  <img alt="Un agente que lee contenido no fiable, accede a datos privados y puede comunicarse con el exterior permite que una instrucción oculta robe información. Quitar cualquiera de las tres piezas corta el ataque." src="../../docs/diagramas/22-triada-peligrosa-claro.svg" width="640">
</picture>
```

## 23-razonamiento · Pensar varias veces y elegir

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/23-mejor-de-n-oscuro.svg">
  <img alt="A la pregunta 17 por 6 el modelo genera cuatro intentos: 102, 96, 102 y 112. Se puede votar, y gana 102 por repetirse, o puntuar cada intento con un verificador. Si el modelo se equivoca siempre igual, votar empeora." src="../../docs/diagramas/23-mejor-de-n-claro.svg" width="640">
</picture>
```

## 23-razonamiento · GRPO: aprender comparando intentos

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/23-grpo-oscuro.svg">
  <img alt="El modelo genera cuatro respuestas a un problema. Dos aciertan y reciben recompensa 1, y dos fallan y reciben 0. La media es 0,5, así que las buenas valen más 0,5 y se refuerzan, y las malas menos 0,5 y se debilitan." src="../../docs/diagramas/23-grpo-claro.svg" width="640">
</picture>
```

## 23-razonamiento · Escribir los pasos da más cómputo

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/23-cadena-de-pasos-oscuro.svg">
  <img alt="Problema: tres cajas de doce huevos, se rompen cinco. Al responder de golpe el modelo dice 36, que está mal. Escribiendo los pasos calcula 3 por 12 igual a 36, y 36 menos 5 igual a 31, que es correcto." src="../../docs/diagramas/23-cadena-de-pasos-claro.svg" width="640">
</picture>
```

## 24-interpretabilidad · La lente de logits

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/24-lente-de-logits-oscuro.svg">
  <img alt="El texto el caballero andan pasa por cuatro capas. Tras cada una se aplica la misma capa de salida y se lee la letra más probable: espacio, d, t y t. La probabilidad de t sube del 4 al 81 por ciento. Valores de ejemplo." src="../../docs/diagramas/24-lente-de-logits-claro.svg" width="640">
</picture>
```

## 24-interpretabilidad · Superposición: más ideas que neuronas

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/24-superposicion-oscuro.svg">
  <img alt="Dos planos con dos neuronas como ejes. Con rasgos frecuentes solo caben dos, en ángulo recto y sin mezclarse. Con rasgos raros caben cinco, repartidos en un pentágono, a cambio de algo de interferencia." src="../../docs/diagramas/24-superposicion-claro.svg" width="640">
</picture>
```

## 24-interpretabilidad · Autoencoder disperso

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/24-autoencoder-disperso-oscuro.svg">
  <img alt="Seis activaciones mezcladas de un modelo pasan por un codificador a una capa más ancha de dieciséis casillas, de las que solo dos se encienden, y un decodificador las reconstruye. Cada casilla encendida se puede estudiar como un rasgo." src="../../docs/diagramas/24-autoencoder-disperso-claro.svg" width="640">
</picture>
```

## 24-interpretabilidad · Cabeza de inducción

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/24-cabeza-de-induccion-oscuro.svg">
  <img alt="Secuencia K, 7, M, 2, K. En la segunda K, la cabeza busca dónde apareció antes K, mira al símbolo que la siguió, el 7, y lo propone como siguiente." src="../../docs/diagramas/24-cabeza-de-induccion-claro.svg" width="640">
</picture>
```

## 25-audio · Del sonido al espectrograma

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/25-del-sonido-al-espectrograma-oscuro.svg">
  <img alt="Arriba, la onda de cinco notas, con una ventana marcada. A cada ventana se le aplica la transformada de Fourier. Abajo, el espectrograma: el tiempo va en horizontal, la frecuencia en vertical, y cada nota deja una franja a su altura." src="../../docs/diagramas/25-del-sonido-al-espectrograma-claro.svg" width="640">
</picture>
```

## 25-audio · CTC: de muchos instantes a pocas letras

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/25-ctc-oscuro.svg">
  <img alt="El modelo da un símbolo por instante: c, c, a, vacío, l, vacío, l, e, e. Primero se unen los repetidos seguidos y después se quitan los vacíos. Queda calle, con sus dos eles, porque había un vacío entre ellas." src="../../docs/diagramas/25-ctc-claro.svg" width="640">
</picture>
```

## 25-audio · De voz a texto

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/25-de-voz-a-texto-oscuro.svg">
  <img alt="La onda se transforma en un espectrograma mel, un codificador transformer lo resume y un decodificador escribe el texto token a token, mirando al codificador con atención cruzada. Es el esquema de Whisper." src="../../docs/diagramas/25-de-voz-a-texto-claro.svg" width="640">
</picture>
```

## 26-preentrenamiento-y-escala · Antes de entrenar: limpiar

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/26-preparar-los-datos-oscuro.svg">
  <img alt="Las páginas web pasan por extracción de texto, filtros de calidad e idioma, eliminación de duplicados y tokenización antes de llegar al preentrenamiento." src="../../docs/diagramas/26-preparar-los-datos-claro.svg" width="640">
</picture>
```

## 26-preentrenamiento-y-escala · ¿Más parámetros o más datos?

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/26-repartir-el-computo-oscuro.svg">
  <img alt="Curva esquemática del error según el tamaño del modelo con un presupuesto de cómputo fijo. Con pocos parámetros el modelo se queda corto; con demasiados, no hay cómputo para suficientes datos. El mínimo está entre los dos extremos." src="../../docs/diagramas/26-repartir-el-computo-claro.svg" width="640">
</picture>
```

## 26-preentrenamiento-y-escala · Repartir el entrenamiento entre GPU

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/26-paralelismo-oscuro.svg">
  <img alt="Paralelismo de datos: cada GPU tiene el modelo entero y ve datos distintos. De tubería: cada GPU tiene unas capas y pasa el resultado a la siguiente. De tensores: cada capa se parte entre las GPU." src="../../docs/diagramas/26-paralelismo-claro.svg" width="640">
</picture>
```

## 27-redes-de-grafos · Paso de mensajes en un grafo

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/27-paso-de-mensajes-oscuro.svg">
  <img alt="El nodo A tiene tres vecinos, B, C y D, con vectores 0,9 y 0,1; 0,6 y 0,4; 0,3 y 0,7. Su media es 0,6 y 0,4. Se mezcla a partes iguales con el vector de A, 0,2 y 0,8, y el nuevo vector de A es 0,4 y 0,6." src="../../docs/diagramas/27-paso-de-mensajes-claro.svg" width="640">
</picture>
```

## 28-recomendacion · Dos torres y una segunda fase

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/28-dos-torres-oscuro.svg">
  <img alt="La torre de la persona convierte su historial y la edad de su cuenta en un vector. La torre del artículo hace lo mismo con su texto y su categoría. El producto de los dos vectores elige unos cientos de candidatos entre todo el catálogo, y un modelo más preciso los ordena para mostrar diez." src="../../docs/diagramas/28-dos-torres-claro.svg" width="640">
</picture>
```

## 29-deteccion-y-segmentacion · Cuatro preguntas sobre la misma foto

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/29-tareas-de-vision-oscuro.svg">
  <img alt="La misma escena, dos gatos que se tapan un poco y un perro, en cuatro tareas. Clasificar: hay gato y perro. Detectar: una caja por animal. Segmentar por clases: los píxeles de los dos gatos tienen el mismo color. Segmentar por objetos: cada gato tiene el suyo." src="../../docs/diagramas/29-tareas-de-vision-claro.svg" width="640">
</picture>
```

## 29-deteccion-y-segmentacion · U-Net: bajar, subir y no perder el detalle

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/29-u-net-oscuro.svg">
  <img alt="La imagen de 64 por 64 baja a 32 por 32 y a 16 por 16 mientras los canales pasan de 16 a 32 y 64. Después sube otra vez hasta 64 por 64. Dos atajos copian los mapas de la bajada a la subida del mismo tamaño. La salida da una clase por píxel." src="../../docs/diagramas/29-u-net-claro.svg" width="640">
</picture>
```

## 30-series-temporales · Validar sin mirar al futuro

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/30-validacion-temporal-oscuro.svg">
  <img alt="Doce meses en tres cortes. En cada corte la ventana de entrenamiento crece: cinco, siete y nueve meses. Le sigue un mes de hueco y dos de prueba. Debajo, tachado, un reparto al azar que mezcla meses de prueba entre los de entrenamiento." src="../../docs/diagramas/30-validacion-temporal-claro.svg" width="640">
</picture>
```

## 31-arboles-y-tablas · Un árbol de decisión

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/31-arbol-de-decision-oscuro.svg">
  <img alt="De 200 personas, 120 van cuatro veces al mes o más. De ellas, con seis meses de alta o más siguen 72 de 80, el 90 por ciento; con menos, 26 de 40, el 65. De las 80 que van menos, con doce meses o más siguen 18 de 30, el 60 por ciento; con menos, 10 de 50, el 20, y el árbol predice que se irán. Datos de ejemplo." src="../../docs/diagramas/31-arbol-de-decision-claro.svg" width="640">
</picture>
```

## 31-arboles-y-tablas · Bosque o potenciación

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/31-bosque-y-potenciacion-oscuro.svg">
  <img alt="A la izquierda, un bosque: cuatro árboles independientes, cada uno con una muestra distinta de los datos, votan sí, no, sí y sí, y gana sí. A la derecha, la potenciación: el valor real es 10; el primer árbol predice 7, el segundo aprende el error, 3, y aporta 2, y el tercero aprende el error que queda, 1, y aporta 0,7. La suma es 9,7." src="../../docs/diagramas/31-bosque-y-potenciacion-claro.svg" width="640">
</picture>
```

## 32-agrupar-y-reducir · PCA: quedarse con la dirección que más varía

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/32-pca-oscuro.svg">
  <img alt="Una nube de puntos alargada en diagonal. El primer eje sigue la dirección en la que más varía. Cada punto se proyecta sobre ese eje: su posición a lo largo es lo que se guarda, y la distancia hasta el eje, en línea discontinua, lo que se pierde." src="../../docs/diagramas/32-pca-claro.svg" width="640">
</picture>
```

## 33-modelos-del-mundo · Imaginar antes de actuar

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/33-modelo-del-mundo-oscuro.svg">
  <img alt="La observación entra en un modelo que predice el estado siguiente. Con él se imaginan tres planes de tres acciones, con resultados 3, 8 y 5. Se elige el plan 2, se ejecuta solo su primera acción en el mundo real y lo que pasa de verdad vuelve como observación y como dato para mejorar el modelo." src="../../docs/diagramas/33-modelo-del-mundo-claro.svg" width="640">
</picture>
```

## adivina-mi-dibujo · Las cincuenta cosas que conoce

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/adivina-cincuenta-cosas-oscuro.svg">
  <img alt="Cincuenta dibujos sencillos hechos a mano, cada uno con su nombre debajo: avión, manzana, plátano, bicicleta, pájaro, libro, mariposa, cactus, vela, coche, castillo, gato y así hasta cincuenta." src="../../docs/diagramas/adivina-cincuenta-cosas-claro.svg" width="640">
</picture>
```

## guia-empieza-aqui · Unas dentro de otras

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/guia-tipos-de-ia-oscuro.svg">
  <img alt="Cuatro recuadros, uno dentro de otro. Inteligencia artificial: también reglas escritas a mano, como un ajedrez clásico. Dentro, aprendizaje automático: aprende de ejemplos, como un filtro de correo basura. Dentro, redes neuronales: capas de cuentas sencillas, como la que adivina dibujos. Dentro, modelos de lenguaje: continúan un texto, como los que hay en ChatGPT." src="../../docs/diagramas/guia-tipos-de-ia-claro.svg" width="640">
</picture>
```

## guia-empieza-aqui · Entrenar y usar

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/diagramas/guia-entrenar-y-usar-oscuro.svg">
  <img alt="Entrenar, una vez: muchos ejemplos pasan por la red, se mide cuánto falla, se corrigen sus números y se repite. El resultado es un archivo de números. Usar, cada vez: tu dibujo entra en la red, que usa ese archivo sin cambiarlo, y sale una respuesta." src="../../docs/diagramas/guia-entrenar-y-usar-claro.svg" width="640">
</picture>
```
