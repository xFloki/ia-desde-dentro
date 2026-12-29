_a, _b = np.array([1.0, 0.0]), np.array([0.0, 1.0])
# ✓ Los pesos suman 1
igual(float(atender(_a, [_a, _b, _a + _b]).sum()), 1.0, 1e-6)
# ✓ El mensaje más parecido se lleva el peso mayor
igual(int(np.argmax(atender(_a, [_b, _a, _a + _b]))), 1)
# ✓ Si todos se parecen igual, se reparten por igual
igual(float(atender(_a, [_b, _b])[0]), 0.5, 1e-6)
# ✓ Ningún peso es negativo
igual(bool((atender(_a, [-_a, _a]) >= 0).all()), True)
