# ✓ Si está, devuelve el párrafo y dice de qué documento sale
igual(citar("días de mudanza", ("Permisos", "Por mudanza se conceden dos días."))["fuente"], "Permisos")
# ✓ Cita la frase que contesta, no la primera
igual(citar("clases de francés", ("Formación", "Hay 900 euros para cursos. Las clases de francés son gratuitas."))["cita"], "Las clases de francés son gratuitas.")
# ✓ Si falta una palabra importante, no contesta
igual(citar("error E-900", ("Clavileño", "El error E-417 es de coordenadas.")), None)
# ✓ Una pregunta sin palabras importantes tampoco tiene respuesta
igual(citar("¿y eso?", ("Permisos", "Por mudanza se conceden dos días.")), None)
