"""Daily 2.56.1 · el pelo cortado arriba (Lorenzo, 31/12: «fijate que el pelo ondulado está un poco cortado arriba»).

Por qué: en la 2.46 cada peinado de cada prenda salió de un dibujo de Gemini pasado a la grilla con gemini_a_px2.py, que en la cabeza
solo deja los puntos que coinciden con el dibujo de referencia del peinado («base|<peinado>»). En algunas prendas Gemini corrió el
pelo un punto, y entonces se perdieron el contorno de arriba y el rulo de la izquierda: el pelo queda chato, como cortado.
Qué hace (no se dibuja nada: se copian puntos de un dibujo que ya existe): en los dibujos donde falta pelo arriba, la cabeza
(pelo, su contorno y lo que hay entre los mechones, de la fila 26 para arriba) pasa a ser la del dibujo de referencia de ese
peinado, alineada por la cara, con su máscara de pelo. La ropa no se toca.
Uso: python3 herramientas/pelo_arriba.py   (reescribe m.png, m_pelo.png y m_piel.png)
"""
import os, sys, json, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cuello_varon2 import alinear
from pelo_pantalon import cara_protegida

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'personaje') + '/'
PEINADOS = ('corto', 'ondulado', 'rulos', 'lacio')
Y_CABEZA = 26          # de acá para arriba, la cabeza
FALTA_MIN = 10         # puntos del pelo de la referencia (arriba de la frente) que faltan para considerar que está cortado


def correr(A, dx, dy):
    r = np.zeros_like(A); h, w = A.shape[:2]
    r[max(dy, 0):h + min(dy, 0), max(dx, 0):w + min(dx, 0)] = A[max(-dy, 0):h + min(-dy, 0), max(-dx, 0):w + min(-dx, 0)]
    return r


def falta_arriba(B, T, dx, dy):
    ys, xs = np.where(B[:14, :, 3] > 0); yt, xt = ys + dy, xs + dx; ok = (yt >= 0) & (yt < 128) & (xt >= 0) & (xt < 128)
    return int((T[yt[ok], xt[ok], 3] == 0).sum())


def main():
    pj = json.load(open(R + 'pj.json')); C = pj['m']['combos']
    H = np.array(Image.open(R + 'm.png').convert('RGBA'))
    P = np.array(Image.open(R + 'm_piel.png').convert('L')); PL = np.array(Image.open(R + 'm_pelo.png').convert('L'))
    F = lambda X, k: X[C[k]['fila'] * 128:C[k]['fila'] * 128 + 128]
    hechos = []
    for pe in PEINADOS:
        ref = 'base|' + pe
        B, SB, PLB = F(H, ref).copy(), F(P, ref).copy(), F(PL, ref).copy()
        for k in sorted(C):
            if not k.endswith('|' + pe) or k == ref: continue
            T, ST, PLT = F(H, k), F(P, k), F(PL, k)
            d, dx, dy = alinear(B, SB, PLB, T, PLT)
            if d > 12: continue          # la cara no coincide con la de la referencia: no se toca
            n = falta_arriba(B, T, dx, dy)
            if n < FALTA_MIN: continue
            Bc, SBc, PLBc = correr(B, dx, dy), correr(SB, dx, dy), correr(PLB, dx, dy)   # la referencia, en el lugar de la cara de este dibujo
            zona = np.zeros((128, 128), bool); zona[:Y_CABEZA] = True
            osc = lambda X: (X[..., 3] > 0) & (X[..., :3].astype(int).sum(-1) < 150)
            pelo = (PLBc > 0) | (PLT > 0)
            cerca = ndimage.binary_dilation(pelo, iterations=1)
            arriba = np.zeros((128, 128), bool); arriba[:16] = True
            sel = zona & (pelo | (cerca & (osc(Bc) | osc(T))) | (arriba & ((Bc[..., 3] > 0) != (T[..., 3] > 0))))
            ropa = (T[..., 3] > 0) & (PLT == 0) & (ST == 0) & ~osc(T); ropa[:16] = False   # la ropa (capucha, cuello) no se toca
            sel &= ~ropa
            cambian = int((T[sel] != Bc[sel]).any(-1).sum())
            T[sel] = Bc[sel]; PLT[sel] = PLBc[sel]; ST[sel] = SBc[sel]
            # como en pelo_pantalon.py: ningún punto de la cara (cejas, ojos) queda en la máscara del pelo (pelo_verificar.py)
            cr = C[k].get('cara', [0, 0]); c0 = C['base|base'].get('cara', [0, 0])
            PLT[cara_protegida(T, ST > 127, F(H, 'base|base'), (cr[0] - c0[0], cr[1] - c0[1]))] = 0
            hechos.append((k, n, cambian))
    Image.fromarray(H, 'RGBA').save(R + 'm.png', optimize=True)
    for nom, A in (('m_piel', P), ('m_pelo', PL)): Image.fromarray(A, 'L').convert('1').save(R + nom + '.png', optimize=True)
    print('dibujos:', len(hechos))
    for h in hechos: print('  %-22s faltaban %3d · cambian %3d' % h)


if __name__ == '__main__':
    main()
