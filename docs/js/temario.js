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
   "La previsión del pan"
  ],
  [
   "saltos",
   "El piso de menos siete mil millones"
  ]
 ],
 "02-redes-neuronales": [
  [
   "profunda",
   "La red que nace dormida"
  ]
 ],
 "04-tokenizacion": [
  [
   "letras",
   "Las erres del ferrocarril"
  ]
 ],
 "08-generacion": [
  [
   "bucle",
   "El cuento que no avanza"
  ]
 ],
 "12-busqueda-vectorial": [
  [
   "gluten",
   "Sin gluten, con gluten"
  ]
 ],
 "13-rag": [
  [
   "partida",
   "Las normas de la piscina"
  ]
 ],
 "15-agentes": [
  [
   "olvida",
   "La alergia olvidada"
  ],
  [
   "sinfin",
   "El agente que da vueltas"
  ]
 ],
 "19-refuerzo": [
  [
   "circulos",
   "El robot que no llega"
  ]
 ],
 "20-evaluacion": [
  [
   "examen",
   "El examen regalado"
  ],
  [
   "juez",
   "El juez que premia la paja"
  ]
 ],
 "21-inferencia": [
  [
   "comprimido",
   "Comprimida y ciega"
  ]
 ],
 "22-seguridad": [
  [
   "correo",
   "El correo que daba órdenes"
  ]
 ],
 "24-interpretabilidad": [
  [
   "lobos",
   "El lobo y la nieve"
  ]
 ],
 "30-series-temporales": [
  [
   "enero",
   "La cafetería vacía"
  ]
 ],
 "31-arboles-y-tablas": [
  [
   "fraude",
   "El vigilante que nunca avisa"
  ]
 ],
 "32-agrupar-y-reducir": [
  [
   "etiquetas",
   "Naranjas que se llaman limones"
  ]
 ]
};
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
