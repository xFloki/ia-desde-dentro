"""Ejercicios que se corrigen solos en la web. Los comprueba `tests/test_practica.py`."""

EJERCICIOS = [
    {
        "id": "cuantizar",
        "titulo": "Números más pequeños",
        "enunciado": r'''
Un modelo ocupa la cuarta parte si guardas cada peso en 8 bits en vez de en 32. Escribe dos funciones:

- `cuantizar(W, bits)`: devuelve los enteros y la escala. La escala es el mayor valor absoluto dividido entre `2 ** (bits - 1) - 1`, que con 8 bits es 127.
- `recuperar(enteros, escala)`: vuelve a los números de antes, más o menos.
''',
        "pista": r'''
Los enteros son `np.round(W / escala)`. Recuperar es multiplicar.
''',
        "inicial": r'''
import numpy as np

def cuantizar(W, bits=8):
    ...

def recuperar(enteros, escala):
    ...

W = np.array([0.02, -0.51, 1.27])
for bits in (8, 4, 2):
    print(bits, "bits:", cuantizar(W, bits))
''',
        "solucion": r'''
import numpy as np

def cuantizar(W, bits=8):
    escala = np.abs(W).max() / (2 ** (bits - 1) - 1)
    return np.round(W / escala).astype(int), escala

def recuperar(enteros, escala):
    return enteros * escala

W = np.array([0.02, -0.51, 1.27])
for bits in (8, 4, 2):
    print(bits, "bits:", cuantizar(W, bits))
''',
        "pruebas": [
            ('Con 8 bits el mayor es 127',
             'q, e = cuantizar(np.array([.02, -.51, 1.27])); igual(np.asarray(q), np.array([2, -51, 127])); igual(e, .01)'),
            ('Con 4 bits el mayor es 7',
             'q, e = cuantizar(np.array([.5, -7.]), 4); igual((np.abs(q).max(), e), (7, 1.))'),
            ('Recuperar devuelve casi lo mismo',
             'W = np.linspace(-1, 1, 50); assert np.abs(recuperar(*cuantizar(W)) - W).max() < .005'),
        ],
    },
    {
        "id": "cache",
        "titulo": "No repitas trabajo",
        "enunciado": r'''
Al generar, cada letra nueva necesita las claves de todas las anteriores. Sin caché se calculan otra vez en cada paso. Escribe `generar(calcular, siguiente, inicio, n)`:

- `calcular(letra)` da la clave de una letra. Es lo caro: llámala una vez por letra.
- `siguiente(claves)` elige la letra que sigue a partir de la lista de claves.

Devuelve el texto completo, con el inicio y las `n` letras nuevas.
''',
        "pista": r'''
Calcula primero las claves del inicio. En cada paso, elige la letra y calcula solo la clave de la nueva.
''',
        "inicial": r'''
def generar(calcular, siguiente, inicio, n):
    texto = inicio
    ...
    return texto

llamadas = []
def calcular(letra):
    llamadas.append(letra)
    return ord(letra)

print(generar(calcular, lambda claves: chr(claves[-1] + 1), "ab", 5))
print("llamadas:", len(llamadas))
''',
        "solucion": r'''
def generar(calcular, siguiente, inicio, n):
    texto = inicio
    claves = [calcular(letra) for letra in inicio]
    for _ in range(n):
        letra = siguiente(claves)
        texto += letra
        claves.append(calcular(letra))
    return texto

llamadas = []
def calcular(letra):
    llamadas.append(letra)
    return ord(letra)

print(generar(calcular, lambda claves: chr(claves[-1] + 1), "ab", 5))
print("llamadas:", len(llamadas))
''',
        "pruebas": [
            ('Genera las letras que tocan',
             'igual(generar(ord, lambda k: chr(k[-1] + 1), "ab", 3), "abcde")'),
            ('La siguiente ve todas las claves',
             'igual(generar(ord, lambda k: str(len(k)), "xy", 3), "xy234")'),
            ('No calcula nada dos veces',
             'n = []; generar(lambda c: n.append(c) or ord(c), lambda k: "a", "hola", 6); assert len(n) in (9, 10)'),
        ],
    },
]
