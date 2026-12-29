# ✓ Da por buena una respuesta que contiene la clave
igual(nota(lambda p: "Tienes 26 días al año", [("¿Vacaciones?", "26 días")]), 1)
# ✓ Da igual que la clave vaya en mayúsculas o en minúsculas
igual(nota(lambda p: "NOVIEMBRE", [("¿Cuándo?", "noviembre")]), 1)
# ✓ No da por buena una respuesta sin la clave
igual(nota(lambda p: "Ni idea", [("¿Vacaciones?", "26 días")]), 0)
# ✓ Si no hay respuesta en los documentos, lo correcto es reconocerlo
igual(nota(lambda p: NO_SE, [("¿Hay piscina?", None), ("¿Vacaciones?", "26 días")]), 1)
# ✓ Soltar el manual entero no vale
igual(nota(lambda p: "26 días " * 40, [("¿Vacaciones?", "26 días")]), 0)
