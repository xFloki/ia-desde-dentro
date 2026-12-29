_X = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 0.1], [0.1, 1.0]])
_Y = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 0.0], [0.0, 1.0]])
# ✓ Después de entrenar, los pesos ya no son cero
igual(bool(np.abs(entrenar(_X, _Y)).sum() > 0), True)
# ✓ Acierta los cuatro ejemplos de juguete
igual((_X @ entrenar(_X, _Y)).argmax(1).tolist(), [0, 1, 0, 1])
# ✓ Con más vueltas está más seguro
igual(bool((_X @ entrenar(_X, _Y, 300))[0, 0] > (_X @ entrenar(_X, _Y, 5))[0, 0]), True)
