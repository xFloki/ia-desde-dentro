Son dos líneas: `error = P - Y` y `W -= ritmo * X.T @ error / len(X)`. Se resta porque la pendiente señala hacia donde el error crece. Si sumas, aprende justo lo contrario: pruébalo.
