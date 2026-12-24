"""Daily 2.43 · peinados del joven adulto (Lorenzo: «al joven adulto hay que ponerle distintos tipos de pelo también»).
El joven adulto es el joven con la cara de PixelLab (unos 28 años): se toma cada peinado del joven («base|peinado») y se le pone
la cara del joven adulto (la piel de la cabeza con ojos, cejas, nariz, boca y orejas, y la barba de él), corrida lo que se corre
la cara en ese peinado; el pelo del peinado queda encima (el flequillo tapa la frente, como en el joven).
Agrega las filas «base|peinado» a assets/personaje/{m,f}_jadulto.png y a pj.json. Correr después de edades_2_40.py y antes de las
máscaras: piel_mascara.py → pelo_pantalon.py → pelo_corte_varon.py → pelo_retoque.py → ojos.py → piezas.py (y pelo_verificar.py).
Uso: python3 herramientas/jadulto_peinados.py [--ver]"""
import json, os, sys, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pelo_pantalon import R
from pelo_retoque import cara

def fila(H, pj, h, k):
    f = pj[h]['combos'][k]['fila']; return H[f * 128:(f + 1) * 128]

if __name__ == '__main__':
    pj = json.load(open(R + 'pj.json')); ver = []
    for sx in 'mf':
        hj = sx + '_jadulto'; Hj = np.array(Image.open(R + hj + '.png').convert('RGBA')); Pj = np.array(Image.open(R + hj + '_piel.png').convert('L')) > 127
        H = np.array(Image.open(R + sx + '.png').convert('RGBA')); P = np.array(Image.open(R + sx + '_piel.png').convert('L')) > 127
        M = np.array(Image.open(R + sx + '_pelo.png').convert('L')) > 127
        C = pj[sx]['combos']; Cj = pj[hj]['combos']; fb = Cj['base|base']['fila']
        J = Hj[fb * 128:(fb + 1) * 128]; hullJ = cara(J, Pj[fb * 128:(fb + 1) * 128])
        hullJ = ndimage.binary_dilation(hullJ, iterations=1) & (J[..., 3] > 0)
        Mj = np.array(Image.open(R + hj + '_pelo.png').convert('L')) > 127; mJ = Mj[fb * 128:(fb + 1) * 128]
        h0 = cara(J, Pj[fb * 128:(fb + 1) * 128]); yb = np.nonzero(h0.any(1))[0].max()
        hullJ[yb + 1:] = False   # hasta el mentón (el cuello y su sombra son los del peinado)
        cara_j = hullJ & ~mJ   # la cara del joven adulto, sin su pelo
        if sx == 'm':   # la barba y la sombra de la barba van con la cara (lo que no es pelo debajo de la boca)
            ys = np.nonzero(cara_j.any(1))[0]; low = np.zeros_like(cara_j); low[ys.min() + (ys.max() - ys.min()) // 2:ys.max() + 1] = True
            cara_j |= mJ & low & ndimage.binary_dilation(cara_j, iterations=2)
        c0 = C['base|base'].get('cara', [0, 0]); filas = Hj.shape[0] // 128; nuevas = []
        for k in sorted(C):
            pr, pe = k.split('|')
            if pr != 'base' or pe == 'base' or ('base|' + pe) in Cj: continue
            F = fila(H, pj, sx, k).copy(); f = C[k]['fila']; m = M[f * 128:(f + 1) * 128]
            dx, dy = C[k].get('cara', [0, 0])[0] - c0[0], C[k].get('cara', [0, 0])[1] - c0[1]
            cj = np.roll(np.roll(cara_j, dy, 0), dx, 1); Js = np.roll(np.roll(J, dy, 0), dx, 1)
            hullF = cara(F, P[f * 128:(f + 1) * 128])
            out = F.copy(); poner = cj & ~m   # el pelo del peinado queda encima
            out[poner] = Js[poner]
            # lo que era cara del joven y no lo cubre la cara del joven adulto: el color de piel más cercano de la cara nueva
            hueco = hullF & ~cj & ~m
            if hueco.any():
                yy, xx = np.nonzero(cj);
                for y, x in zip(*np.nonzero(hueco)):
                    i = np.argmin((yy - y) ** 2 + (xx - x) ** 2); out[y, x] = Js[yy[i], xx[i]]
            nuevas.append((k, out))
            if '--ver' in sys.argv: ver.append(np.concatenate([F[0:44, 36:92], out[0:44, 36:92]], 0))
        if nuevas:
            S = np.concatenate([Hj] + [o[None] [0] for _, o in nuevas], 0) if False else np.concatenate([Hj] + [o for _, o in nuevas], 0)
            for i, (k, _) in enumerate(nuevas): Cj[k] = {'fila': filas + i, 'dibujo': 'pixellab_jadulto_' + sx + '+' + k.split('|')[1]}
            Image.fromarray(S.astype(np.uint8)).save(R + hj + '.png')
        print(hj, 'peinados nuevos', [k for k, _ in nuevas])
    json.dump(pj, open(R + 'pj.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    if ver:
        W = np.concatenate(ver, 1); bg = np.full(W.shape, [235, 235, 240, 255]); al = W[..., 3:4] / 255
        Image.fromarray((W[..., :3] * al + bg[..., :3] * (1 - al)).astype(np.uint8)).resize((W.shape[1] * 4, W.shape[0] * 4), 0).save('/tmp/rd/jadulto_pe.png')
