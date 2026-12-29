# ✓ Un documento de dos párrafos da dos trozos con el mismo título
igual(trocear({"Normas": "Uno.\n\nDos."}), [("Normas", "Uno."), ("Normas", "Dos.")])
# ✓ Los documentos de la empresa dan 32 trozos
igual(len(trocear(DOCUMENTOS)), 32)
# ✓ Buscar no pierde ningún trozo, solo los ordena
igual(len(buscar("vacaciones", trocear(DOCUMENTOS))), 32)
# ✓ «vacaciones» encuentra el documento de vacaciones
igual(buscar("días de vacaciones al año", trocear(DOCUMENTOS))[0][0], "Vacaciones y permisos")
