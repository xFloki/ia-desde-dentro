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
