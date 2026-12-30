// Lo escribe herramientas/construir_web.py a partir de los README.
export const BLOQUES = [
 [
  "Foundations",
  "How a machine learns, from a straight line to a network with memory.",
  [
   [
    "01-aprender-de-datos",
    "Learning from data",
    "What does it mean for a machine to learn?"
   ],
   [
    "02-redes-neuronales",
    "Neural networks",
    "How does each weight in a network know which way to move?"
   ],
   [
    "03-arquitecturas-clasicas",
    "Classic architectures",
    "Why do an image and a sentence call for different networks?"
   ]
  ]
 ],
 [
  "Language",
  "A language model taken apart piece by piece, and put back together.",
  [
   [
    "04-tokenizacion",
    "Tokenization",
    "What pieces does a language model read in, and why do some languages cost it more than others?"
   ],
   [
    "05-embeddings",
    "Embeddings",
    "How does meaning become coordinates?"
   ],
   [
    "06-atencion",
    "Attention",
    "How does a word decide which of the others to look at?"
   ],
   [
    "07-transformer",
    "Transformer",
    "What does it take for a GPT to work from start to finish?"
   ],
   [
    "08-generacion",
    "Text generation",
    "How do you get from probabilities to a sentence?"
   ],
   [
    "09-ajuste-fino",
    "Fine-tuning",
    "How do you specialise a model without training it from scratch?"
   ],
   [
    "10-arquitecturas-modernas",
    "Modern architectures",
    "What has changed since the first transformer?"
   ]
  ]
 ],
 [
  "Building with LLMs",
  "From calling a model to giving it documents, tools and teammates.",
  [
   [
    "11-prompting",
    "Prompting and structured outputs",
    "How do you get an answer that a program can read?"
   ],
   [
    "12-busqueda-vectorial",
    "Vector search",
    "How do you find similar things among millions without looking at everything?"
   ],
   [
    "13-rag",
    "RAG",
    "How does a model answer using documents it has never seen?"
   ],
   [
    "14-rag-avanzado",
    "Advanced RAG",
    "What do you do when the answer is spread over several places, or when the search engine brings back the wrong thing?"
   ],
   [
    "15-agentes",
    "Agents",
    "What turns a model that talks into one that acts?"
   ],
   [
    "16-mcp-y-multiagente",
    "MCP and multi-agent systems",
    "How are models connected to tools and to each other?"
   ]
  ]
 ],
 [
  "Beyond text",
  "Images, several senses at once, and learning from rewards.",
  [
   [
    "17-difusion",
    "Diffusion and generative models",
    "How does an image come out of noise?"
   ],
   [
    "18-multimodal",
    "Multimodal models",
    "How do a photo and its description share a space?"
   ],
   [
    "19-refuerzo",
    "Reinforcement learning",
    "How do you learn when nobody gives you the correct answer?"
   ]
  ]
 ],
 [
  "Taking it to production",
  "Measuring it, making it cheaper, and not getting fooled.",
  [
   [
    "20-evaluacion",
    "Evaluation",
    "How do you know whether a change has improved anything?"
   ],
   [
    "21-inferencia",
    "Efficient inference",
    "Where does the time go when generating, and how do you get it back?"
   ],
   [
    "22-seguridad",
    "Security",
    "What can go wrong when a model reads other people's text?"
   ]
  ]
 ],
 [
  "Frontiers",
  "What is moving fastest: reasoning, looking inside, listening and scaling up.",
  [
   [
    "23-razonamiento",
    "Models that reason",
    "Why does a model answer better if you let it think?"
   ],
   [
    "24-interpretabilidad",
    "Interpretability",
    "What is going on in there?"
   ],
   [
    "25-audio",
    "Speech and audio",
    "How does a voice become text?"
   ],
   [
    "26-preentrenamiento-y-escala",
    "Pretraining and scale",
    "Where does a large model come from?"
   ]
  ]
 ],
 [
  "Other kinds of data",
  "Networks of friends, catalogues, scenes, calendars, spreadsheets and imagined worlds.",
  [
   [
    "27-redes-de-grafos",
    "Graph networks",
    "How does a network learn from something that is neither a row nor a grid, like a network of friends or a molecule?"
   ],
   [
    "28-recomendacion",
    "Recommender systems",
    "How does a website know which film you will like, if you have never spoken to it?"
   ],
   [
    "29-deteccion-y-segmentacion",
    "Detection and segmentation",
    "How does a network go from saying \"there is a cat\" to pointing out where it is?"
   ],
   [
    "30-series-temporales",
    "Time series",
    "How much bread should you bake next Saturday?"
   ],
   [
    "31-arboles-y-tablas",
    "Trees and tabular data",
    "What do you use when the data is not text or images, but a spreadsheet?"
   ],
   [
    "32-agrupar-y-reducir",
    "Clustering and reduction",
    "What can you learn from data if nobody has said what it means?"
   ],
   [
    "33-modelos-del-mundo",
    "World models",
    "Can you learn to do something almost without practising it?"
   ]
  ]
 ]
];
export const PRACTICA = {
 "01-aprender-de-datos": [
  "01/error",
  "01/entrenar"
 ],
 "02-redes-neuronales": [
  "02/neurona",
  "02/gradiente"
 ],
 "03-arquitecturas-clasicas": [
  "03/convolucion",
  "03/recurrente"
 ],
 "04-tokenizacion": [
  "04/pares",
  "04/fusionar"
 ],
 "05-embeddings": [
  "05/coseno",
  "05/vecinos"
 ],
 "06-atencion": [
  "06/softmax",
  "06/atencion"
 ],
 "07-transformer": [
  "07/ejemplos",
  "07/perdida"
 ],
 "08-generacion": [
  "08/temperatura",
  "08/top-p"
 ],
 "09-ajuste-fino": [
  "09/lora",
  "09/dpo"
 ],
 "10-arquitecturas-modernas": [
  "10/memoria",
  "10/expertos"
 ],
 "11-prompting": [
  "11/validar",
  "11/reintentar"
 ],
 "12-busqueda-vectorial": [
  "12/vecinos",
  "12/recall"
 ],
 "13-rag": [
  "13/trocear",
  "13/fusion"
 ],
 "14-rag-avanzado": [
  "14/mmr",
  "14/maxsim"
 ],
 "15-agentes": [
  "15/bucle",
  "15/errores"
 ],
 "16-mcp-y-multiagente": [
  "16/servidor",
  "16/orquestador"
 ],
 "17-difusion": [
  "17/ensuciar",
  "17/guia"
 ],
 "18-multimodal": [
  "18/zero-shot",
  "18/parches"
 ],
 "19-refuerzo": [
  "19/q-learning",
  "19/explorar"
 ],
 "20-evaluacion": [
  "20/metricas",
  "20/intervalo"
 ],
 "21-inferencia": [
  "21/cuantizar",
  "21/cache"
 ],
 "22-seguridad": [
  "22/triada",
  "22/procedencia"
 ],
 "23-razonamiento": [
  "23/pasos",
  "23/votar"
 ],
 "24-interpretabilidad": [
  "24/apagar",
  "24/induccion"
 ],
 "25-audio": [
  "25/colapsar",
  "25/frecuencia"
 ],
 "26-preentrenamiento-y-escala": [
  "26/potencia",
  "26/duplicados"
 ],
 "27-redes-de-grafos": [
  "27/mensajes",
  "27/contagio"
 ],
 "28-recomendacion": [
  "28/factores",
  "28/variada"
 ],
 "29-deteccion-y-segmentacion": [
  "29/iou",
  "29/sin-repetir"
 ],
 "30-series-temporales": [
  "30/semana",
  "30/cortes"
 ],
 "31-arboles-y-tablas": [
  "31/corte",
  "31/permutar"
 ],
 "32-agrupar-y-reducir": [
  "32/k-medias",
  "32/pca"
 ],
 "33-modelos-del-mundo": [
  "33/imaginar",
  "33/deriva"
 ]
};
export const CASOS = {
 "01-aprender-de-datos": [
  [
   "memoriza",
   "The bread forecast"
  ],
  [
   "saltos",
   "The minus seven billion flat"
  ]
 ],
 "02-redes-neuronales": [
  [
   "profunda",
   "The network born asleep"
  ]
 ],
 "04-tokenizacion": [
  [
   "letras",
   "The r's in strawberry"
  ]
 ],
 "08-generacion": [
  [
   "bucle",
   "The story that goes nowhere"
  ]
 ],
 "12-busqueda-vectorial": [
  [
   "gluten",
   "Without gluten, with gluten"
  ]
 ],
 "13-rag": [
  [
   "partida",
   "The swimming pool rules"
  ]
 ],
 "15-agentes": [
  [
   "olvida",
   "The forgotten allergy"
  ],
  [
   "sinfin",
   "The agent going round in circles"
  ]
 ],
 "19-refuerzo": [
  [
   "circulos",
   "The robot that never arrives"
  ]
 ],
 "20-evaluacion": [
  [
   "examen",
   "The giveaway test"
  ],
  [
   "juez",
   "The judge that rewards waffle"
  ]
 ],
 "21-inferencia": [
  [
   "comprimido",
   "Compressed and blind"
  ]
 ],
 "22-seguridad": [
  [
   "correo",
   "The email that gave orders"
  ]
 ],
 "24-interpretabilidad": [
  [
   "lobos",
   "The wolf and the snow"
  ]
 ],
 "30-series-temporales": [
  [
   "enero",
   "The empty café"
  ]
 ],
 "31-arboles-y-tablas": [
  [
   "fraude",
   "The guard that never speaks up"
  ]
 ],
 "32-agrupar-y-reducir": [
  [
   "etiquetas",
   "Oranges called lemons"
  ]
 ]
};
export const RUTAS = {
 "chat": [
  "Understand how a chatbot works",
  [
   1,
   2,
   4,
   5,
   6,
   7,
   8,
   9
  ]
 ],
 "documentos": [
  "Search my documents",
  [
   5,
   11,
   12,
   13,
   14,
   20
  ]
 ],
 "agentes": [
  "Build agents",
  [
   8,
   11,
   13,
   15,
   16,
   20,
   22
  ]
 ],
 "imagenes": [
  "Work with images",
  [
   1,
   2,
   3,
   29,
   17,
   18
  ]
 ],
 "empresa": [
  "Predict and recommend in a business",
  [
   1,
   2,
   5,
   31,
   32,
   20,
   28,
   30
  ]
 ],
 "investigacion": [
  "Take a look at the research",
  [
   7,
   10,
   19,
   33,
   23,
   24,
   26
  ]
 ]
};
