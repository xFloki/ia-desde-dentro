// Lo escribe herramientas/construir_web.py a partir de los README.
export const BLOQUES = [
 [
  "Fundamentos",
  "Cómo aprende una máquina, desde una recta hasta una red con memoria.",
  [
   [
    "01-aprender-de-datos",
    "Aprender de datos",
    "¿Qué significa que una máquina aprenda?"
   ],
   [
    "02-redes-neuronales",
    "Redes neuronales",
    "¿Cómo sabe cada peso de una red hacia dónde moverse?"
   ],
   [
    "03-arquitecturas-clasicas",
    "Arquitecturas clásicas",
    "¿Por qué una imagen y una frase piden redes distintas?"
   ]
  ]
 ],
 [
  "Lenguaje",
  "Un modelo de lenguaje desmontado pieza a pieza, y vuelto a montar.",
  [
   [
    "04-tokenizacion",
    "Tokenización",
    "¿En qué trozos lee un modelo de lenguaje, y por qué el español suele costarle más?"
   ],
   [
    "05-embeddings",
    "Embeddings",
    "¿Cómo se convierte el significado en coordenadas?"
   ],
   [
    "06-atencion",
    "Atención",
    "¿Cómo decide una palabra a cuáles de las demás mirar?"
   ],
   [
    "07-transformer",
    "Transformer",
    "¿Qué hace falta para que un GPT funcione de principio a fin?"
   ],
   [
    "08-generacion",
    "Generación de texto",
    "¿Cómo se pasa de probabilidades a una frase?"
   ],
   [
    "09-ajuste-fino",
    "Ajuste fino",
    "¿Cómo se especializa un modelo sin entrenarlo desde cero?"
   ],
   [
    "10-arquitecturas-modernas",
    "Arquitecturas modernas",
    "¿Qué ha cambiado desde el primer transformer?"
   ]
  ]
 ],
 [
  "Construir con LLM",
  "De llamar a un modelo a darle documentos, herramientas y compañeros.",
  [
   [
    "11-prompting",
    "Prompting y salidas estructuradas",
    "¿Cómo se consigue una respuesta que un programa pueda leer?"
   ],
   [
    "12-busqueda-vectorial",
    "Búsqueda vectorial",
    "¿Cómo se encuentra lo parecido entre millones sin mirarlo todo?"
   ],
   [
    "13-rag",
    "RAG",
    "¿Cómo responde un modelo con documentos que nunca ha visto?"
   ],
   [
    "14-rag-avanzado",
    "RAG avanzado",
    "¿Qué hacer cuando la respuesta está repartida en varios sitios, o cuando el buscador trae lo que no es?"
   ],
   [
    "15-agentes",
    "Agentes",
    "¿Qué convierte a un modelo que habla en uno que actúa?"
   ],
   [
    "16-mcp-y-multiagente",
    "MCP y sistemas multiagente",
    "¿Cómo se conectan los modelos con herramientas y entre sí?"
   ]
  ]
 ],
 [
  "Más allá del texto",
  "Imágenes, varios sentidos a la vez y aprender a base de recompensas.",
  [
   [
    "17-difusion",
    "Difusión y modelos generativos",
    "¿Cómo sale una imagen del ruido?"
   ],
   [
    "18-multimodal",
    "Modelos multimodales",
    "¿Cómo comparten espacio una foto y su descripción?"
   ],
   [
    "19-refuerzo",
    "Aprendizaje por refuerzo",
    "¿Cómo se aprende sin que nadie dé la respuesta correcta?"
   ]
  ]
 ],
 [
  "Llevarlo a producción",
  "Medirlo, abaratarlo y que no te la cuelen.",
  [
   [
    "20-evaluacion",
    "Evaluación",
    "¿Cómo sabes si un cambio ha mejorado algo?"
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
  "Fronteras",
  "Lo que más se está moviendo: razonar, mirar dentro, escuchar y crecer.",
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
  "Otros datos",
  "Redes de amigos, catálogos, escenas, calendarios, hojas de cálculo y mundos que se imaginan.",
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
  "Entender cómo funciona un chat",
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
  "Buscar en mis documentos",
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
  "Construir agentes",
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
  "Trabajar con imágenes",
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
  "Predecir y recomendar en una empresa",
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
  "Asomarme a la investigación",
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
