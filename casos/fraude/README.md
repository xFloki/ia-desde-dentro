# El vigilante que nunca avisa

Un sistema contra el fraude acierta el 98 % de las veces y deja pasar casi todos los fraudes.

<!-- aviso -->

**Omar, tienda en línea:** Contratamos una IA que vigila las compras. El informe dice que acierta el 98 % de las veces, y todos tan contentos. Luego llegó la cuenta del banco: miles de euros en compras hechas con tarjetas robadas. ¿Cómo se puede acertar tanto y servir de tan poco?

<!-- arreglo -->

A cada compra le pone una nota de sospecha, y avisa si pasa de un listón. `elegir_liston` se queda con el listón que más acierta. Como casi ninguna compra es un fraude, no avisar casi nunca ya da una nota estupenda.

Cámbialo para que elija por lo que cuesta cada error. `FRAUDE_CUESTA` y `REVISAR_CUESTA` son los euros de cada uno.

<!-- explicacion -->

Solo 40 de cada 2000 compras eran un fraude. Quien diga siempre «todo bien» acierta el 98 %, y no sirve de nada. Con **clases desequilibradas**, el acierto engaña.

Lo delata compararlo con el rival más tonto posible. Si una regla que no hace nada saca la misma nota, la nota no mide lo que te importa.

Después del arreglo el sistema acierta menos, el 81 %, y cuesta la mitad. Se equivoca más veces, pero en cosas baratas: mirar una compra a mano cuesta 4 €, y dejar pasar un fraude, 200.

**En la vida real** pasa siempre que lo que se busca es raro: una enfermedad, una avería, un ataque. Pregunta cuántos casos caza y cuántas falsas alarmas da, no solo cuánto acierta.

<!-- /explicacion -->
