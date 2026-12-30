# La previsión del pan

Una IA acierta casi todas las ventas de la libreta de una panadería. Con los días nuevos no da una.

<!-- aviso -->

**Marta, panadera:** Apunté dieciséis días: la temperatura y cuántas barras vendí. La IA aprendió con eso y, si le pregunto por esos días, casi los clava. Pero llevo dos meses usándola para decidir cuánto horneo, y me sobra pan un día sí y otro también. ¿Qué le pasa?

<!-- arreglo -->

`elegir_grado` prueba curvas que se doblan cada vez más y se queda con la que menos falla. El problema es dónde mide el fallo: en los mismos días con los que ha ajustado la curva. Ahí siempre gana la que más se dobla.

Cámbialo para que mida con días que la curva no haya visto.

<!-- explicacion -->

La IA tenía permiso para doblarse once veces, y con dieciséis puntos eso le basta para pasar cerca de todos, incluidos los que se vendieron de más porque hubo fiesta. No aprendió cómo influye el calor: se aprendió la libreta. Se llama **sobreajuste**.

La pista que lo delata es comparar los dos errores. En la libreta baja siempre que la curva se complica. Con días nuevos deja de bajar pronto y luego sube.

Por eso se aparta siempre una parte de los datos antes de entrenar. Es el examen, y solo sirve si nadie lo ha visto.

**En la vida real** pasa con cualquier modelo que tenga más libertad que datos. Si alguien te enseña un acierto, pregunta con qué datos lo ha medido.

<!-- /explicacion -->
