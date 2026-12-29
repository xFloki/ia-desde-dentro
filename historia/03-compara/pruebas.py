# ✓ Dos flechas iguales dan 1, aunque una sea más larga
igual(parecido(np.array([1.0, 2.0]), np.array([2.0, 4.0])), 1.0, 1e-6)
# ✓ Dos flechas en ángulo recto dan 0
igual(parecido(np.array([1.0, 0.0]), np.array([0.0, 3.0])), 0.0, 1e-6)
# ✓ El vector de una palabra apunta hacia donde apunta ella
igual(parecido(vector("hotel"), VECTORES["hotel"]), 1.0, 1e-6)
# ✓ Las palabras raras tiran más del vector
igual(np.linalg.norm(vector("hotel")) / np.linalg.norm(VECTORES["hotel"]), rareza("hotel"), 1e-6)
# ✓ «sueldo» se parece más a «salario» que a «hotel»
igual(parecido(vector("sueldo"), vector("salario")) > parecido(vector("sueldo"), vector("hotel")), True)
