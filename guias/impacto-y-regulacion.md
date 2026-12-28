# Impacto y regulación

Un modelo puede funcionar bien y aun así hacer daño: trata peor a un grupo, revela datos privados o decide algo que nadie puede recurrir. Esta guía explica los problemas principales y qué exige la ley europea. Es material didáctico, no asesoramiento legal. Fechas comprobadas el 28 de diciembre de 2026.

## Sesgo: medir antes de opinar

Un modelo aprende de datos históricos, con sus injusticias incluidas. Quitar la columna «sexo» u «origen» no basta, porque otras columnas (código postal, estudios) la delatan.

Además, «justo» significa varias cosas, y no siempre caben juntas. En [este experimento](equidad.py) la misma puntuación está bien calibrada en los dos grupos y se aplica el mismo umbral:

| Grupo | Tasa base | Falsos positivos | Falsos negativos |
|---|---|---|---|
| A | 40 % | 19 % | 50 % |
| B | 60 % | 50 % | 19 % |

El grupo B sufre muchos más falsos positivos y el A muchos más falsos negativos. No es un error del código: cuando las tasas base difieren, y salvo casos extremos como un predictor perfecto, no se pueden igualar a la vez la calibración y las tasas de error ([Kleinberg y otros, 2016](https://arxiv.org/abs/1609.05807)). Elegir qué criterio importa es una decisión de personas.

**Qué hacer:** medir los errores por grupo, no solo el acierto medio, y documentarlo en una [ficha del modelo](https://arxiv.org/abs/1810.03993) y una [ficha de los datos](https://arxiv.org/abs/1803.09010).

## Privacidad

Los modelos de lenguaje pueden memorizar fragmentos de sus datos de entrenamiento y [repetirlos si se les pregunta de cierta forma](https://arxiv.org/abs/2012.07805). Las repeticiones agravan el problema, y por eso [deduplicar los datos](https://arxiv.org/abs/2107.06499) ayuda.

**Qué hacer:** no entrenar con datos personales que no hagan falta. En un RAG, comprobar los permisos al buscar, no después de generar. Si hay datos personales, el RGPD se aplica igual que siempre.

## Energía

Los centros de datos consumieron unos 415 TWh en 2024, alrededor del 1,5 % de la electricidad mundial, y la Agencia Internacional de la Energía proyectaba en 2025 [unos 945 TWh para 2030](https://www.iea.org/reports/energy-and-ai/executive-summary). Son **todos** los centros de datos, no solo la IA. La incertidumbre es grande: para 2035 sus escenarios van de 700 a 1700 TWh.

**Qué hacer:** usar el modelo más pequeño que resuelva la tarea, reutilizar cachés y no repetir cálculos. Son las técnicas del [módulo 21](../modulos/21-inferencia/README.md).

## Reglamento europeo de IA

El [Reglamento (UE) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) regula el **uso** según su riesgo, no la técnica. En julio de 2026 lo modificó el [Reglamento (UE) 2026/1744](https://eur-lex.europa.eu/legal-content/EN-ES/TXT/?uri=CELEX%3A32026R1744), el «ómnibus digital», que retrasó las obligaciones de alto riesgo.

| Riesgo | Ejemplos | Qué implica |
|---|---|---|
| Inaceptable | Puntuación social; reconocimiento de emociones en el trabajo o la escuela | Prohibido, con excepciones tasadas |
| Alto | Filtrar currículums, puntuar exámenes, conceder créditos | Permitido con obligaciones estrictas |
| Transparencia | Chatbots, ultrafalsificaciones, contenido generado | Hay que avisar o marcar |
| Mínimo | Filtros de spam, videojuegos | Sin obligaciones nuevas |

Los modelos de uso general tienen reglas propias.

### Cuándo se aplica cada cosa

| Fecha | Qué se aplica |
|---|---|
| 2 de febrero de 2025 | Primeras prohibiciones y alfabetización en IA |
| 2 de agosto de 2025 | Gobernanza y modelos de uso general |
| 2 de agosto de 2026 | Aplicación general, incluida la transparencia |
| 2 de diciembre de 2026 | Prohibición de sistemas que generan contenido sexual no consentido o de abuso infantil. Fin del plazo de gracia para marcar contenido generado |
| 2 de diciembre de 2027 | Alto riesgo por su uso (anexo III) |
| 2 de agosto de 2028 | Alto riesgo dentro de productos regulados (anexo I) |

Fuentes: [Comisión Europea](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai) y, para el plazo del marcado, [Consejo de la UE](https://www.consilium.europa.eu/en/policies/artificial-intelligence-act/timeline-artificial-intelligence/).

Muchos artículos anteriores a julio de 2026 dicen que el alto riesgo se aplica desde agosto de 2026. Ya no es así.

Las multas llegan a 35 millones de euros o el 7 % de la facturación mundial por prácticas prohibidas, y a 15 millones o el 3 % por otras obligaciones; se aplica la cifra mayor, o la menor si es una pyme ([Comisión Europea](https://digital-strategy.ec.europa.eu/en/faqs/navigating-ai-act)).

### En España

La Agencia Española de Supervisión de la IA (AESIA) publica [guías prácticas gratuitas](https://aesia.digital.gob.es/es/guias). No son vinculantes, pero sirven de mapa. Para empezar: la [guía introductoria](https://aesia.digital.gob.es/storage/media/01-guia-introductoria-al-reglamento-de-ia.pdf) y la de [ejemplos prácticos](https://aesia.digital.gob.es/storage/media/02-guia-practica-y-ejemplos-para-entender-el-reglamento-de-ia.pdf).

## Preguntas antes de publicar algo con IA

1. ¿A quién perjudica un error, y puede esa persona reclamar?
2. ¿Has medido los errores por grupo?
3. ¿Sabe el usuario que habla con una IA?
4. ¿Qué datos personales entran, dónde se guardan y quién los ve?
5. ¿En qué nivel de riesgo cae este uso?
6. ¿Quién puede apagarlo?
