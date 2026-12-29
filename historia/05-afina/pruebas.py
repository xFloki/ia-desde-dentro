# ✓ La misma palabra vale 1, aunque sea un código sin flecha
igual(cubre("e-417", ("Clavileño", "El error E-417 es de coordenadas.")), 1.0)
# ✓ Un código parecido no vale nada
igual(cubre("e-417", ("Clavileño", "El error E-520 es de mapas.")), 0.0)
# ✓ «sueldo» casi encuentra pareja en «salario»
igual(cubre("sueldo", ("Formación", "Las revisiones de salario")) > 0.5, True)
# ✓ «E-417» lleva al trozo que lo nombra
igual(afinar("E-417", [("B", "El error E-520."), ("A", "El error E-417.")])[0][0], "A")
# ✓ Una palabra rara gana a una que sale en todas partes
igual(afinar("equipo Dulcinea", [("A", "equipo"), ("B", "Dulcinea")])[0][0], "B")
