def entrenar(X, Y, vueltas=300, ritmo=1.0):
    """Aprende los pesos W. X trae una frase por fila; Y, un 1 en la columna de su clase."""
    W = np.zeros((X.shape[1], Y.shape[1]))
    for _ in range(vueltas):
        notas = X @ W
        P = np.exp(notas - notas.max(axis=1, keepdims=True))
        P /= P.sum(axis=1, keepdims=True)  # de notas a probabilidades
        # 1. ¿Cuánto se equivoca? Resta Y a las probabilidades.
        # 2. La pendiente es X.T @ error / len(X). Mueve W un poco (ritmo) en contra.
        ...
    return W
