def entrenar(X, Y, vueltas=300, ritmo=1.0):
    """Aprende los pesos W. X trae una frase por fila; Y, un 1 en la columna de su clase."""
    W = np.zeros((X.shape[1], Y.shape[1]))
    for _ in range(vueltas):
        notas = X @ W
        P = np.exp(notas - notas.max(axis=1, keepdims=True))
        P /= P.sum(axis=1, keepdims=True)  # de notas a probabilidades
        error = P - Y
        W -= ritmo * X.T @ error / len(X)
    return W
