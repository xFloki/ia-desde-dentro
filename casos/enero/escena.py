def sintoma(opcion):
    ultimos = range(DIAS - 21, DIAS)
    return ver(f"En las tres últimas semanas se ha equivocado en {num(error(DIAS - 21, DIAS), 0)} cafés al día.",
               curvas("Cafés al día", "días", ("previstos", [prever(d) for d in ultimos]), ("vendidos", VENTAS[DIAS - 21:]), equis=range(1, 22)))


def pista_cuaderno(opcion):
    semanas = VENTAS.reshape(-1, 7).sum(1)
    return ver("Un escalón. Nadie avisó a la IA.", curvas("Cafés por semana, todo el cuaderno", "semana", ("cafés", semanas), equis=range(1, len(semanas) + 1)))


def pista_antes(opcion):
    filas = [(f"días {a + 1} a {a + 70}", error(a, a + 70)) for a in range(70, DIAS, 70)]
    return ver("Durante meses acertó bastante. Se torció de golpe.", barras("Cafés de error al día", [(n, e, num(e, 0)) for n, e in filas]))


def pista_lunes(opcion):
    nombres = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]
    return ver("De lunes a viernes se pasa siempre. El fin de semana acierta.",
               tabla(["Día", "Previsto", "Vendido"], [(nombres[d % 7], num(prever(d), 0), num(VENTAS[d], 0)) for d in range(DIAS - 7, DIAS)]))


def pista_apuntes(opcion):
    return ver(f"El cuaderno está completo: {DIAS} días, ninguno en blanco ni repetido.", tabla(["Semana", "Cafés"], [(s + 1, int(VENTAS[7 * s:7 * s + 7].sum())) for s in (0, 1, 2, 57, 58, 59)], "Las tres primeras semanas y las tres últimas"))
