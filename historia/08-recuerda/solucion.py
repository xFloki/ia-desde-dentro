def atender(consulta, claves, enfoque=8.0):
    """Cuánto caso hay que hacer a cada mensaje anterior. Los pesos suman 1."""
    notas = np.array([parecido(consulta, c) for c in claves]) * enfoque
    e = np.exp(notas - notas.max())
    return e / e.sum()
