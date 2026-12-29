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
    "Inferencia eficiente",
    "¿Dónde se va el tiempo al generar, y cómo se recupera?"
   ],
   [
    "22-seguridad",
    "Seguridad",
    "¿Qué puede salir mal cuando un modelo lee texto ajeno?"
   ]
  ]
 ],
 [
  "Frontiers",
  "What is moving fastest: reasoning, looking inside, listening and scaling up.",
  [
   [
    "23-razonamiento",
    "Modelos que razonan",
    "¿Por qué responde mejor un modelo si le dejas pensar?"
   ],
   [
    "24-interpretabilidad",
    "Interpretabilidad",
    "¿Qué está pasando ahí dentro?"
   ],
   [
    "25-audio",
    "Voz y audio",
    "¿Cómo pasa una voz a ser texto?"
   ],
   [
    "26-preentrenamiento-y-escala",
    "Preentrenamiento y escala",
    "¿De dónde sale un modelo grande?"
   ]
  ]
 ],
 [
  "Other kinds of data",
  "Networks of friends, catalogues, scenes, calendars, spreadsheets and imagined worlds.",
  [
   [
    "27-redes-de-grafos",
    "Redes de grafos",
    "¿Cómo aprende una red de algo que no es una fila ni una rejilla, como una red de amigos o una molécula?"
   ],
   [
    "28-recomendacion",
    "Sistemas de recomendación",
    "¿Cómo sabe una web qué película te va a gustar, si nunca has hablado con ella?"
   ],
   [
    "29-deteccion-y-segmentacion",
    "Detección y segmentación",
    "¿Cómo pasa una red de decir «hay un gato» a señalar dónde está?"
   ],
   [
    "30-series-temporales",
    "Series temporales",
    "¿Cuánto pan hay que hornear el sábado que viene?"
   ],
   [
    "31-arboles-y-tablas",
    "Árboles y datos en tablas",
    "¿Qué se usa cuando los datos no son texto ni imágenes, sino una hoja de cálculo?"
   ],
   [
    "32-agrupar-y-reducir",
    "Agrupar y reducir",
    "¿Qué se puede aprender de unos datos si nadie ha dicho qué significan?"
   ],
   [
    "33-modelos-del-mundo",
    "Modelos del mundo",
    "¿Se puede aprender a hacer algo casi sin practicarlo?"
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
