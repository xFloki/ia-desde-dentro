# Diagramas

Los diagramas de `docs/diagramas/` se generan con Python, sin instalar nada:

```bash
python herramientas/diagramas/generar.py
```

Cada diagrama sale en dos versiones, `-claro.svg` y `-oscuro.svg`. También se regeneran `fragmentos.md`, con el bloque para pegar en cada README, e `indice.md`, con los textos alternativos.

La versión inglesa sale en `docs/en/diagramas/` con los textos de `en.json`, un diccionario «español: inglés». Al añadir o cambiar un texto en un `parteN.py`, añade su traducción ahí: lo que falte sale en español. Comprueba que cabe, porque las cajas miden lo mismo en los dos idiomas.

## Guía de estilo

| Papel | Forma | Ejemplos |
|---|---|---|
| Datos | hoja con la esquina doblada | texto, imagen, tokens |
| Modelo o cálculo | rectángulo | capas, LLM, operaciones |
| Almacén | cilindro | índice, caché, contexto |
| Control o decisión | hexágono | validar, enrutar, pérdida |
| Resultado | cápsula | respuesta, predicción |
| Riesgo | recuadro discontinuo | texto no fiable, rechazo |

- El color y la forma dicen lo mismo, así que se entiende sin distinguir los colores.
- Hay un solo tipo de flecha para el flujo. La discontinua es una vuelta: una respuesta o una corrección.
- Todo diagrama enseña la entrada y la salida, y usa un ejemplo concreto cuando puede.
- El amarillo significa «mira aquí» y aparece una vez como mucho.
- El lienzo mide 640 px de ancho y la letra más pequeña 13 px. Si no cabe, sobra texto o hacen falta dos diagramas.

Las reglas parten de una [guía basada en entrevistas con investigadores](https://pmc.ncbi.nlm.nih.gov/articles/PMC12366753/) sobre diagramas de redes neuronales.

## Añadir un diagrama

1. Escribe una función con `@diagrama("NN-nombre", "NN-modulo")` en el último `parteN.py`. El último texto de `Lienzo(...)` es el alternativo: tiene que contar lo mismo que el dibujo.
2. Los colores salen de `tokens.py`, que copia los de `docs/estilo/tokens.css`.
3. Si usas letras nuevas, ejecuta `recortar_fuente.py`. La tipografía Gabarito va dentro de cada SVG porque GitHub no carga fuentes externas en las imágenes. Su licencia está en `LICENSE-gabarito.txt`.
