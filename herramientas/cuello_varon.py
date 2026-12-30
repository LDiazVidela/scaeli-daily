"""Daily 2.54 · el cuello del varón con pelo Corto y Ondulado (Lorenzo, 30/12: «con el pelo corto y con el pelo ondulado el cuello
queda torcido; que quede derecho y bien unido a la cabeza y al cuerpo, igual que con los otros peinados»).

Por qué pasaba: los peinados Rulos y Lacio (y el Medio) llevan el cuello del deportivo, el mismo dibujo del que salen todas las
cabezas (peinados.py). El Corto, en cambio, conserva el cuello de su dibujo de PixelLab, que vino con la cabeza un poco girada
(la sombra cae de un solo lado y el contorno baja en diagonal); a ese dibujo caras.py solo le pegó la cara, no el contorno del
cuello. El Ondulado tiene el cuello del deportivo, pero algunos arreglos de pelo posteriores le cambiaron puntos del contorno
(quedó cortado en la unión con la cabeza o con sombras de más).

Qué hace (no se dibuja nada: se copian puntos de dibujos que ya existen): en cada prenda, en las filas del cuello (de la
mandíbula hasta donde empiezan los hombros, `corte` de peinados.py) y solo en el ancho del cuello del deportivo, los puntos del Corto y del Ondulado pasan a ser los del Rulos de esa misma prenda, que es el que está bien.
Las máscaras de piel y de pelo de esas filas se copian igual, para que el color de piel se aplique a todo el cuello.
Uso: python3 herramientas/cuello_varon.py   (reescribe assets/personaje/m.png, m_piel.png y m_pelo.png; pj.json no cambia)
"""
import os, sys, json, numpy as np
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from caras import hoja, fila, mascara, pegar2, CFG, R, pj
from peinados import corte

PEINADOS = ('corto', 'ondulado')
FUENTE = 'rulos'
MARGEN = 1

def main(salida=R):
    H = hoja('m'); D = fila(H, 'm', 'deportiva|base'); y0, y1, caja = CFG['m']; M = mascara(D, y0, y1); cut = corte(D)
    P = np.array(Image.open(R + 'm_piel.png').convert('L')); PL = np.array(Image.open(R + 'm_pelo.png').convert('L'))   # máscaras de 1 bit
    C = pj['m']['combos']; cambios = {}
    # el ancho del cuello del deportivo, fila por fila (de la mandíbula a los hombros)
    ancho = {}
    for y in range(24, cut):
        xs = np.where(D[y, :, 3] > 0)[0]
        m = MARGEN if y >= 27 else 0      # abajo del cuello, un punto de cada lado: ahí el Corto tenía el cuello más ancho
        if len(xs): ancho[y] = (int(xs.min()) - m, int(xs.max()) + m)
    def cuerpo(T, Rr):
        """cuánto está corrido el cuerpo (de los hombros para abajo) respecto del Rulos, y cuántos puntos difieren"""
        best = None
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                d = int((np.roll(np.roll(Rr, dy, 0), dx, 1)[32:120] != T[32:120]).any(-1).sum())
                if best is None or d < best[0]: best = (d, dx, dy)
        return best
    def copiar(fr, ft, ys, yt, a, b):
        src = slice(fr * 128 + ys, fr * 128 + ys + 1); dst = slice(ft * 128 + yt, ft * 128 + yt + 1)
        antes = H[dst, a:b + 1].copy()
        H[dst, a:b + 1] = H[src, a:b + 1]; P[dst, a:b + 1] = P[src, a:b + 1]; PL[dst, a:b + 1] = PL[src, a:b + 1]
        return int((antes != H[dst, a:b + 1]).any(-1).sum())
    for k, v in C.items():
        pr, pe = k.split('|')
        if pe not in PEINADOS or pr + '|' + FUENTE not in C: continue
        fr = C[pr + '|' + FUENTE]['fila']; ft = v['fila']
        Rr = H[fr * 128:fr * 128 + 128]; T = H[ft * 128:ft * 128 + 128]
        _, (dx, dy) = pegar2(Rr, D, M, caja)            # dónde quedó la cabeza del deportivo en el Rulos de esta prenda
        dif, bdx, bdy = cuerpo(T, Rr)
        n = 0; c = cut + dy
        if bdx == 0 and bdy == 1:
            # el cuerpo de este dibujo quedó un punto más abajo que en los demás: el cuello lleva una fila más, repitiendo
            # una del medio del cuello (la parte recta), y lo de abajo del cuello baja una fila para llegar al cuerpo
            rep = cut - 3
            for y in range(24, cut + 1):
                ys = y if y <= rep else y - 1; a, b = ancho[ys]
                if 0 <= y + dy < 128: n += copiar(fr, ft, ys + dy, y + dy, max(0, a + dx), min(127, b + dx))
            cambios[k] = n; continue
        # 1 · el cuello: de la mandíbula a los hombros
        for y, (a, b) in ancho.items():
            yy = y + dy
            if 0 <= yy < 128: n += copiar(fr, ft, yy, yy, max(0, a + dx), min(127, b + dx))
        a, b = ancho[cut - 1]; a, b = max(0, a + dx), min(127, b + dx)
        if bdx == 0 and bdy == 0:
            # 2 · la unión con el cuerpo (dos filas): solo si alrededor del cuello el cuerpo es el mismo que el del Rulos
            for yy in (c, c + 1):
                fuera = np.ones(128, bool); fuera[a:b + 1] = False; fuera[:44] = False; fuera[84:] = False
                if int((T[yy][fuera] != Rr[yy][fuera]).any(-1).sum()) <= 2: n += copiar(fr, ft, yy, yy, a, b)
        cambios[k] = n
    Image.fromarray(H, 'RGBA').save(salida + 'm.png', optimize=True)
    Image.fromarray(P, 'L').convert('1').save(salida + 'm_piel.png', optimize=True)
    Image.fromarray(PL, 'L').convert('1').save(salida + 'm_pelo.png', optimize=True)
    print('dibujos arreglados:', len(cambios), '· puntos cambiados:', sum(cambios.values()))
    for k, n in sorted(cambios.items()): print(f'  {k:22s} {n}')

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else R)
