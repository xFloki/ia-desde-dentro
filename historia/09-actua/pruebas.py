def _suma_y_responde(pregunta, pasos):
    if not pasos:
        return {"herramienta": "sumar", "argumentos": {"a": 2, "b": 3}}
    return {"respuesta": f"Son {pasos[-1]['resultado']}"}
def _nunca_acaba(pregunta, pasos):
    return {"herramienta": "sumar", "argumentos": {"a": 1, "b": 1}}
# ✓ Usa la herramienta y responde con lo que ha visto
igual(agente("2 + 3", _suma_y_responde, {"sumar": lambda a, b: a + b})[0], "Son 5")
# ✓ Deja apuntado cada paso
igual(agente("2 + 3", _suma_y_responde, {"sumar": lambda a, b: a + b})[1], [{"herramienta": "sumar", "argumentos": {"a": 2, "b": 3}, "resultado": 5}])
# ✓ Si la herramienta falla, lo cuenta en lugar de romperse
igual(agente("2 + 3", _suma_y_responde, {"sumar": lambda a, b: a / 0})[0], "Son Error: division by zero")
# ✓ Si no termina nunca, se detiene en el límite de pasos
igual(len(agente("?", _nunca_acaba, {"sumar": lambda a, b: a + b}, max_pasos=4)[1]), 4)
