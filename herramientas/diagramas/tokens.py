"""Tokens visuales de los diagramas, tomados de docs/estilo/tokens.css.

Cambiar un color aquí lo cambia en todos los diagramas. Cada papel tiene (relleno, trazo) y
una forma propia, para que no dependa solo del color. El texto va siempre en `texto` o `tenue`.
"""

SANS = "Gabarito, 'Trebuchet MS', system-ui, sans-serif"
MONO = "'Spline Sans Mono', ui-monospace, Consolas, Menlo, monospace"
RADIO = 6

TEMAS = {
    "claro": {
        "fondo": "#FFFFFF", "grupo": "#F4F6FC", "borde": "#C3CDE2",
        "texto": "#16213D", "tenue": "#4C5876", "flecha": "#4C5876",
        "marcador": ("#FFCB1F", "#16213D"),
        "datos": ("#e0eefb", "#0072DB"),
        "modelo": ("#ede7f3", "#6C3B9C"),
        "memoria": ("#f3ede1", "#976606"),
        "control": ("#f2e4e5", "#931B29"),
        "salida": ("#e0f0ee", "#008471"),
        "riesgo": ("#FFFFFF", "#B3261E"), "neutro": ("#FFFFFF", "#76839F"),
    },
    "oscuro": {
        "fondo": "#121A33", "grupo": "#1A2340", "borde": "#34426B",
        "texto": "#EEF2FC", "tenue": "#AEBAD6", "flecha": "#AEBAD6",
        "marcador": ("#FFCB1F", "#16213D"),
        "datos": ("#1c335b", "#4697F9"),
        "modelo": ("#332b51", "#B870C9"),
        "memoria": ("#332f2d", "#B58116"),
        "control": ("#41283e", "#FB626C"),
        "salida": ("#183743", "#31A985"),
        "riesgo": ("#121A33", "#FF8A80"), "neutro": ("#121A33", "#7F8DB3"),
    },
}

NOMBRES = {
    "datos": "Datos", "modelo": "Modelo o cálculo", "memoria": "Almacén",
    "control": "Control o decisión", "salida": "Resultado", "riesgo": "Riesgo",
}
