// Fuente única del temario para la portada y el cajón. El generador puede escribirla desde los README.
export const BLOQUES = [
  ["Fundamentos", "Cómo aprende una máquina, desde una recta hasta una red con memoria.", [
    ["01-aprender-de-datos", "Aprender de datos", "¿Qué significa que una máquina aprenda?"],
    ["02-redes-neuronales", "Redes neuronales", "¿Cómo sabe cada peso hacia dónde moverse?"],
    ["03-arquitecturas-clasicas", "Arquitecturas clásicas", "¿Por qué una imagen y una frase piden redes distintas?"]]],
  ["Lenguaje", "Un modelo de lenguaje desmontado pieza a pieza, y vuelto a montar.", [
    ["04-tokenizacion", "Tokenización", "¿En qué trozos lee un modelo, y por qué el español le cuesta más?"],
    ["05-embeddings", "Embeddings", "¿Cómo se convierte el significado en coordenadas?"],
    ["06-atencion", "Atención", "¿Cómo decide una palabra a cuáles de las demás mirar?"],
    ["07-transformer", "Transformer", "¿Qué hace falta para que un GPT funcione de principio a fin?"],
    ["08-generacion", "Generación de texto", "¿Cómo se pasa de probabilidades a una frase?"],
    ["09-ajuste-fino", "Ajuste fino", "¿Cómo se especializa un modelo sin entrenarlo desde cero?"],
    ["10-arquitecturas-modernas", "Arquitecturas modernas", "¿Qué ha cambiado desde el primer transformer?"]]],
  ["Construir con LLM", "De llamar a un modelo a darle documentos, herramientas y compañeros.", [
    ["11-prompting", "Prompting y salidas estructuradas", "¿Cómo se consigue una respuesta que un programa pueda leer?"],
    ["12-busqueda-vectorial", "Búsqueda vectorial", "¿Cómo se encuentra lo parecido entre millones sin mirarlo todo?"],
    ["13-rag", "RAG", "¿Cómo responde un modelo con documentos que nunca ha visto?"],
    ["14-rag-avanzado", "RAG avanzado", "¿Qué hacer cuando la respuesta está repartida en varios sitios?"],
    ["15-agentes", "Agentes", "¿Qué convierte a un modelo que habla en uno que actúa?"],
    ["16-mcp-y-multiagente", "MCP y sistemas multiagente", "¿Cómo se conectan los modelos con herramientas y entre sí?"]]],
  ["Más allá del texto", "Imágenes, varios sentidos a la vez y aprender a base de recompensas.", [
    ["17-difusion", "Difusión y modelos generativos", "¿Cómo sale una imagen del ruido?"],
    ["18-multimodal", "Modelos multimodales", "¿Cómo comparten espacio una foto y su descripción?"],
    ["19-refuerzo", "Aprendizaje por refuerzo", "¿Cómo se aprende sin que nadie dé la respuesta correcta?"]]],
  ["Llevarlo a producción", "Medirlo, abaratarlo y que no te la cuelen.", [
    ["20-evaluacion", "Evaluación", "¿Cómo sabes si un cambio ha mejorado algo?"],
    ["21-inferencia", "Inferencia eficiente", "¿Dónde se va el tiempo al generar, y cómo se recupera?"],
    ["22-seguridad", "Seguridad", "¿Qué puede salir mal cuando un modelo lee texto ajeno?"]]],
];
export const RUTAS = {
  chat: ["Entender cómo funciona un chat", [1, 2, 4, 5, 6, 7, 8, 9]],
  documentos: ["Buscar en mis documentos", [5, 12, 13, 14, 20]],
  agentes: ["Construir agentes", [8, 11, 15, 16, 22]],
  imagenes: ["Generar imágenes", [1, 2, 3, 17, 18]],
};
