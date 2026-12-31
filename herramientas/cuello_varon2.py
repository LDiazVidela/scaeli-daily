"""Daily 2.56 · el cuello del varón, segunda vuelta (Lorenzo, 31/12, con un video: «fijate que sigue el error del cuello»).

Por qué seguía: en la 2.54 se copió el cuello del Rulos al Corto y al Ondulado, pero el Rulos tenía el mismo problema. El Corto
trae el cuerpo de su propio dibujo de PixelLab (que vino con la cabeza girada) y el Ondulado, el Rulos y el Lacio de varias prendas
se armaron sobre ese mismo cuerpo del Corto (peinados.py): el cuello es angosto, la sombra cae en diagonal y la base del cuello
queda medio punto corrida respecto de la cara. El que está bien es el Medio: cuello ancho, derecho y pegado a la cabeza y al cuerpo.

Qué hace (no se dibuja nada: se copian puntos de dibujos que ya existen):
  1. En el Medio de cada prenda, la máscara de piel ahora toma todo el cuello (antes el cuello quedaba afuera y con los tonos de
     piel más oscuros el cuello no se teñía). Solo puntos de color piel, debajo de la cara, unidos a ella y en el ancho del cuello.
  2. En el Corto, el Ondulado, el Rulos y el Lacio de cada prenda, de la mandíbula para abajo va el cuerpo del Medio de esa misma
     prenda (con sus máscaras de piel y de pantalón), alineado con la cara. El pelo de cada peinado queda como estaba (el Lacio
     cae sobre los hombros). Así todos los peinados tienen el mismo cuello y el mismo cuerpo, como el Medio.
Uso: python3 herramientas/cuello_varon2.py [carpeta de salida]   (reescribe m.png, m_piel.png, m_pelo.png, m_pant.png y la lista
«pant» de pj.json)
"""
import os, sys, json, numpy as np
from PIL import Image
from scipy import ndimage

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'personaje') + '/'
PEINADOS = ('corto', 'ondulado', 'rulos', 'lacio')
Y_CUELLO = 25          # la primera fila debajo de la mandíbula (en el Medio); de acá para abajo va el cuerpo del Medio


def piel_cuello(F):
    """puntos de color piel (también las sombras de la piel), no los contornos casi negros ni la ropa"""
    c = F[..., :3].astype(float); r, g, b = c[..., 0], c[..., 1], c[..., 2]; r1 = np.maximum(r, 1)
    return (F[..., 3] > 0) & (r >= 100) & (g / r1 >= 0.40) & (g / r1 <= 0.70) & (b / r1 >= 0.28) & (b / r1 <= 0.50)


def eje2(S):
    """dos veces la columna del medio de la cara (de la máscara de piel, a la altura de las mejillas)"""
    for y in (22, 21, 23, 20):
        xs = np.where(S[y] > 0)[0]
        if len(xs) > 8: return int(xs.min() + xs.max())
    return 127


def mascara_cuello(F, S):
    """agrega a la máscara de piel S el cuello: puntos de piel debajo de la cara, unidos a ella, hasta el escote"""
    e = eje2(S) / 2.0; zona = np.zeros(S.shape, bool); zona[23:36, max(0, int(e - 7)):min(128, int(e + 8))] = True   # el cuello y el escote, no la ropa
    cand = piel_cuello(F) & zona
    semilla = (S > 0) & zona
    # la sombra de debajo del mentón (piel oscura, cálida) une la cara con el cuello, pero no entra en la máscara;
    # los contornos casi negros cortan (así no se pasa a la ropa del mismo color que las sombras de la piel)
    c = F[..., :3].astype(int); suma = c.sum(-1)
    puente = (F[..., 3] > 0) & (suma >= 110) & (suma < 300) & (c[..., 0] > c[..., 1]) & (c[..., 1] >= c[..., 2]) & (c[..., 0] - c[..., 2] > 20) & zona
    lab, n = ndimage.label(cand | semilla | puente)
    if not n: return S, 0
    unidos = np.isin(lab, np.unique(lab[semilla & (lab > 0)]))
    nuevo = cand & unidos & ~(S > 0)
    S = S.copy(); S[nuevo] = 255
    return S, int(nuevo.sum())


def alinear(B, SB, PLB, T, PLT):
    """cuánto está corrida la cara del peinado respecto de la del Medio (comparando la cara sin pelo)"""
    best = None
    ys, xs = np.where((SB[14:25] > 0) & (PLB[14:25] == 0)); ys = ys + 14
    for dy in (-2, -1, 0, 1, 2):
        for dx in (-2, -1, 0, 1, 2):
            yt, xt = ys + dy, xs + dx; ok = (yt >= 0) & (yt < 128) & (xt >= 0) & (xt < 128)
            yt, xt, yb, xb = yt[ok], xt[ok], ys[ok], xs[ok]; sin_pelo = PLT[yt, xt] == 0
            d = int((B[yb, xb][sin_pelo] != T[yt, xt][sin_pelo]).any(-1).sum())
            if best is None or d < best[0]: best = (d, dx, dy)
    return best


def main(salida=R):
    pj = json.load(open(R + 'pj.json')); C = pj['m']['combos']
    H = np.array(Image.open(R + 'm.png').convert('RGBA'))
    P = np.array(Image.open(R + 'm_piel.png').convert('L')); PL = np.array(Image.open(R + 'm_pelo.png').convert('L'))
    PA = np.array(Image.open(R + 'm_pant.png').convert('L'))
    pant = set(pj['m']['pant']); rep = []
    prendas = sorted({k.split('|')[0] for k in C if k.split('|')[1] in PEINADOS and k.split('|')[0] + '|base' in C})
    for pr in prendas:
        fb = C[pr + '|base']['fila']; sb = slice(fb * 128, fb * 128 + 128)
        P[sb], nm = mascara_cuello(H[sb], P[sb])
        B, SB, PLB, PAB = H[sb].copy(), P[sb].copy(), PL[sb].copy(), PA[sb].copy()
        for pe in PEINADOS:
            k = pr + '|' + pe
            if k not in C: continue
            ft = C[k]['fila']; st = slice(ft * 128, ft * 128 + 128)
            T, ST, PLT, PAT = H[st], P[st], PL[st], PA[st]
            d, dx, dy = alinear(B, SB, PLB, T, PLT)
            pelo = PLT > 0
            guarda = pelo | (ndimage.binary_dilation(pelo) & (T[..., :3].astype(int).sum(-1) < 150) & (T[..., 3] > 0))
            n = 0
            pielB = piel_cuello(B); clarosB = B[..., :3].astype(int).sum(-1) >= 150
            borde = ndimage.binary_dilation(B[..., 3] == 0) & (B[..., 3] > 0)     # los puntos del Medio pegados al fondo
            for y in range(Y_CUELLO, 128):
                yt = y + dy
                if not 0 <= yt < 128: continue
                for x in range(128):
                    xt = x + dx
                    if not 0 <= xt < 128 or guarda[yt, xt]: continue
                    if PLB[y, x] > 0: continue      # el pelo del Medio (si baja de la mandíbula) no pasa: queda lo del peinado
                    # en el borde de la mandíbula el Medio tiene algún punto suelto de otro color (ni piel ni contorno): ahí queda
                    # el contorno del peinado
                    if y < Y_CUELLO + 2 and B[y, x, 3] > 0 and clarosB[y, x] and not pielB[y, x] and borde[y, x] and T[yt, xt, 3] > 0 and int(T[yt, xt, :3].astype(int).sum()) < 150: continue
                    if (T[yt, xt] != B[y, x]).any(): n += 1
                    T[yt, xt] = B[y, x]; ST[yt, xt] = SB[y, x]; PAT[yt, xt] = PAB[y, x]; PLT[yt, xt] = PLB[y, x]
            if (fb in pant) and ft not in pant: pant.add(ft)
            if (fb not in pant) and ft in pant: pant.discard(ft)
            rep.append((k, d, dx, dy, n, nm))
    pj['m']['pant'] = sorted(pant)
    os.makedirs(salida, exist_ok=True)
    Image.fromarray(H, 'RGBA').save(salida + 'm.png', optimize=True)
    for nom, A in (('m_piel', P), ('m_pelo', PL), ('m_pant', PA)): Image.fromarray(A, 'L').convert('1').save(salida + nom + '.png', optimize=True)
    with open(salida + 'pj.json', 'w', encoding='utf-8') as f: json.dump(pj, f, ensure_ascii=False, separators=(',', ':'))
    print('dibujos:', len(rep), '· puntos cambiados:', sum(r[4] for r in rep))
    for r in rep: print('  %-20s cara≠%3d corrida (%d,%d) puntos %5d · cuello del Medio +%d' % r)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else R)
