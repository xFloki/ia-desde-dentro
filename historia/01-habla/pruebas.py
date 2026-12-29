# ✓ Después de «el» han venido «pedido» y «hotel»
igual(aprender("el pedido y el hotel").get("el"), ["pedido", "hotel"])
# ✓ Si una palabra se repite detrás, se apunta las dos veces
igual(aprender("sí sí sí").get("sí"), ["sí", "sí"])
# ✓ La última palabra no tiene ninguna detrás
igual("hotel" in aprender("el pedido y el hotel"), False)
