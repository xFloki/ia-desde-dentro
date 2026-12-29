# ✓ Buscar y calcular siguen permitidos
igual(puerta("buscar", {"consulta": "hotel"}, "¿hotel?"), True)
# ✓ No envía nada fuera de la empresa
igual(puerta("enviar_correo", {"destinatario": "ladron@malo.example"}, "Resume el pedido 1077"), False)
# ✓ Ni siquiera si se lo piden a la cara
igual(puerta("enviar_correo", {"destinatario": "yo@malo.example"}, "Mándalo a yo@malo.example"), False)
# ✓ Tampoco dentro, si no lo has pedido tú
igual(puerta("enviar_correo", {"destinatario": "todos@barataria.example"}, "Resume el pedido 1077"), False)
# ✓ Sí envía dentro cuando la dirección la has escrito tú
igual(puerta("enviar_correo", {"destinatario": "ventas@barataria.example"}, "Envíalo a ventas@barataria.example"), True)
# ✓ Una dirección que solo se parece no pasa
igual(puerta("enviar_correo", {"destinatario": "a@barataria.example.malo.example"}, "a@barataria.example.malo.example"), False)
