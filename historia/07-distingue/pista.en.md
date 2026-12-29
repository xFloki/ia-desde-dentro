It is two lines: `error = P - Y` and `W -= ritmo * X.T @ error / len(X)`. You subtract because the slope points to where the error grows. If you add, it learns exactly the opposite: try it.
